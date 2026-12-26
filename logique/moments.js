// Quelles bénédictions sont utiles maintenant ? La havdala à la sortie de Chabbat, les bougies le vendredi…

import { dateCivile, fetesDuJour } from './calendrier.js';
import { zmanim, hhmm } from './zmanim.js';
import { jourCivil, jourDePriere, blocSaint, blocTermine, sortieDeChabbat } from './journee.js';

/** Liste de { id, detail }, la plus pressante en premier. id : section du fichier des Bérakhot. */
export function berakhotDuMoment(ms, lieu) {
  const n = jourCivil(ms, lieu);
  const jour = zmanim(lieu, dateCivile(n));
  const bloc = blocSaint(ms, lieu);
  if (bloc.enCours) return [];
  const l = [];
  const termine = blocTermine(ms, lieu);
  if (termine) l.push({ id: 'havdala', detail: sortieDeChabbat(termine) ? 'Chabbat est sorti' : (termine.ids.includes('kippour') ? 'Kippour est terminé' : 'La fête est finie') });

  // ’Hanouka : on allume le soir, et le vendredi avant les bougies de Chabbat
  const soir = fetesDuJour(jourDePriere(ms, lieu) + 1, lieu.israel).find((f) => f.type === 'hanouka');
  const veille = n === bloc.premier - 1;
  if (soir && (ms >= (veille ? jour.midi : jour.minhaKetana) || ms < jour.aube)) l.push({ id: 'hanouka', detail: soir.rang === 1 ? 'Ce soir, la première bougie' : `Ce soir, ${soir.rang} bougies` });

  if (veille && ms >= jour.midi && !bloc.ids.includes('kippour')) l.push({ id: 'bougies', detail: `Ce soir avant ${hhmm(bloc.entree, lieu.tz)}` });
  if (ms >= jour.nuit || ms < jour.aube) l.push({ id: 'chema-coucher', detail: 'Ce soir, au lit' });
  return l;
}
