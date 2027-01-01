// Quelles bénédictions sont utiles maintenant ? La havdala à la sortie de Chabbat, les bougies le vendredi…

import { dateCivile, fetesDuJour } from './calendrier.js';
import { zmanim, hhmm } from './zmanim.js';
import { jourCivil, jourDePriere, blocSaint, blocTermine, sortieDeChabbat, havdalaReportee } from './journee.js';

/** Liste de { id, detail }, la plus pressante en premier. id : section du fichier des Bérakhot. */
export function berakhotDuMoment(ms, lieu) {
  const n = jourCivil(ms, lieu);
  const jour = zmanim(lieu, dateCivile(n));
  const bloc = blocSaint(ms, lieu);
  if (bloc.enCours) return [];
  const l = [];
  const termine = blocTermine(ms, lieu);
  const soirDuJeune = jourDePriere(ms, lieu);
  if (termine && havdalaReportee(termine.dernier, lieu.israel)) l.push({ id: 'havdala', detail: 'Ticha Béav : ce soir, seulement la flamme' });
  else if (havdalaReportee(soirDuJeune - 1, lieu.israel) && ms >= zmanim(lieu, dateCivile(soirDuJeune)).finJeune) l.push({ id: 'havdala', detail: 'Après le jeûne : le vin et la séparation' });
  else if (termine) l.push({ id: 'havdala', detail: sortieDeChabbat(termine) ? 'Chabbat est sorti' : (termine.ids.includes('kippour') ? 'Kippour est terminé' : 'La fête est finie') });

  // ’Hanouka : on allume le soir, et le vendredi avant les bougies de Chabbat
  const soir = fetesDuJour(jourDePriere(ms, lieu) + 1, lieu.israel).find((f) => f.type === 'hanouka');
  const veille = n === bloc.premier - 1;
  if (soir && (ms >= (veille ? jour.midi : jour.minhaKetana) || ms < jour.aube)) {
    const combien = soir.rang === 1 ? 'la première bougie' : `${soir.rang} bougies`;
    l.push({ id: 'hanouka', detail: veille ? `De ${hhmm(jour.plag, lieu.tz)} à ${hhmm(bloc.entree, lieu.tz)}, ${combien}` : `Ce soir, ${combien}` });
  }

  if (veille && ms >= jour.midi) l.push({ id: 'bougies', detail: `Ce soir, de ${hhmm(jour.plag, lieu.tz)} à ${hhmm(bloc.entree, lieu.tz)}` });
  if (ms >= jour.nuit || ms < jour.aube) l.push({ id: 'chema-coucher', detail: 'Ce soir, au lit' });
  return l;
}
