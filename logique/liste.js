// La liste du calendrier : fêtes, jeûnes, Roch 'Hodech, hilloulot et dates de la personne, sur une année.

import { HILLOULOT } from '../donnees/hilloulot.js';
import { FETES } from '../donnees/fetes.js';
import { versHebreu, depuisHebreu, fetesDuJour, jourSemaine, NOMS_MOIS } from './calendrier.js';
import { prochaines, commenceLeSoir } from './fetes.js';
import { prochainesFois } from './anniversaires.js';
import { JOURS, nomDuType } from './dates.js';

/** depart : montré tant que la personne n'a rien changé */
export const FILTRES = [
  { id: 'fetes', nom: 'Fêtes', depart: true }, { id: 'jeunes', nom: 'Jeûnes', depart: true }, { id: 'hilloulot', nom: 'Hilloulot', depart: true },
  { id: 'roch-hodech', nom: 'Roch ’Hodech' }, { id: 'dates', nom: 'Mes dates', depart: true },
];
const UN_AN = 366;

const vers = ([mois, jour, nom, texte], n) => ({ mois, jour, nom, texte, n });
/** Hilloulot d'un jour hébraïque */
export function hilloulotDuJour(n) {
  const h = versHebreu(n);
  const mois = h.mois === 'adar2' ? 'adar' : h.mois;
  return HILLOULOT.filter((x) => x[0] === mois && x[1] === h.jour).map((x) => vers(x, n));
}

const veilleAuSoir = (n) => `dès ${JOURS[jourSemaine(n - 1)]} soir`;

/** Tout ce qui vient, du plus proche au plus lointain : [{ cle, n, types, nom?, sous?, fiche?, evenement?, hilloula?, date? }] */
export function aVenir(n, lieu, dates, rite) {
  const { israel } = lieu;
  const l = prochaines(n, israel).filter((e) => FETES[e.fiche]).map((evenement) => {
    const { fiche, debut } = evenement;
    const jeune = !commenceLeSoir(fiche) || fiche === '9-av';
    return { cle: fiche, n: Math.max(debut, n), fiche, evenement, types: jeune ? ['jeunes'] : (fiche === 'kippour' ? ['fetes', 'jeunes'] : ['fetes']) };
  });
  const { annee } = versHebreu(n);
  for (const x of HILLOULOT) {
    const jour = [annee, annee + 1].map((a) => depuisHebreu(a, x[0], x[1])).find((j) => j >= n);
    l.push({ cle: x[2], n: jour, types: ['hilloulot'], nom: x[2], sous: `Hilloula, ${x[1]} ${NOMS_MOIS[versHebreu(jour).mois][0]}`, hilloula: vers(x, jour) });
  }
  for (let j = n; j < n + UN_AN; j++) {
    const f = fetesDuJour(j, israel).find((y) => y.type === 'roch-hodech');
    if (!f) continue;
    const deux = fetesDuJour(j + 1, israel).some((y) => y.type === 'roch-hodech');
    l.push({ cle: `rh${j}`, n: j, types: ['roch-hodech'], fiche: 'roch-hodech', nom: f.nom, sous: `${deux ? 'Deux jours' : 'Un jour'}, ${veilleAuSoir(j)}` });
    if (deux) j++;
  }
  for (const d of dates) {
    const f = prochainesFois(d, n, rite, 1)[0];
    l.push({ cle: d.id, n: f.n, types: ['dates'], date: d.id, nom: d.nom, sous: `${nomDuType(d.type, rite)}, ${f.ans} an${f.ans > 1 ? 's' : ''}, ${veilleAuSoir(f.n)}` });
  }
  return l.sort((a, b) => a.n - b.n);
}
