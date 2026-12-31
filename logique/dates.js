// Dates écrites en français

import { dateCivile, jourSemaine } from './calendrier.js';

export const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

export const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** « vendredi 25 décembre » */
export function dateFr(n, annee = false) {
  const { a, m, j } = dateCivile(n);
  return `${JOURS[jourSemaine(n)]} ${j === 1 ? '1er' : j} ${MOIS[m - 1]}${annee ? ` ${a}` : ''}`;
}

/** « Aujourd'hui », « Demain », « Samedi » par rapport à la journée en cours */
export function jourRelatif(n, reference) {
  if (n === reference) return 'Aujourd’hui';
  if (n === reference + 1) return 'Demain';
  return majuscule(JOURS[jourSemaine(n)]);
}

/** « 1 mitsva », « 3 mitsvot » : le pluriel hébreu */
export const nbMitsvot = (nb) => `${nb} ${nb > 1 ? 'mitsvot' : 'mitsva'}`;

/** Le même jour, deux noms : « azkara » chez les Séfarades, « yahrzeit » chez les Ashkénazes */
export const nomDuType = (type, rite) => (type === 'yahrzeit' ? (rite === 'ashkenaze' ? 'Yahrzeit' : 'Azkara') : 'Anniversaire');
/** « Anniversaire d’Evan », « Azkara de Maurice » */
export const titreDeDate = (d, rite) => `${nomDuType(d.type, rite)} ${/^[aeiouàâäéèêëîïôöùûü]/i.test(d.nom) ? 'd’' : 'de '}${d.nom}`;
