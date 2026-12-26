// Anniversaires hébraïques et yahrzeits : quel jour, cette année et les suivantes ?
// Règles comparées à Hebcal. Les cas particuliers viennent des années à deux mois d'Adar et des mois qui ont 29 ou 30 jours.

import { depuisHebreu, estBissextile, moisDeLAnnee, versHebreu } from './calendrier.js';

const longueur = (annee, mois) => moisDeLAnnee(annee).find(([m]) => m === mois)?.[1] ?? 0;
/** Mois où le 30 n'existe pas tous les ans, et le mois qui suit */
const VARIABLES = { hechvan: 'kislev', kislev: 'tevet' };

/** Anniversaire : né en Adar d'une année simple, on fête en Adar II les années à deux Adar */
function anniversaire({ annee, mois, jour }, voulue) {
  if (voulue === annee) return depuisHebreu(annee, mois, jour);
  if (mois === 'adar' || mois === 'adar2') return depuisHebreu(voulue, 'adar', jour);
  if (mois === 'adar1' && !estBissextile(voulue)) return jour === 30 ? depuisHebreu(voulue, 'nissan', 1) : depuisHebreu(voulue, 'adar', jour);
  if (jour === 30 && VARIABLES[mois] && longueur(voulue, mois) < 30) return depuisHebreu(voulue, VARIABLES[mois], 1);
  return depuisHebreu(voulue, mois, jour);
}

/** Yahrzeit. Pour un décès en Adar d'une année simple : Adar II chez les Séfarades, Adar I chez les Ashkénazes. */
function yahrzeit({ annee, mois, jour }, voulue, ashkenaze) {
  if (jour === 30 && VARIABLES[mois]) {
    // Si le premier anniversaire n'avait pas de 30, on garde toujours la veille du mois suivant
    if (longueur(annee + 1, mois) < 30) return depuisHebreu(voulue, VARIABLES[mois], 1) - 1;
    return longueur(voulue, mois) < 30 ? depuisHebreu(voulue, VARIABLES[mois], 1) : depuisHebreu(voulue, mois, jour);
  }
  if (mois === 'adar2') return depuisHebreu(voulue, 'adar', jour);
  if (mois === 'adar') return depuisHebreu(voulue, estBissextile(voulue) && ashkenaze ? 'adar1' : 'adar', jour);
  if (mois === 'adar1' && !estBissextile(voulue)) return jour === 30 ? depuisHebreu(voulue, 'chevat', 30) : depuisHebreu(voulue, 'adar', jour);
  return depuisHebreu(voulue, mois, jour);
}

/** Jour absolu de cette date pour une année hébraïque donnée. date : { type: 'anniversaire' | 'yahrzeit', annee, mois, jour } */
export function dateAnniversaire(date, voulue, rite) {
  return date.type === 'yahrzeit' ? yahrzeit(date, voulue, rite === 'ashkenaze') : anniversaire(date, voulue);
}

/** Les prochaines fois à partir du jour n (compris) : [{ n, ans }] */
export function prochainesFois(date, n, rite, combien = 1) {
  const l = [];
  for (let a = Math.max(date.annee + 1, versHebreu(n).annee - 1); l.length < combien; a++) {
    const jour = dateAnniversaire(date, a, rite);
    if (jour >= n) l.push({ n: jour, ans: a - date.annee });
  }
  return l;
}

/** Dates retenues qui tombent ce jour-là : [{ ...date, ans }] */
export function datesDuJour(dates, n, rite) {
  if (!dates.length) return [];
  const { annee } = versHebreu(n);
  return dates.flatMap((d) => [annee, annee - 1].filter((a) => a > d.annee && dateAnniversaire(d, a, rite) === n).map((a) => ({ ...d, ans: a - d.annee })));
}

/** Cette date change-t-elle de mois selon les années ou les usages ? Une phrase pour l'expliquer, ou null. */
export function particularite({ type, annee, mois, jour }, rite) {
  if (type === 'yahrzeit' && mois === 'adar') {
    return rite === 'ashkenaze'
      ? 'Les années à deux mois d’Adar, l’usage ashkénaze est de le marquer au premier. Certains le font aux deux.'
      : 'Les années à deux mois d’Adar, l’usage séfarade est de le marquer au second.';
  }
  if (type === 'anniversaire' && mois === 'adar') return 'Les années à deux mois d’Adar, on le fête au second.';
  if (jour === 30 && (VARIABLES[mois] || mois === 'adar1')) return 'Le 30 de ce mois n’existe pas tous les ans : la date peut se décaler d’un jour.';
  return null;
}
