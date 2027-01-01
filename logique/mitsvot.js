// Les mitsvot du jour : lesquelles proposer, lesquelles compter, et l'historique.
// Une journée va de l'aube à l'aube suivante, comme pour les prières : ce que l'on fait tard le soir compte encore pour ce jour-là.

import { JOURS } from './dates.js';
import { cle, dateCivile, jourAbsolu, jourSemaine, versHebreu, fetesDuJour, estJourSaint, omer, lectureAPreparer, PARACHIOT, VEZOT } from './calendrier.js';
import { zmanim, hhmm } from './zmanim.js';
import { soirDe, allumageHanouka, finDuHamets } from './fetes.js';
import { finDuJour, veilleDeJourSaint, ceQuiCommence, havdalaReportee } from './journee.js';
import { MITSVOT, DU_CALENDRIER } from '../donnees/mitsvot.js';

const z = (lieu, n) => zmanim(lieu, dateCivile(n));
const PAR_ID = new Map(MITSVOT.map((m) => [m.id, m]));

/** Met-on les téfilines ce jour-là ? 'oui', 'non', ou 'selon' la communauté (’Hol Hamoed, chez les Ashkénazes hors d'Israël) */
export function tefilinesLe(n, lieu, rite) {
  if (estJourSaint(n, lieu.israel)) return 'non';
  if (fetesDuJour(n, lieu.israel).some((f) => f.type === 'hol-hamoed')) return rite === 'ashkenaze' && !lieu.israel ? 'selon' : 'non';
  return 'oui';
}

/** Cette mitsva peut-elle se faire ce jour-là ? */
function seFait(m, n, lieu, rite) {
  if (m.id === 'tefilines') return tefilinesLe(n, lieu, rite) !== 'non';
  const sauf = m.sauf ?? [];
  if (sauf.includes('saint') && estJourSaint(n, lieu.israel)) return false;
  return !fetesDuJour(n, lieu.israel).some((f) => sauf.includes(f.id));
}

const ordinal = (x) => (x === 1 ? '1re' : `${x}e`);

/** « Vaéra, 1re partie ». Si une fête prend la place de la paracha, on prépare la suivante. */
export function partieDeLaParacha(n, israel) {
  const { nums } = lectureAPreparer(n, israel);
  return nums[0] === VEZOT ? 'Vézot Habérakha, pour Sim’hat Torah' : `${nums.map((i) => PARACHIOT[i]).join('-')}, ${ordinal(jourSemaine(n) + 1)} partie`;
}

const leJeune = (n, israel) => fetesDuJour(n, israel).find((f) => f.type === 'jeune');
const estTichaBeav = (n, israel) => leJeune(n, israel)?.id === '9-av';

/** Où en est-on pour les téfilines ? { texte, possible }. Ni avant qu'il fasse assez clair, ni après les bougies de Chabbat. */
export function momentDesTefilines(n, ms, lieu, rite) {
  const jour = z(lieu, n);
  const heure = (t) => hhmm(t, lieu.tz);
  const fin = finDuJour(lieu, n);
  const avant = veilleDeJourSaint(n, lieu.israel) ? `, avant ${ceQuiCommence(n)}` : '';
  const possible = ms >= jour.tefilines && ms < fin;
  if (tefilinesLe(n, lieu, rite) === 'selon') return { texte: '’Hol Hamoed : selon ta communauté', possible };
  if (estTichaBeav(n, lieu.israel) && ms < jour.minhaGuedola) return { texte: 'Ticha Béav : souvent à Minha', possible: false };
  if (ms < jour.tefilines) return { texte: `À partir de ${heure(jour.tefilines)}`, possible };
  if (ms < jour.midi) return { texte: `Ce matin, ou jusqu’à ${heure(fin)}${avant}`, possible };
  if (ms < fin) return { texte: `Encore possible jusqu’à ${heure(fin)}${avant}`, possible };
  return { texte: null, possible };
}

/** « Pas de téfilines de jeudi à samedi, ni à ’Hol Hamoed. » À dire avant la fête, quand le téléphone est encore allumé. */
export function annonceSansTefilines({ premier, dernier }, lieu, rite) {
  const jours = Array.from({ length: dernier - premier + 1 }, (_, i) => JOURS[jourSemaine(premier + i)]);
  const quand = jours.length > 2 ? `de ${jours[0]} à ${jours[jours.length - 1]}` : jours.join(' et ');
  const suite = fetesDuJour(dernier + 1, lieu.israel).some((f) => f.type === 'hol-hamoed') && tefilinesLe(dernier + 1, lieu, rite) === 'non';
  return `Pas de téfilines ${quand}${suite ? ', ni à ’Hol Hamoed' : ''}.`;
}

/** Précision sous le nom, avec l'heure utile du jour */
function precision(m, n, ms, lieu, rite) {
  const heure = (t) => hhmm(t, lieu.tz);
  const jour = z(lieu, n);
  const enCours = ms !== null && ms < z(lieu, n + 1).aube; // journée affichée = aujourd'hui
  const { israel } = lieu;
  // Le soir où Ticha Béav commence, la liste est encore celle de la veille : l'étude et les repas, c'était avant
  if (enCours && ms >= jour.coucher && estTichaBeav(n + 1, israel) && (m.repas || m.sauf?.includes('9-av'))) return 'Avant Ticha Béav';
  if (m.id === 'paracha') return partieDeLaParacha(n, israel);
  if (m.id === 'tefilines') {
    if (tefilinesLe(n, lieu, rite) === 'selon') return '’Hol Hamoed : selon ta communauté';
    if (!enCours) return estTichaBeav(n, israel) ? 'Ticha Béav : souvent à Minha' : m.detail;
    return momentDesTefilines(n, ms, lieu, rite).texte ?? m.detail;
  }
  if (m.id === 'chema-matin' && enCours && ms < jour.finChema) return ms < jour.tefilines ? `De ${heure(jour.tefilines)} à ${heure(jour.finChema)}` : `Avant ${heure(jour.finChema)}`;
  // Ticha Béav et Kippour : on ne se lave pas, sauf les doigts au réveil
  if (m.id === 'netilat' && (estTichaBeav(n, israel) || fetesDuJour(n, israel).some((f) => f.id === 'kippour'))) return 'Aujourd’hui, seulement les doigts';
  // Un jour de jeûne, tout ce qui touche au repas attend la nuit
  if (m.repas && enCours && leJeune(n, israel) && ms < jour.finJeune) return `Après le jeûne, dès ${heure(jour.finJeune)}`;
  if (m.detailSaint && estJourSaint(n, israel)) return m.detailSaint;
  return m.detail;
}

/** Mitsvot suivies par la personne pour la journée n. ms : maintenant si n est la journée en cours, sinon null. */
export function mitsvotDuJour(n, ms, liste, lieu, rite) {
  return liste.suivies.map((id) => {
    const perso = liste.perso.find((p) => p.id === id);
    if (perso) return { id, nom: perso.nom, perso: true };
    const m = PAR_ID.get(id);
    if (!m || !seFait(m, n, lieu, rite)) return null;
    const facultative = Boolean(m.siBesoin) || (id === 'tefilines' && tefilinesLe(n, lieu, rite) === 'selon');
    return { ...m, facultative, detail: precision(m, n, ms, lieu, rite) };
  }).filter(Boolean);
}

/** Mitsvot liées au calendrier : bougies, havdala, ’Hanouka, Omer, Pourim, Souccot… */
export function mitsvotDuCalendrier(n, lieu) {
  const { israel, jerusalem, tz } = lieu;
  const l = [];
  const ajouter = (id, detail) => l.push({ id, ...DU_CALENDRIER[id], ...(detail ? { detail } : {}) });
  const a = (jour, id) => fetesDuJour(jour, israel).some((f) => f.id === id);
  const h = versHebreu(n);
  const chabbat = jourSemaine(n) === 6;
  const nuit = hhmm(z(lieu, n).nuit, tz);

  if (a(n, 'roch-hachana') && !chabbat) ajouter('choffar', 'Le matin de Roch Hachana');
  if (h.mois === 'tichri' && h.jour >= 15 && h.jour <= 21) {
    if (!chabbat) ajouter('loulav', 'Dans la journée');
    ajouter('soucca', 'Aux repas');
  }
  const pourim = jerusalem ? 'chouchan-pourim' : 'pourim';
  if (a(n, pourim) && !chabbat) {
    ajouter('megila-jour', `Avant ${hhmm(finDuJour(lieu, n), tz)}`);
    ajouter('michloah');
    ajouter('matanot');
    ajouter('seouda', `Avant ${hhmm(finDuJour(lieu, n), tz)}`);
  }

  // Quand la veille de Pessa'h est un Chabbat, on cherche le 'hamets jeudi soir et on le brûle vendredi matin
  const avance = h.mois === 'nissan' && ((h.jour === 13 && jourSemaine(n) === 5) || (h.jour === 12 && jourSemaine(n) === 4));
  if (h.mois === 'nissan' && ((h.jour === 14 && !chabbat) || (avance && h.jour === 13))) ajouter('biour', `Avant ${hhmm(finDuHamets(n, lieu).bruler, tz)}`);
  if (h.mois === 'nissan' && ((h.jour === 13 && !avance) || (avance && h.jour === 12))) ajouter('bedika', `À partir de ${nuit}`);

  // Le soir. Vendredi, la ’hanoukia passe avant les bougies de Chabbat ; samedi, la havdala d'abord.
  const soir = soirDe(n, lieu);
  const reportee = havdalaReportee(n, israel); // Ticha Béav commence à la sortie de Chabbat
  const havdala = soir && (reportee || /avdala/.test(soir.quoi));
  if (havdala) ajouter('havdala', reportee ? `Ce soir, seulement la flamme, dès ${soir.heure}` : (havdalaReportee(n - 1, israel) ? `Après le jeûne, dès ${soir.heure}, sur le vin` : `À partir de ${soir.heure}`));
  if (a(n + 1, 'hanouka')) {
    const { rang } = fetesDuJour(n + 1, israel).find((f) => f.id === 'hanouka');
    ajouter('hanoukia', `${rang} lumière${rang > 1 ? 's' : ''}, ${allumageHanouka(n, lieu)}`);
  }
  if (soir && !havdala) ajouter('bougies', soir.heure.startsWith('dès') ? `À partir de ${soir.heure.slice(4)}` : `De ${hhmm(z(lieu, n).plag, tz)} à ${soir.heure}`);
  if (a(n + 1, pourim) && jourSemaine(n + 1) !== 6) ajouter('megila-soir', `À partir de ${nuit}`);
  if (fetesDuJour(n + 1, israel).some((f) => f.id === 'pessah' && (f.rang === 1 || (f.rang === 2 && !israel)))) ajouter('seder', 'Le soir');
  if (omer(n + 1) > 0) ajouter('omer', `${omer(n + 1)}${omer(n + 1) === 1 ? 'er' : 'e'} jour, à partir de ${nuit}`);
  return l;
}

/** Une mitsva ajoutée aujourd'hui ne doit pas creuser les jours passés */
const suivieLe = (liste, id, n) => (liste.depuis?.[id] ?? 0) <= n;

/** Où en est cette journée ? { faites, total }. Celles qui dépendent d'une occasion ne comptent que si elles sont faites. */
export function bilan(n, du, liste, lieu, rite) {
  const toutes = mitsvotDuJour(n, null, liste, lieu, rite);
  const alors = toutes.filter((m) => suivieLe(liste, m.id, n));
  const comptees = toutes.filter((m) => du[m.id] || (!m.facultative && (alors.length === 0 || suivieLe(liste, m.id, n))));
  return { faites: comptees.filter((m) => du[m.id]).length, total: comptees.length };
}

/* ---------- Historique ---------- */

const jourDe = (histoire, n) => histoire[cle(n)] ?? {};

/** Tous les jours d'un mois civil, en jours absolus */
export function joursDuMois(a, m) {
  const premier = jourAbsolu({ a, m, j: 1 });
  const suivant = m === 12 ? jourAbsolu({ a: a + 1, m: 1, j: 1 }) : jourAbsolu({ a, m: m + 1, j: 1 });
  return Array.from({ length: suivant - premier }, (_, i) => premier + i);
}

/** Nombre de mitsvot notées sur ces jours, avec celles du calendrier */
export const grains = (histoire, jours) => jours.reduce((t, n) => t + Object.keys(jourDe(histoire, n)).length, 0);

/** Nom d'une mitsva, même si elle n'est plus dans la liste */
export function nomDe(id, liste) {
  return PAR_ID.get(id)?.nom ?? DU_CALENDRIER[id]?.nom ?? liste.perso.find((p) => p.id === id)?.nom;
}

/**
 * Lignes de l'historique : une par mitsva suivie, puis celles notées pendant ces jours sans être dans la liste.
 * [{ id, nom, jours: [n où elle est faite], fois }]
 */
export function parMitsva(histoire, jours, liste) {
  const ids = [...liste.suivies];
  for (const n of jours) for (const id of Object.keys(jourDe(histoire, n))) if (!ids.includes(id)) ids.push(id);
  return ids.map((id) => {
    const faits = jours.filter((n) => jourDe(histoire, n)[id]);
    return { id, nom: nomDe(id, liste), jours: faits, fois: faits.length };
  }).filter((l) => l.nom);
}

/** Cette mitsva pouvait-elle se faire ce jour-là ? (pour griser les téfilines à Chabbat dans l'historique) */
export function possibleLe(id, n, lieu, rite) {
  const m = PAR_ID.get(id);
  return m ? seFait(m, n, lieu, rite) : true;
}
