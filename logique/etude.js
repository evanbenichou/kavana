// Téhilim, Tanakh, Michna et paracha : chargement des textes, choix du jour, place gardée.
// Les Téhilim sont gardés sur le téléphone dès l'installation ; les autres livres, la première fois qu'on les ouvre.

import { versHebreu, moisDeLAnnee, jourSemaine, lectureAPreparer, fetesDuJour, estJourSaint, enLettres, PARACHIOT, VEZOT } from './calendrier.js';
import { jourDePriere, jourHebraique, fenetres } from './journee.js';
import { dateFr } from './dates.js';
import { TANAKH, MICHNA, TEHILIM_DU_MOIS, MOTS_TEHILIM } from '../donnees/etude.js';

/* ---------- Les livres ---------- */

const avec = (type) => (groupe) => groupe.livres.map((l) => ({ ...l, type, groupe: groupe.id }));
export const LIVRES = [...TANAKH.flatMap(avec('tanakh')), ...MICHNA.flatMap(avec('michna'))];
export const livre = (type, id) => LIVRES.find((l) => l.type === type && l.id === id);
/** Un traité peut n'avoir une traduction libre de droits que pour une partie, ou pas du tout */
export const MOT_FRANCAIS = { non: 'En hébreu seulement', partie: 'Français incomplet' };

const memo = new Map();
/** Les chapitres d'un livre : [[[hébreu, français], …], …]. Pour les Téhilim : [hébreu, phonétique, français]. */
export function chargerLivre(type, id) {
  const chemin = type === 'tanakh' && id === 'tehilim' ? 'tehilim' : `${type}/${id}`;
  if (!memo.has(chemin)) {
    const promesse = fetch(`donnees/${chemin}.json`).then((r) => {
      if (!r.ok) throw new Error(`Livre ${chemin} introuvable (${r.status})`);
      return r.json();
    }).then((j) => j.c);
    promesse.catch(() => memo.delete(chemin)); // permet de réessayer
    memo.set(chemin, promesse);
  }
  return memo.get(chemin);
}

/** Verset ou michna -> passage affichable, avec son numéro */
const passage = (type, id) => (v, numero) => (id === 'tehilim' && type === 'tanakh'
  ? { he: v[0], ph: v[1], fr: v[2], numero } : { he: v[0], fr: v[1] || '', numero });

/** Une suite de versets, « 1:1 » à « 2:3 », bornes comprises. Un petit titre signale chaque nouveau chapitre. */
export function extraire(chapitres, type, id, de, a, titres = true) {
  const [c1, v1] = de.split(':').map(Number);
  const [c2, v2] = a.split(':').map(Number);
  const blocs = [];
  for (let c = c1; c <= c2; c++) {
    const deb = c === c1 ? v1 : 1;
    const fin = c === c2 ? v2 : chapitres[c - 1].length;
    if (titres && (c > c1 || c1 !== c2 || deb > 1)) blocs.push({ titre: `Chapitre ${c}` });
    for (let v = deb; v <= fin; v++) blocs.push(passage(type, id)(chapitres[c - 1][v - 1], v));
  }
  return blocs.map((b, i) => ({ ...b, i }));
}
export const chapitre = (chapitres, type, id, ch) => chapitres[ch - 1].map((v, k) => ({ ...passage(type, id)(v, k + 1), i: k }));

/** Ticha Béav : on n'étudie que les textes du deuil. n : jour hébraïque, commencé la veille au soir */
export const jourDeDeuil = (n, israel) => fetesDuJour(n, israel).some((f) => f.id === '9-av');

/** La première partie de la nuit, beaucoup ne lisent pas la Bible : renvoie l'heure où elle finit, ou null. L'usage ne s'applique pas le jeudi soir, ni les nuits de Chabbat, de fête et d'Hochaana Rabba. */
export function attendreMinuit(ms, lieu) {
  const n = jourDePriere(ms, lieu);
  const { debut, limite } = fenetres(lieu, n).arvit;
  const libre = jourSemaine(n) === 4 || estJourSaint(n + 1, lieu.israel) || fetesDuJour(n + 1, lieu.israel).some((f) => f.id === 'hochaana-rabba');
  return ms >= debut && ms < limite && !libre ? limite : null;
}

/* ---------- Téhilim du jour ---------- */

/** Les psaumes du jour, sur un mois : [[de, à, verset de début?, verset de fin?], …]. Un mois de 29 jours finit avec ceux du 30. */
export function tehilimDuJour(n) {
  const { annee, mois, jour } = versHebreu(n);
  const longueur = moisDeLAnnee(annee).find(([m]) => m === mois)[1];
  return jour === 29 && longueur === 29 ? [TEHILIM_DU_MOIS[28], TEHILIM_DU_MOIS[29]] : [TEHILIM_DU_MOIS[jour - 1]];
}
/** Un seul nom pour tout l'ensemble : « Psaumes 113 à 118 », « Psaume 119, versets 1 à 96 » */
export function nomDesTehilim(plages) {
  const de = plages[0][0];
  const [, a, v1, v2] = plages[plages.length - 1];
  if (v1) return `Psaume ${de}, versets ${v1} à ${v2}`;
  return de === a ? `Psaume ${de}` : `Psaumes ${de} à ${a}`;
}
export const motsDesTehilim = (plages) => plages.reduce((t, [de, a, v1, v2]) => {
  let mots = 0;
  for (let c = de; c <= a; c++) mots += MOTS_TEHILIM[c - 1];
  return t + (v1 ? Math.round((mots * (v2 - v1 + 1)) / 176) : mots); // le psaume 119 a 176 versets
}, 0);
export const enChiffresHe = (n) => enLettres(n);

/* ---------- Paracha ---------- */

export { VEZOT };
export const nomParacha = (i) => PARACHIOT[i] ?? 'Vézot Habérakha';

/** La paracha que l'on prépare cette semaine : { chabbat, nums } */
export const parachaAPreparer = lectureAPreparer;
/** « Chabbat 9 janvier », ou « Sim’hat Torah, 24 octobre » */
export const quandEstLue = ({ chabbat, nums }) => `${nums[0] === VEZOT ? 'Sim’hat Torah,' : 'Chabbat'} ${dateFr(chabbat).replace(/^\S+ /, '')}`;

/** Le jour qui compte pour la paracha : celui des prières, mais dès la sortie de Chabbat on passe à la semaine suivante */
export function jourDeLaParacha(ms, lieu) {
  const n = jourDePriere(ms, lieu);
  return jourSemaine(n) === 6 && jourHebraique(ms, lieu) > n ? n + 1 : n;
}

let promesseParacha = null;
/** Les histoires et le découpage des lectures ne se chargent que si l'on ouvre l'étude */
export function chargerParachiot() {
  if (!promesseParacha) {
    promesseParacha = Promise.all([import('../donnees/recits.js'), import('../donnees/lectures.js')])
      .then(([{ RECITS }, { LECTURES, LECTURES_DOUBLES }]) => ({ RECITS, LECTURES, LECTURES_DOUBLES }));
    promesseParacha.catch(() => { promesseParacha = null; });
  }
  return promesseParacha;
}
