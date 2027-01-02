// Les rappels sur ce téléphone : l'autorisation, l'abonnement, et l'échange avec le service qui les envoie (dossier serveur).
// Quels rappels, à quelle heure et avec quels mots : voir rappels.js.

import { useState, useEffect } from '../composants/base.js';
import { DELAIS } from '../donnees/textes.js';
import { estWeb, installee, navigateur } from './version.js';
import { MATINS, choixDeDepart } from './rappels.js';
import { riteDuTexte } from './lecture.js';
import { cle } from './calendrier.js';
import { PRIERES, jourCivil } from './journee.js';

/** Adresse du service, sans barre à la fin. Vide : pas de service, et l'appli annonce seulement l'arrivée des rappels. */
const SERVICE = 'https://kavana.evan-benichou9.workers.dev';

/* ---------- Ce que l'on demande au service ---------- */

/** Rappels choisis : ceux de départ, puis ce que la personne a changé. Le délai et le rappel avant l'heure limite ont leur propre place dans le profil. */
export const choixDesRappels = (profil) => ({ ...choixDeDepart(profil.objectif), ...profil.rappels });

/** Les réglages utiles au calcul, et rien d'autre : ni prénom, ni nom des personnes dans les dates */
export function reglagesDesRappels(profil, dates) {
  const { matin, ...veut } = choixDesRappels(profil);
  const { lat, lon, tz, israel, jerusalem } = profil.ville;
  return {
    lieu: { lat, lon, tz, israel: Boolean(israel), jerusalem: Boolean(jerusalem) },
    rite: riteDuTexte(profil),
    delai: DELAIS.includes(profil.delai) ? profil.delai : 15,
    matin: MATINS.includes(matin) ? matin : 450,
    veut: { ...veut, limite: profil.avantLimite !== false },
    dates: dates.map(({ type, annee, mois, jour }) => ({ type, annee: Number(annee), mois, jour: Number(jour) })),
  };
}

/** Prières et téfilines notées depuis hier : leurs rappels ne partent plus */
export function dejaNotees(suivi, mitsvot, lieu, ms) {
  const n = jourCivil(ms, lieu);
  return [n - 1, n].flatMap((d) => [
    ...PRIERES.filter((p) => suivi[cle(d)]?.[p]),
    ...(mitsvot[cle(d)]?.tefilines ? ['tefilines'] : []),
  ].map((quoi) => `${cle(d)}:${quoi}`));
}

/* ---------- Ce téléphone peut-il recevoir des rappels ? ---------- */

/** 'bientot' (service pas en ligne), 'installer' (iPhone, hors de l'écran d'accueil), 'impossible', 'refuse' ou 'possible' */
export function possibilite() {
  if (!SERVICE || !estWeb) return 'bientot';
  if (navigateur().appareil === 'iphone' && !installee()) return 'installer';
  if (!navigator.serviceWorker || !('PushManager' in window) || !('Notification' in window)) return 'impossible';
  return Notification.permission === 'denied' ? 'refuse' : 'possible';
}

/** À appeler directement quand on touche un bouton : le téléphone n'accepte de poser sa question qu'à ce moment-là */
export async function demanderAutorisation() {
  try { await Notification.requestPermission(); } catch { /* vieux navigateur : on regarde juste la réponse */ }
  return Notification.permission === 'granted';
}

/* ---------- État partagé par les écrans ---------- */

let etat = { actifs: null }; // null : on ne sait pas encore
const ecrans = new Set();
const poser = (actifs) => { if (etat.actifs !== actifs) { etat = { actifs }; ecrans.forEach((prevenir) => prevenir(etat)); } };

/** { actifs, possible } : tenu à jour, même quand on revient des réglages du téléphone */
export function useRappels() {
  const [vu, setVu] = useState(etat);
  const [possible, setPossible] = useState(possibilite);
  useEffect(() => {
    const regarder = () => setPossible(possibilite());
    ecrans.add(setVu);
    setVu(etat);
    document.addEventListener('visibilitychange', regarder);
    window.addEventListener('focus', regarder);
    return () => { ecrans.delete(setVu); document.removeEventListener('visibilitychange', regarder); window.removeEventListener('focus', regarder); };
  }, []);
  return { actifs: vu.actifs === true && possible === 'possible', possible, regarder: () => setPossible(possibilite()) };
}

/* ---------- Échange avec le service ---------- */

async function appeler(chemin, corps) {
  const arret = new AbortController();
  const minuteur = setTimeout(() => arret.abort(), 25000);
  try {
    const reponse = await fetch(SERVICE + chemin, { method: corps ? 'POST' : 'GET', body: corps, signal: arret.signal, credentials: 'omit', cache: 'no-store', keepalive: Boolean(corps) }); // la demande part même si l'appli se ferme aussitôt
    const json = await reponse.json();
    if (!reponse.ok) throw Object.assign(new Error(json.erreur), { statut: reponse.status });
    return json;
  } finally {
    clearTimeout(minuteur);
  }
}

const octets = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const memesOctets = (a, b) => { const x = new Uint8Array(a); return x.length === b.length && x.every((o, i) => o === b[i]); };
const gestionnaire = async () => (await navigator.serviceWorker.ready).pushManager;

/** L'abonnement du téléphone, fait avec la clé du service. refaire : celui qui existe ne marche plus. */
async function abonner(cleDuService, refaire) {
  const push = await gestionnaire();
  const voulue = octets(cleDuService);
  const present = await push.getSubscription();
  if (present) {
    const sienne = present.options?.applicationServerKey; // certains navigateurs ne la montrent pas
    if (!refaire && (!sienne || memesOctets(sienne, voulue))) return present;
    await present.unsubscribe();
  }
  return push.subscribe({ userVisibleOnly: true, applicationServerKey: voulue });
}

// Une petite mémoire partagée avec sw.js : la dernière demande acceptée. Elle évite de redemander la même chose à chaque ouverture.
const MEMOIRE = 'kavana-rappels';
const lireMemoire = async () => { try { const m = await (await (await caches.open(MEMOIRE)).match('demande'))?.json(); return m?.service === SERVICE ? m : null; } catch { return null; } };
const ecrireMemoire = async (o) => { try { await (await caches.open(MEMOIRE)).put('demande', new Response(JSON.stringify(o))); } catch { /* sans elle, on redemandera */ } };

async function inscrire(demande, bienvenue = false) {
  let cleDuService = (await lireMemoire())?.cle ?? (await appeler('/cle')).cle;
  for (let essai = 0; ; essai++) {
    const abonnement = await abonner(cleDuService, essai > 0);
    try {
      const reponse = await appeler('/rappels', JSON.stringify({ abonnement, bienvenue, ...demande }));
      if (reponse.cle === cleDuService || essai > 0) {
        await ecrireMemoire({ service: SERVICE, cle: cleDuService, demande, adresse: abonnement.endpoint, quand: Date.now() });
        return;
      }
      cleDuService = reponse.cle; // le service a changé de clé
    } catch (e) {
      // Abonnement périmé chez Apple ou Google : un nouveau, une seule fois
      if (e.statut !== 502 || essai > 0) throw e;
      cleDuService = (await appeler('/cle')).cle;
    }
  }
}

const VINGT_HEURES = 72e6;
let file = Promise.resolve();
/** Une seule demande à la fois, dans l'ordre */
const ensuite = (faire) => { const suite = file.then(faire); file = suite.catch(() => {}); return suite; };

/** Active les rappels. Échoue avec une erreur si le service ne répond pas. */
export const activer = (demande) => ensuite(async () => { await inscrire(demande, true); poser(true); });

/** Tient le service au courant : réglages changés, prière notée, et un signe de vie par jour. Sans bruit s'il n'y a pas de réseau. */
export const synchroniser = (demande) => ensuite(async () => {
  if (possibilite() !== 'possible' || Notification.permission !== 'granted') { poser(false); return; }
  const memoire = await lireMemoire();
  const present = await (await gestionnaire()).getSubscription();
  const aJour = memoire && present?.endpoint === memoire.adresse && JSON.stringify(memoire.demande) === JSON.stringify(demande) && Date.now() - memoire.quand < VINGT_HEURES;
  if (present && memoire) poser(true);
  if (aJour) return;
  await inscrire(demande, !memoire); // première fois sur ce téléphone : une notification de bienvenue
  poser(true);
}).catch(() => {});

/** Demande une notification d'essai tout de suite */
export const essayer = () => ensuite(async () => {
  const abonnement = await (await gestionnaire()).getSubscription();
  await appeler('/essai', JSON.stringify({ abonnement }));
});

/** Arrête tout : le service efface ce qu'il savait de ce téléphone */
export const arreter = () => ensuite(async () => {
  poser(false);
  if (!SERVICE || !navigator.serviceWorker || !('PushManager' in window)) return;
  const abonnement = await (await gestionnaire()).getSubscription();
  await caches.delete(MEMOIRE);
  if (!abonnement) return;
  await appeler('/arret', JSON.stringify({ abonnement })).catch(() => {}); // sans réseau : il effacera tout au prochain envoi, qui sera refusé
  await abonnement.unsubscribe();
});

/* ---------- Une notification touchée ouvre la bonne page ---------- */

/** Page demandée par l'adresse « ?ouvrir=minha ». L'adresse est remise au propre aussitôt. */
export function pageDemandee() {
  const voulue = new URLSearchParams(window.location.search).get('ouvrir');
  if (voulue) { try { window.history.replaceState(window.history.state, '', window.location.pathname); } catch { /* tant pis */ } }
  return voulue;
}

/** L'appli était déjà ouverte : sw.js lui transmet la page à ouvrir */
export function surNotificationTouchee(ouvrir) {
  const entendre = (e) => { if (typeof e.data?.ouvrir === 'string') ouvrir(e.data.ouvrir); };
  navigator.serviceWorker?.addEventListener('message', entendre);
  return () => navigator.serviceWorker?.removeEventListener('message', entendre);
}
