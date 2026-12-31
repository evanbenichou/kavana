// Le parcours : chaque prière et chaque mitsva notée vaut un grain. Rien n'est comparé à personne, rien ne sort du téléphone.

import { serie, avecTefilines, PRIERES } from './journee.js';
import { jourAbsolu } from './calendrier.js';

/** Des niveaux qui poussent, jusqu'à la grenade et ses 613 grains */
export const NIVEAUX = [
  { des: 0, nom: 'Graine', phrase: 'Tout commence petit.' },
  { des: 10, nom: 'Pousse', phrase: 'Les premiers gestes sont là.' },
  { des: 30, nom: 'Racines', phrase: 'L’habitude s’installe.' },
  { des: 70, nom: 'Rameau', phrase: 'Tu tiens, même les jours chargés.' },
  { des: 150, nom: 'Fleur', phrase: 'Ça se voit autour de toi.' },
  { des: 300, nom: 'Fruit', phrase: 'Tu peux déjà en encourager d’autres.' },
  { des: 613, nom: 'Grenade', phrase: 'On dit qu’une grenade a 613 grains, comme les mitsvot de la Torah.' },
];

const enJour = (cle) => { const [a, m, j] = cle.split('-').map(Number); return jourAbsolu({ a, m, j }); };

export function parcours({ aujourdhui, suivi, mitsvot, objectif, israel, pleine }) {
  const jours = Object.entries(suivi).map(([c, j]) => ({ n: enJour(c), prieres: PRIERES.filter((p) => j[p]).length })).filter((j) => j.prieres > 0);
  const prieres = jours.reduce((t, j) => t + j.prieres, 0);
  const notees = Object.values(mitsvot).reduce((t, j) => t + Object.keys(j).length, 0);
  const grains = prieres + notees;
  const rang = NIVEAUX.filter((x) => grains >= x.des).length - 1;
  const suite = NIVEAUX[rang + 1] ?? null;

  const base = objectif === 'tefilines' ? avecTefilines(suivi, mitsvot) : suivi;
  const enCours = serie(aujourdhui, base, objectif, israel);
  const meilleure = jours.reduce((t, { n }) => Math.max(t, serie(n, base, objectif, israel)), enCours);

  const fois = (...ids) => Object.values(mitsvot).filter((j) => ids.some((id) => j[id])).length;
  const parMois = {};
  for (const [c, j] of Object.entries(mitsvot)) parMois[c.slice(0, 7)] = (parMois[c.slice(0, 7)] ?? 0) + Object.keys(j).length;
  const etape = (nom, detail, fait, but) => ({ nom, detail, fait: Math.min(fait, but), but, atteinte: fait >= but });
  const etapes = [
    etape('Le premier pas', 'Noter une prière', prieres, 1),
    etape('Une journée complète', 'Cha’harit, Minha et Arvit le même jour', jours.filter((j) => j.prieres === 3).length, 1),
    etape('Trois jours de suite', 'Ton objectif, trois jours d’affilée', meilleure, 3),
    etape('Dix mitsvot', 'Notées dans ta liste', notees, 10),
    etape('Une semaine de suite', 'Chabbat ne casse jamais ta série', meilleure, 7),
    etape('Sept jours de Téhilim', 'À ton rythme, pas forcément d’affilée', fois('tehilim'), 7),
    etape('Sept jours d’étude', 'Étude ou paracha', fois('etude', 'paracha'), 7),
    etape('Cinquante prières', 'Depuis que tu utilises Kavana', prieres, 50),
    etape('Une grenade pleine', `${pleine} mitsvot dans le même mois`, Math.max(0, ...Object.values(parMois)), pleine),
    etape('Un mois de suite', 'Ton objectif, trente jours d’affilée', meilleure, 30),
    etape('Cent mitsvot', 'Une par une', notees, 100),
  ];
  return { grains, prieres, notees, niveau: NIVEAUX[rang], suite, avance: suite ? (grains - NIVEAUX[rang].des) / (suite.des - NIVEAUX[rang].des) : 1, enCours, meilleure, etapes };
}
