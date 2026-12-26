// Moments intéressants pour tester l'appli sans attendre : « une veille de Chabbat », « un jour de jeûne »…
// Outil du prototype : il disparaîtra de la version publiée.

import { dateCivile, jourSemaine, versHebreu, fetesDuJour, estJourSaint, estYomTov, omer } from './calendrier.js';
import { zmanim, MINUTE, HEURE } from './zmanim.js';
import { jourCivil } from './journee.js';

export function momentsDeTest(lieu) {
  const n0 = jourCivil(Date.now(), lieu) + 1;
  const z = (n) => zmanim(lieu, dateCivile(n));
  const chercher = (condition) => { let n = n0; while (!condition(n)) n++; return n; };
  const il = lieu.israel;
  const ordinaire = (n) => jourSemaine(n) < 5 && !estJourSaint(n, il) && !estJourSaint(n + 1, il) && fetesDuJour(n, il).length === 0;
  const avec = (id) => (n) => fetesDuJour(n, il).some((f) => f.id === id) && jourSemaine(n) < 5;

  const semaine = chercher(ordinaire);
  const vendredi = chercher((n) => jourSemaine(n) === 5 && !estYomTov(n, il) && !estYomTov(n + 1, il));
  const jeune = chercher((n) => fetesDuJour(n, il).some((f) => f.type === 'jeune' && !f.desLaVeille));
  const mois = chercher(avec('roch-hodech'));
  const hanouka = chercher(avec('hanouka'));
  const techouva = chercher((n) => { const h = versHebreu(n); return h.mois === 'tichri' && h.jour > 3 && h.jour < 9 && jourSemaine(n) < 5; });
  const compte = chercher((n) => omer(n + 1) > 7 && jourSemaine(n) < 5 && fetesDuJour(n + 1, il).length === 0);
  const pessah = chercher((n) => fetesDuJour(n, il).some((f) => f.id === 'pessah' && f.rang === 1));

  return [
    { nom: 'Le matin', ms: z(semaine).lever + 20 * MINUTE },
    { nom: 'Cha’harit en retard', ms: z(semaine).finChaharit + 25 * MINUTE },
    { nom: 'Minha en cours', ms: z(semaine).minhaGuedola + 70 * MINUTE },
    { nom: 'Fin de Minha', ms: z(semaine).coucher - 9 * MINUTE },
    { nom: 'Le soir', ms: z(semaine).nuit + 40 * MINUTE },
    { nom: 'Veille de Chabbat', ms: z(vendredi).bougies - 2 * HEURE },
    { nom: 'Pendant Chabbat', ms: z(vendredi + 1).midi },
    { nom: 'Sortie de Chabbat', ms: z(vendredi + 1).nuit + 6 * MINUTE },
    { nom: 'Jour de jeûne', ms: z(jeune).minhaGuedola + 30 * MINUTE },
    { nom: 'Roch ’Hodech', ms: z(mois).minhaGuedola + 40 * MINUTE },
    { nom: '’Hanouka', ms: z(hanouka).nuit + 20 * MINUTE },
    { nom: 'Avant Kippour', ms: z(techouva).minhaGuedola + 50 * MINUTE },
    { nom: 'Pessa’h', ms: z(pessah).midi },
    { nom: 'Soir de l’Omer', ms: z(compte).nuit + 30 * MINUTE },
  ];
}
