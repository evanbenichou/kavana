// Le service des rappels de Kavana : il envoie chaque notification à l'heure, même quand l'appli est fermée.
// Il tourne sur Cloudflare (offre gratuite) et se met à jour tout seul à chaque changement du dépôt GitHub. Réglages : wrangler.jsonc.
//
// Ce qu'il garde pour chaque téléphone : l'adresse de notification, la position de la ville, le rite, les rappels choisis, les prières
// notées depuis hier (pour ne pas les rappeler) et les dates personnelles, sans aucun nom. Jamais le prénom, jamais l'historique.
// Tout est effacé quand la personne arrête les rappels, quand elle supprime l'appli, ou après six mois sans l'ouvrir.

import { DurableObject } from 'cloudflare:workers';
import { prochainsRappels, SUJETS, MATINS } from '../logique/rappels.js';
import { jourCivil } from '../logique/journee.js';
import { dateCivile, NOMS_MOIS } from '../logique/calendrier.js';
import { MINUTE, JOUR } from '../logique/zmanim.js';
import { chiffrer, signer, nouvellesCles, deBase64 } from './envoi.js';

const RETARD_MAX = 10 * MINUTE; // plus tard que ça, le rappel ne partirait plus au bon moment : on le laisse passer
const OUBLI = 183 * JOUR;
// Les seuls services de notification acceptés : Apple, Google (Chrome, Android), Mozilla (Firefox), Microsoft (Edge)
const TRANSPORTEURS = ['web.push.apple.com', 'fcm.googleapis.com', 'push.services.mozilla.com', 'notify.windows.com'];

/* ---------- Un téléphone abonné ---------- */

export class Abonne extends DurableObject {
  /** Première inscription, ou nouveaux réglages. Renvoie le prochain rappel. */
  async enregistrer(demande) {
    const ancienne = await this.fiche(demande.abonnement);
    const maintenant = Date.now();
    const { bienvenue, ...voulu } = demande;
    const fiche = { ...voulu, vu: ancienne?.vu ?? maintenant, ouverte: maintenant, essais: ancienne?.essais ?? [], echecs: 0 };
    if (!ancienne && bienvenue) {
      // La personne vient de toucher « Activer » : une première notification, tout de suite. Si elle ne peut pas partir, on ne garde rien.
      const envoi = await this.envoyer(fiche, BIENVENUE);
      if (!envoi.ok) return { erreur: envoi.statut, raison: envoi.raison };
    }
    await this.ctx.storage.put('fiche', fiche);
    return { nouveau: !ancienne, prochain: await this.preparer(fiche) };
  }

  /** Une notification d'essai, à la demande */
  async essayer(demande) {
    const fiche = await this.fiche(demande.abonnement);
    if (!fiche) return { erreur: 404 };
    const maintenant = Date.now();
    fiche.essais = fiche.essais.filter((t) => maintenant - t < JOUR);
    if (fiche.essais.length >= 20 || maintenant - (fiche.essais[fiche.essais.length - 1] ?? 0) < 5000) return { erreur: 429 };
    fiche.essais.push(maintenant);
    await this.ctx.storage.put('fiche', fiche);
    const envoi = await this.envoyer(fiche, ESSAI);
    if (envoi.parti) await this.effacer();
    return envoi.ok ? {} : { erreur: envoi.statut, raison: envoi.raison };
  }

  async arreter(demande) {
    if (await this.fiche(demande.abonnement)) await this.effacer();
    return {};
  }

  /** L'heure d'un rappel est arrivée : on l'envoie, puis on prépare le suivant */
  async alarm() {
    const fiche = await this.ctx.storage.get('fiche');
    if (!fiche) return;
    const maintenant = Date.now();
    if (maintenant - fiche.ouverte > OUBLI) {
      await this.envoyer(fiche, ADIEU);
      await this.effacer();
      return;
    }
    const dus = prochainsRappels(fiche.reglages, Math.max(fiche.vu, maintenant - RETARD_MAX), { faites: fiche.faites, nombre: 6 }).filter((r) => r.ms <= maintenant + 500);
    // Noté avant d'envoyer : en cas de panne, mieux vaut un rappel perdu qu'un rappel en double
    fiche.vu = Math.max(maintenant, ...dus.map((r) => r.ms));
    fiche.faites = recentes(fiche.faites, fiche.reglages.lieu);
    await this.ctx.storage.put('fiche', fiche);
    let echecs = 0;
    for (const rappel of dus) {
      if (rappel.jusqua - maintenant < MINUTE) continue;
      const envoi = await this.envoyer(fiche, rappel);
      if (envoi.parti) { await this.effacer(); return; }
      echecs = envoi.ok ? -Infinity : echecs + 1;
    }
    const actuelle = await this.ctx.storage.get('fiche'); // les réglages ont pu changer pendant l'envoi
    if (!actuelle) return;
    const total = Math.max(0, actuelle.echecs + echecs);
    if (total !== actuelle.echecs) await this.ctx.storage.put('fiche', { ...actuelle, echecs: total });
    if (total >= 12) { await this.effacer(); return; } // rien n'arrive plus depuis des jours : on arrête d'insister
    await this.preparer(actuelle);
  }

  /** La fiche de ce téléphone. Seul le navigateur abonné connaît le secret « auth » : il sert de preuve. */
  async fiche(abonnement) {
    const fiche = await this.ctx.storage.get('fiche');
    if (fiche && fiche.abonnement.keys.auth !== abonnement.keys.auth) throw new Refus(403, 'Ce téléphone est inscrit avec une autre clé.');
    return fiche;
  }

  /** Met le réveil sur le prochain rappel */
  async preparer(fiche) {
    const maintenant = Date.now();
    const [prochain] = prochainsRappels(fiche.reglages, Math.max(fiche.vu, maintenant - RETARD_MAX), { faites: fiche.faites });
    await this.ctx.storage.setAlarm(Math.max(prochain?.ms ?? 0, maintenant + (prochain ? 0 : 7 * JOUR)));
    return prochain ? { ms: prochain.ms, titre: prochain.titre } : null;
  }

  async effacer() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  /** Envoie un message. parti : ce téléphone n'existe plus chez Apple, Google ou Mozilla. */
  async envoyer({ abonnement }, { id, titre, corps, ouvrir, jusqua }) {
    const { APPLI } = this.env;
    // Ce format s'affiche tout seul sur un iPhone récent ; ailleurs, c'est sw.js qui l'affiche
    const message = JSON.stringify({
      web_push: 8030,
      notification: {
        title: titre, body: corps, lang: 'fr', dir: 'ltr', tag: id, navigate: `${APPLI}?ouvrir=${encodeURIComponent(ouvrir)}`,
        icon: `${APPLI}icones/icone-192.png`, badge: `${APPLI}icones/badge-96.png`,
      },
    });
    for (const attente of [0, 4000, 15000]) {
      if (attente) await new Promise((suite) => { setTimeout(suite, attente); });
      try {
        const { jeton, publique } = await cles(this.env).laissezPasser(new URL(abonnement.endpoint).origin);
        const reponse = await fetch(abonnement.endpoint, {
          method: 'POST', redirect: 'manual', body: await chiffrer(message, abonnement.keys),
          headers: {
            Authorization: `vapid t=${jeton}, k=${publique}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream',
            TTL: String(Math.max(0, Math.floor(((jusqua ?? Date.now() + 60 * MINUTE) - Date.now()) / 1000))), Urgency: 'high',
          },
        });
        if (reponse.ok) return { ok: true };
        if (reponse.status < 500 && reponse.status !== 429) return { statut: reponse.status, raison: (await reponse.text()).slice(0, 100), parti: [404, 410].includes(reponse.status) };
      } catch { /* pas de réponse : on réessaie */ }
    }
    return { statut: 503 };
  }
}

const BIENVENUE = { id: 'bienvenue', titre: 'Les rappels sont activés', corps: 'Kavana te préviendra à l’heure, même quand elle est fermée.', ouvrir: 'rappels' };
const ESSAI = { id: 'essai', titre: 'Voilà un essai', corps: 'Tes rappels arriveront comme celui-ci.', ouvrir: 'rappels' };
const ADIEU = { id: 'adieu', titre: 'Tes rappels s’arrêtent ici', corps: 'Tu n’as pas ouvert Kavana depuis six mois. Reviens quand tu veux, tu pourras les réactiver.', ouvrir: 'rappels' };

/** Prières notées depuis hier seulement */
function recentes(faites, lieu) {
  const { a, m, j } = dateCivile(jourCivil(Date.now(), lieu) - 1);
  const hier = `${a}-${String(m).padStart(2, '0')}-${String(j).padStart(2, '0')}`;
  return faites.filter((f) => f.slice(0, 10) >= hier);
}

/* ---------- Les clés du service ---------- */

/** Une seule paire, fabriquée au premier démarrage. La clé privée ne sort jamais d'ici. */
export class Cles extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.jetons = new Map();
    ctx.blockConcurrencyWhile(async () => {
      this.cles = await ctx.storage.get('cles');
      if (!this.cles) { this.cles = await nouvellesCles(); await ctx.storage.put('cles', this.cles); }
    });
  }

  publique() { return this.cles.publique; }

  async laissezPasser(destinataire) {
    const maintenant = Date.now();
    let j = this.jetons.get(destinataire);
    if (!j || maintenant - j.quand > 6 * 60 * MINUTE) {
      j = { quand: maintenant, jeton: await signer(this.cles, destinataire, this.env.APPLI, maintenant) };
      this.jetons.set(destinataire, j);
    }
    return { jeton: j.jeton, publique: this.cles.publique };
  }
}

const cles = (env) => env.CLES.get(env.CLES.idFromName('kavana'));

/* ---------- Lecture des demandes : rien n'est cru sur parole ---------- */

class Refus extends Error {
  constructor(statut, raison) { super(raison); this.statut = statut; }
}
const exiger = (vrai, quoi) => { if (!vrai) throw new Refus(400, `Demande incomplète : ${quoi}`); };
const entre = (x, a, b) => typeof x === 'number' && x >= a && x <= b;

function lireAbonnement(a) {
  exiger(typeof a?.endpoint === 'string' && a.endpoint.length < 1000, 'adresse');
  let url;
  try { url = new URL(a.endpoint); } catch { exiger(false, 'adresse'); }
  exiger(url.protocol === 'https:' && !url.port && !url.username && TRANSPORTEURS.some((t) => url.hostname === t || url.hostname.endsWith(`.${t}`)), 'service de notification');
  const { p256dh, auth } = a.keys ?? {};
  const taille = (t) => { try { return deBase64(String(t)).length; } catch { return 0; } };
  exiger(taille(p256dh) === 65 && taille(auth) === 16, 'clés');
  return { endpoint: url.href, keys: { p256dh, auth } };
}

function lireReglages(r) {
  const { lat, lon, tz, israel, jerusalem } = r?.lieu ?? {};
  exiger(entre(lat, -66, 66) && entre(lon, -180, 180) && typeof tz === 'string' && tz.length < 60, 'ville');
  try { new Intl.DateTimeFormat('fr', { timeZone: tz }); } catch { exiger(false, 'fuseau horaire'); }
  exiger([5, 10, 15, 30, 45].includes(r.delai) && MATINS.includes(r.matin), 'délais');
  const dates = Array.isArray(r.dates) ? r.dates : [];
  exiger(dates.length <= 60, 'dates');
  return {
    lieu: { lat, lon, tz, israel: israel === true, jerusalem: jerusalem === true },
    rite: r.rite === 'ashkenaze' ? 'ashkenaze' : 'sepharade',
    delai: r.delai, matin: r.matin,
    veut: Object.fromEntries(SUJETS.map((s) => [s, r.veut?.[s] === true])),
    dates: dates.map(({ type, annee, mois, jour }) => {
      exiger(['yahrzeit', 'anniversaire'].includes(type) && entre(annee, 5000, 6500) && Object.hasOwn(NOMS_MOIS, mois) && entre(jour, 1, 30), 'dates');
      return { type, annee, mois, jour };
    }),
  };
}

const NOTEE = /^\d{4}-\d{2}-\d{2}:(chaharit|minha|arvit|tefilines)$/;
function lireFaites(faites, lieu) {
  exiger(Array.isArray(faites) && faites.length <= 40 && faites.every((f) => NOTEE.test(f)), 'prières notées');
  return recentes(faites, lieu);
}

/* ---------- Les adresses du service ---------- */

const PAGE = `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Rappels de Kavana</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0A0A0A;color:#F5EFE0;font:18px/1.5 system-ui;text-align:center"><main style="padding:24px;max-width:26rem">
<h1 style="color:#E3C565;font-weight:500">C’est en ligne</h1><p>Le service des rappels de Kavana fonctionne.</p><p>Il n’y a rien à faire ici : tout se règle dans l’appli, page « Rappels ».</p></main>`;

async function identifiant(env, { endpoint }) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint)));
  return env.ABONNES.get(env.ABONNES.idFromName(Array.from(h, (o) => o.toString(16).padStart(2, '0')).join('')));
}

async function repondre(requete, env) {
  const chemin = new URL(requete.url).pathname;
  if (requete.method === 'GET' && chemin === '/cle') return { cle: await cles(env).publique() };
  if (requete.method !== 'POST') throw new Refus(404, 'Rien ici.');
  const texte = await requete.text();
  exiger(texte.length < 12000, 'trop long');
  let d;
  try { d = JSON.parse(texte); } catch { exiger(false, 'illisible'); }
  const abonnement = lireAbonnement(d?.abonnement);
  const telephone = await identifiant(env, abonnement);
  let r;
  if (chemin === '/rappels') {
    const reglages = lireReglages(d.reglages);
    r = await telephone.enregistrer({ abonnement, reglages, faites: lireFaites(d.faites ?? [], reglages.lieu), bienvenue: d.bienvenue === true });
    r.cle = await cles(env).publique(); // si elle a changé, l'appli s'abonne de nouveau
  } else if (chemin === '/essai') r = await telephone.essayer({ abonnement });
  else if (chemin === '/arret') r = await telephone.arreter({ abonnement });
  else throw new Refus(404, 'Rien ici.');
  if (r.erreur) throw new Refus(r.raison === undefined ? r.erreur : 502, `Notification refusée (${r.erreur}) ${r.raison ?? ''}`);
  return r;
}

export default {
  async fetch(requete, env) {
    if (requete.method === 'GET' && new URL(requete.url).pathname === '/') return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    const origine = new URL(env.APPLI).origin;
    const entetes = { 'Access-Control-Allow-Origin': origine, 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8', Vary: 'Origin' };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: entetes });
    if (requete.headers.get('Origin') !== origine) return json({ erreur: 'Ce service est réservé à Kavana.' }, 403);
    try {
      return json(await repondre(requete, env));
    } catch (e) {
      // L'erreur vient parfois de la fiche d'un abonné : elle traverse sans sa classe, mais avec son statut
      const statut = Number(e.statut) || (/autre clé/.test(e.message) ? 403 : 500);
      return json({ erreur: statut === 500 ? 'Le service a eu un problème.' : e.message }, statut);
    }
  },
};
