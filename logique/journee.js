// Logique d'une journée : fenêtres des trois prières, statut de chacune, Chabbat et fêtes, série de jours.

import {
  jourAbsolu, dateCivile, jourSemaine, cle, estJourSaint, fetesDuJour, versHebreu, omer,
} from './calendrier.js';
import { zmanim, heureLocale } from './zmanim.js';

export const PRIERES = ['chaharit', 'minha', 'arvit'];
export const NOMS = { chaharit: 'Cha’harit', minha: 'Minha', arvit: 'Arvit' };
export const NOMS_HE = { chaharit: 'שחרית', minha: 'מנחה', arvit: 'ערבית' };

const z = (lieu, n) => zmanim(lieu, dateCivile(n));

/** Date civile du moment dans la ville */
export const jourCivil = (ms, lieu) => jourAbsolu(heureLocale(ms, lieu.tz));

/** Journée de prière : elle commence à l'aube, car Arvit reste possible après minuit */
export function jourDePriere(ms, lieu) {
  const n = jourCivil(ms, lieu);
  return ms < z(lieu, n).aube ? n - 1 : n;
}

/** Jour hébraïque : il change au coucher du soleil, pas à minuit */
export function jourHebraique(ms, lieu) {
  const n = jourCivil(ms, lieu);
  return ms >= z(lieu, n).coucher ? n + 1 : n;
}

/** Fin de ce qui se fait de jour : le coucher du soleil ou, quand Chabbat ou une fête commence ce soir, l'heure des bougies */
export function finDuJour(lieu, n) {
  const jour = z(lieu, n);
  return veilleDeJourSaint(n, lieu.israel) ? jour.bougies : jour.coucher;
}

/** Chabbat ou une fête commence-t-il ce soir ? */
export const veilleDeJourSaint = (n, israel) => !estJourSaint(n, israel) && estJourSaint(n + 1, israel);
const estLe = (n, israel, id) => fetesDuJour(n, israel).some((f) => f.id === id);
/** « Chabbat », « Kippour » ou « la fête » qui commence ce soir */
export const ceQuiCommence = (n) => (estLe(n + 1, false, 'kippour') ? 'Kippour' : (jourSemaine(n + 1) === 6 ? 'Chabbat' : 'la fête'));
/** Ticha Béav commence à la sortie de Chabbat : ce soir-là, seulement la flamme. La havdala attend la fin du jeûne. */
export const havdalaReportee = (n, israel) => jourSemaine(n) === 6 && estLe(n + 1, israel, '9-av');
/** Pessa'h : ni pain ni pâtes, et la matsa remplace le pain. n : jour hébraïque */
export const estPessah = (n, israel) => { const h = versHebreu(n); return h.mois === 'nissan' && h.jour >= 15 && h.jour <= (israel ? 21 : 22); };

/**
 * Fenêtres des trois prières d'une journée.
 * La veille de Chabbat ou d'une fête, Minha se dit avant les bougies ; à la synagogue, souvent juste après, avant le coucher du soleil.
 * ouverture : dès quand c'est possible ; debut : moment recommandé ; limite : heure limite ;
 * tardive : jusqu'à quand on peut encore prier en cas de retard ;
 * clair : dès quand on peut mettre tallit et téfilines, et dire le Chéma ;
 * anticipee : dès quand on peut noter Arvit, car beaucoup de communautés la disent avant la nuit, à partir du Plag.
 */
export function fenetres(lieu, n) {
  const jour = z(lieu, n);
  const demain = z(lieu, n + 1);
  const milieuNuit = Math.floor((jour.coucher + demain.lever) / 2 / 60000) * 60000;
  return {
    chaharit: { ouverture: jour.aube, debut: jour.lever, limite: jour.finChaharit, tardive: jour.midi, chema: jour.finChema, clair: jour.tefilines },
    minha: { ouverture: jour.minhaGuedola, debut: jour.minhaGuedola, limite: finDuJour(lieu, n), tardive: veilleDeJourSaint(n, lieu.israel) ? jour.coucher : null },
    arvit: { ouverture: jour.nuit, debut: jour.nuit, limite: milieuNuit, tardive: demain.aube, anticipee: jour.plag },
  };
}

/** Avant la nuit : quel jour de l'Omer se compte ce soir, et lequel on peut encore rattraper. null la nuit, ou hors de l'Omer. */
export function momentDeLOmer(ms, lieu) {
  const n = jourDePriere(ms, lieu);
  const { nuit, coucher } = z(lieu, n);
  const soir = omer(n + 1);
  const hier = ms < coucher ? omer(n) : 0;
  return ms >= nuit || !(soir || hier) ? null : { soir, hier, nuit, coucher };
}

/** 'a-venir' | 'en-cours' | 'encore-possible' | 'passee' | 'faite' */
export function statut(fenetre, ms, faite) {
  if (faite) return 'faite';
  if (ms < fenetre.ouverture) return 'a-venir';
  if (ms < fenetre.limite) return 'en-cours';
  if (fenetre.tardive && ms < fenetre.tardive) return 'encore-possible';
  return 'passee';
}

/** Peut-on déjà noter cette prière ? */
export const peutSeNoter = (fenetre, ms) => ms >= (fenetre.anticipee ?? fenetre.ouverture);

/* ---------- Chabbat et Yom Tov ---------- */

/** Prochain bloc de jours saints (Chabbat, fête, ou les deux collés), ou celui en cours */
export function blocSaint(ms, lieu) {
  const aujourdhui = jourCivil(ms, lieu);
  let n = aujourdhui - 4;
  for (;;) {
    while (!estJourSaint(n, lieu.israel)) n++;
    const jours = [];
    while (estJourSaint(n, lieu.israel)) jours.push(n++);
    const premier = jours[0];
    const dernier = jours[jours.length - 1];
    const fin = z(lieu, dernier).nuit;
    if (fin <= ms) continue;
    const entree = z(lieu, premier - 1).bougies;
    return { jours, premier, dernier, entree, fin, enCours: ms >= entree, ...nomDuBloc(jours, lieu.israel) };
  }
}

/** Bloc qui vient de se terminer ce soir (pour rattraper les prières de Chabbat), ou null */
export function blocTermine(ms, lieu) {
  const soir = jourDePriere(ms, lieu);
  if (!estJourSaint(soir, lieu.israel) || estJourSaint(soir + 1, lieu.israel)) return null;
  if (ms < z(lieu, soir).nuit) return null;
  const jours = [];
  for (let n = soir; estJourSaint(n, lieu.israel); n--) jours.unshift(n);
  return { jours, premier: jours[0], dernier: soir, fin: z(lieu, soir).nuit, ...nomDuBloc(jours, lieu.israel) };
}

function nomDuBloc(jours, israel) {
  const fetes = [];
  let chabbat = false;
  for (const n of jours) {
    if (jourSemaine(n) === 6) chabbat = true;
    for (const f of fetesDuJour(n, israel)) if (f.type === 'yomtov' && !fetes.some((x) => x.id === f.id)) fetes.push(f);
  }
  const ids = fetes.map((f) => f.id);
  let souhait = 'Chabbat Chalom';
  if (ids.includes('kippour')) souhait = 'Gmar ’Hatima Tova';
  else if (ids.includes('roch-hachana')) souhait = 'Chana Tova';
  else if (fetes.length) souhait = '’Hag Saméa’h';
  const nomFete = fetes.map((f) => f.nom).join(' et ');
  return { chabbat, fete: fetes.length > 0, ids, souhait, nom: fetes.length ? nomFete : 'Chabbat' };
}

/** Le bloc finit-il un samedi soir ? Une fête de deux jours peut commencer un Chabbat et finir un dimanche. */
export const sortieDeChabbat = (bloc) => jourSemaine(bloc.dernier) === 6;

/** Prières dites pendant un bloc : Arvit de la veille, puis celles de chaque jour saint */
export function prieresDuBloc(bloc) {
  const liste = [{ n: bloc.premier - 1, priere: 'arvit' }];
  for (const n of bloc.jours) {
    liste.push({ n, priere: 'chaharit' }, { n, priere: 'minha' });
    if (n !== bloc.dernier) liste.push({ n, priere: 'arvit' });
  }
  return liste;
}

/* ---------- Jeûnes ---------- */

/** Jeûne du jour, ou qui commence ce soir : { nom, debut, fin } */
export function jeuneProche(ms, lieu) {
  const n = jourCivil(ms, lieu);
  for (const jour of [n, n + 1]) {
    const f = fetesDuJour(jour, lieu.israel).find((x) => x.type === 'jeune');
    if (!f) continue;
    const debut = f.desLaVeille ? z(lieu, jour - 1).coucher : z(lieu, jour).debutJeune;
    const fin = z(lieu, jour).finJeune;
    if (ms >= fin) continue;
    // La veille, on prévient à partir de midi
    if (jour === n || ms >= z(lieu, n).midi) return { nom: f.nom, id: f.id, jour, debut, fin, enCours: ms >= debut };
  }
  return null;
}

/* ---------- Quelle prière mettre en avant ? ---------- */

const faite = (suivi, n, p) => Boolean(suivi[cle(n)]?.[p]);

/** Prière en cours et pas encore faite, sinon la prochaine à venir */
export function priereEnAvant(ms, lieu, suivi) {
  const n = jourDePriere(ms, lieu);
  const f = fenetres(lieu, n);
  for (const p of PRIERES) {
    const s = statut(f[p], ms, faite(suivi, n, p));
    if (s === 'en-cours' || s === 'encore-possible') return { n, priere: p, statut: s, ...f[p] };
  }
  for (const p of PRIERES) {
    if (statut(f[p], ms, faite(suivi, n, p)) === 'a-venir') return { n, priere: p, statut: 'a-venir', ...f[p] };
  }
  return { n: n + 1, priere: 'chaharit', statut: 'a-venir', ...fenetres(lieu, n + 1).chaharit };
}

/** Première prière que l'on pourra cocher (en sautant Chabbat et les fêtes) */
export function premierePriere(ms, lieu) {
  const bloc = blocSaint(ms, lieu);
  if (bloc.enCours) return { n: bloc.dernier, priere: 'arvit', statut: 'a-venir', ...fenetres(lieu, bloc.dernier).arvit };
  return priereEnAvant(ms, lieu, {});
}

/** Prière du lendemain : « demain », ou « ce matin » après minuit. null si elle est de la journée en cours. */
export function lendemain(n, ms, lieu) {
  if (n <= jourDePriere(ms, lieu)) return null;
  return n > jourCivil(ms, lieu) ? 'demain' : 'ce matin';
}

/* ---------- Objectif, série et semaine ---------- */

export const OBJECTIFS = {
  une: 'Une prière par jour',
  minha: 'Ne plus rater Minha',
  tefilines: 'Mettre les téfilines chaque matin',
  trois: 'Prier les trois prières',
};

/** Prières que l'on peut cocher ce jour-là (rien pendant Chabbat et fêtes, pas d'Arvit la veille au soir) */
export function prieresACocher(n, israel) {
  if (estJourSaint(n, israel)) return estJourSaint(n + 1, israel) ? [] : ['arvit'];
  return estJourSaint(n + 1, israel) ? ['chaharit', 'minha'] : PRIERES;
}

/** true : objectif atteint ; false : non ; null : jour neutre (Chabbat, fête) qui ne casse pas la série */
export function objectifAtteint(n, suivi, objectif, israel) {
  const jour = suivi[cle(n)] ?? {};
  const nb = PRIERES.filter((p) => jour[p]).length;
  const saint = estJourSaint(n, israel);
  let ok;
  if (objectif === 'minha') ok = Boolean(jour.minha);
  else if (objectif === 'tefilines') ok = Boolean(jour.tefilines || (jour.chaharit && n < TEFILINES_NOTEES));
  else if (objectif === 'trois') ok = saint ? nb === 3 : prieresACocher(n, israel).every((p) => jour[p]);
  else ok = nb >= 1;
  // ’Hol Hamoed, l'usage des téfilines change selon les communautés : ces jours ne cassent rien non plus
  const neutre = saint || (objectif === 'tefilines' && fetesDuJour(n, israel).some((f) => f.type === 'hol-hamoed'));
  return ok ? true : (neutre ? null : false);
}

/** Avant ce jour, l'appli suivait les téfilines avec Cha'harit : les séries déjà commencées continuent */
const TEFILINES_NOTEES = jourAbsolu({ a: 2026, m: 12, j: 28 });

/** Suivi des prières complété par les téfilines notées dans l'onglet Mitsvot, pour l'objectif et la série */
export function avecTefilines(suivi, mitsvot) {
  const complet = { ...suivi };
  for (const [jour, notees] of Object.entries(mitsvot)) if (notees.tefilines) complet[jour] = { ...suivi[jour], tefilines: true };
  return complet;
}

/** Nombre de jours de suite où l'objectif est atteint (aujourd'hui ne casse rien tant qu'il n'est pas fini) */
export function serie(aujourdhui, suivi, objectif, israel) {
  let total = objectifAtteint(aujourdhui, suivi, objectif, israel) ? 1 : 0;
  for (let n = aujourdhui - 1; n > aujourdhui - 4000; n--) {
    const r = objectifAtteint(n, suivi, objectif, israel);
    if (r === false) break;
    if (r) total++;
  }
  return total;
}

/** Les 7 jours de la semaine en cours, de dimanche à Chabbat */
export function semaine(aujourdhui, suivi, objectif, israel) {
  const dimanche = aujourdhui - jourSemaine(aujourdhui);
  return Array.from({ length: 7 }, (_, i) => {
    const n = dimanche + i;
    const jour = suivi[cle(n)] ?? {};
    return {
      n,
      prieres: PRIERES.filter((p) => jour[p]).length,
      atteint: objectifAtteint(n, suivi, objectif, israel),
      saint: estJourSaint(n, israel),
      aujourdhui: n === aujourdhui,
      futur: n > aujourdhui,
    };
  });
}
