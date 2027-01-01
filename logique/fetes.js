// Les prochaines fêtes et leurs horaires, pour l'écran Calendrier.

import { dateCivile, jourSemaine, versHebreu, depuisHebreu, fetesDuJour, journeesDIsrael, estJourSaint, estYomTov } from './calendrier.js';
import { zmanim, hhmm, duree, MINUTE } from './zmanim.js';
import { jourCivil, finDuJour, havdalaReportee } from './journee.js';
import { dateFr, majuscule, JOURS } from './dates.js';

const z = (lieu, n) => zmanim(lieu, dateCivile(n));

/** Fiche à ouvrir pour un jour du calendrier (voir donnees/fetes.js) */
export const ficheDe = (f) => (f.id === 'chemini-atseret' ? 'simhat-torah' : f.id);

/** Jeûnes du matin au soir. Toutes les autres dates commencent la veille, au coucher du soleil. */
const DES_L_AUBE = ['guedalia', '10-tevet', 'esther', '17-tamouz'];
export const commenceLeSoir = (fiche) => !DES_L_AUBE.includes(fiche);

/** Dates d'une période : { fiche, debut, fin }, du premier au dernier jour hébraïque compris */
export function evenements(de, a, israel) {
  const liste = [];
  const ouvertes = new Map();
  for (let n = de - 9; n <= a; n++) {
    for (const f of [...fetesDuJour(n, israel), ...journeesDIsrael(n)]) {
      if (f.type === 'roch-hodech') continue;
      // Hochaana Rabba a sa propre fiche, et c'est aussi le dernier jour de Souccot
      for (const fiche of f.id === 'hochaana-rabba' ? ['souccot', f.id] : [ficheDe(f)]) {
        const e = ouvertes.get(fiche);
        if (e && n === e.fin + 1) e.fin = n;
        else { const nouvel = { fiche, debut: n, fin: n }; ouvertes.set(fiche, nouvel); liste.push(nouvel); }
      }
    }
  }
  for (let annee = versHebreu(de).annee; annee <= versHebreu(a).annee; annee++) {
    const debut = depuisHebreu(annee, 'nissan', 16);
    if (debut <= a) liste.push({ fiche: 'omer', debut, fin: debut + 48 });
  }
  return liste.filter((e) => e.fin >= de).sort((x, y) => x.debut - y.debut || y.fin - x.fin);
}

const UN_AN = 385; // la plus longue année hébraïque

/** Ce qui arrive dans l'année : la prochaine date de chaque fiche */
export function prochaines(n, israel) {
  const vues = new Set();
  return evenements(n, n + UN_AN, israel).filter((e) => !vues.has(e.fiche) && vues.add(e.fiche));
}

/** Prochaine date d'une fiche (ou celle en cours). Pourim Katan peut se faire attendre trois ans. */
export const prochaine = (fiche, n, israel) => evenements(n, n + 3 * UN_AN, israel).find((e) => e.fiche === fiche);

/** Premier et dernier jour civil concernés */
export const premierSoir = (e) => (commenceLeSoir(e.fiche) ? e.debut - 1 : e.debut);

/** « En ce moment », « Ce soir », « Demain », « Dans 26 jours » */
export function dansCombien(e, ms, lieu) {
  const aujourdhui = jourCivil(ms, lieu);
  const debut = commenceLeSoir(e.fiche) ? z(lieu, e.debut - 1).coucher : z(lieu, e.debut).debutJeune;
  if (ms >= debut) return 'En ce moment';
  const jours = premierSoir(e) - aujourdhui;
  const soir = commenceLeSoir(e.fiche);
  if (jours <= 0) return soir ? 'Ce soir' : 'Aujourd’hui';
  if (jours === 1) return soir ? 'Demain soir' : 'Demain';
  return `Dans ${jours} jours`;
}

/** « 4 jours et 21 h », « 5 h 12 », « 38 min » */
export function dureeLongue(ms) {
  const minutes = Math.max(0, Math.round(ms / MINUTE));
  if (minutes < 24 * 60) return duree(ms);
  const jours = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  return `${jours} jour${jours > 1 ? 's' : ''}${h ? ` et ${h} h` : ''}`;
}

/** Du mercredi 21 avril au soir au jeudi 29 avril 2027 */
export function periode(e) {
  const annee = dateFr(e.fin, true);
  if (!commenceLeSoir(e.fiche)) return majuscule(annee);
  if (e.debut === e.fin) return `${majuscule(annee)}, dès ${JOURS[jourSemaine(e.debut - 1)]} soir`;
  return `Du ${dateFr(e.debut - 1)} au\u00a0soir au ${annee}`;
}

/* ---------- Horaires ---------- */

/** t : l'heure en millisecondes, pour ranger la ligne parmi les horaires du jour */
const ligne = (n, quoi, t, heure, note) => ({ n, quoi, t, heure, note });
const FLAMME = 'À partir d’une flamme déjà allumée.';

/** Bougies et havdala d'un soir : la veille, entre deux jours saints, ou à la sortie */
export function soirDe(n, lieu) {
  const { israel, tz } = lieu;
  const jour = z(lieu, n);
  const saint = estJourSaint(n, israel);
  const kippour = (d) => fetesDuJour(d, israel).some((f) => f.id === 'kippour');
  if (estJourSaint(n + 1, israel)) {
    const quoi = kippour(n + 1) ? 'Bougies et début du jeûne' : 'Bougies';
    if (!saint) return ligne(n, quoi, jour.bougies, hhmm(jour.bougies, tz));
    if (jourSemaine(n + 1) === 6) return ligne(n, 'Bougies de Chabbat', jour.bougies, hhmm(jour.bougies, tz), FLAMME);
    return ligne(n, 'Bougies', jour.nuit, `dès ${hhmm(jour.nuit, tz)}`, FLAMME);
  }
  if (saint && havdalaReportee(n, israel)) return ligne(n, 'Sortie de Chabbat', jour.nuit, hhmm(jour.nuit, tz), 'Ticha Béav commence : ce soir, seulement la bénédiction de la flamme. La havdala se dit dimanche soir, après le jeûne.');
  if (saint) return ligne(n, kippour(n) ? 'Fin du jeûne et havdala' : 'Havdala', jour.nuit, hhmm(jour.nuit, tz));
  if (havdalaReportee(n - 1, israel)) return ligne(n, 'Havdala, après le jeûne', jour.finJeune, hhmm(jour.finJeune, tz), 'Sur le vin, sans épices et sans flamme.');
  return null;
}

/** Limites du ’hamets la veille de Pessa’h. Heures comptées de l'aube à la nuit, comme sur le louah du Consistoire de Paris. */
export function finDuHamets(n, lieu) {
  const { debutJeune, finJeune } = z(lieu, n);
  const heure = (finJeune - debutJeune) / 12;
  const minute = (t) => Math.floor(t / MINUTE) * MINUTE;
  return { manger: minute(debutJeune + 4 * heure), bruler: minute(debutJeune + 5 * heure) };
}

/** Début et fin d'un jeûne du calendrier */
export function heuresDuJeune(f, n, lieu) {
  return { debut: f.desLaVeille ? z(lieu, n - 1).coucher : z(lieu, n).debutJeune, fin: z(lieu, n).finJeune };
}

/** Quand allumer la ’hanoukia le soir du jour n ? Le vendredi, avant les bougies de Chabbat, mais jamais avant le Plag. */
const debutHanouka = (n, lieu) => z(lieu, n)[jourSemaine(n) === 5 ? 'plag' : 'nuit'];
export function allumageHanouka(n, lieu) {
  const debut = hhmm(debutHanouka(n, lieu), lieu.tz);
  return jourSemaine(n) === 5 ? `${debut} à ${hhmm(z(lieu, n).bougies, lieu.tz)}` : `dès ${debut}`;
}

/** Tous les horaires utiles d'une fête, dans l'ordre : [{ n, quoi, heure, note }] */
export function horaires(e, lieu) {
  const { israel, tz } = lieu;
  const l = [];
  const { fiche, debut, fin } = e;
  if (fiche === '9-av' || !commenceLeSoir(fiche)) {
    const f = fetesDuJour(debut, israel).find((x) => x.type === 'jeune');
    const h = heuresDuJeune(f, debut, lieu);
    return [ligne(f.desLaVeille ? debut - 1 : debut, 'Début du jeûne', h.debut, hhmm(h.debut, tz)), ligne(debut, 'Fin du jeûne', h.fin, hhmm(h.fin, tz)), ...(havdalaReportee(debut - 1, israel) ? [soirDe(debut - 1, lieu), soirDe(debut, lieu)] : [])].sort((a, b) => a.t - b.t);
  }
  if (fiche === 'omer') return l;
  if (fiche === 'hanouka') {
    return Array.from({ length: 8 }, (_, i) => ligne(debut - 1 + i, `${i + 1} lumière${i ? 's' : ''}`, debutHanouka(debut - 1 + i, lieu), allumageHanouka(debut - 1 + i, lieu)));
  }
  // À Jérusalem, Pourim se fête le 15 Adar ; ailleurs, le 14
  if (fiche === (lieu.jerusalem ? 'chouchan-pourim' : 'pourim') && jourSemaine(debut) !== 6) {
    const [soir, matin, limite] = [z(lieu, debut - 1).nuit, z(lieu, debut).lever, finDuJour(lieu, debut)];
    return [ligne(debut - 1, 'Méguila du soir', soir, `dès ${hhmm(soir, tz)}`), ligne(debut, 'Méguila du jour', matin, `${hhmm(matin, tz)} à ${hhmm(limite, tz)}`),
      ligne(debut, 'Repas et cadeaux', limite, `avant ${hhmm(limite, tz)}`)];
  }
  if (fiche === 'pessah') {
    const veille = debut - 1;
    if (jourSemaine(veille) === 6) l.push(ligne(veille, '’Hamets', null, '', 'La veille tombe un Chabbat : les heures changent, demande à ton rabbin.'));
    else {
      const h = finDuHamets(veille, lieu);
      const soir = z(lieu, veille - 1).nuit;
      l.push(ligne(veille - 1, 'Recherche du ’hamets', soir, `dès ${hhmm(soir, tz)}`), ligne(veille, '’Hamets : dernière bouchée', h.manger, `avant ${hhmm(h.manger, tz)}`), ligne(veille, '’Hamets : tout est brûlé', h.bruler, `avant ${hhmm(h.bruler, tz)}`));
    }
  }
  // Chaque soir qui ouvre un jour de fête, puis la sortie (de Chabbat, si la fête y touche)
  let ouvert = false;
  for (let n = debut - 1; n <= fin + 1; n++) {
    const fete = n + 1 >= debut && n + 1 <= fin && estYomTov(n + 1, israel);
    if (!fete && !(ouvert && estJourSaint(n, israel))) continue;
    l.push(soirDe(n, lieu));
    ouvert = estJourSaint(n + 1, israel);
  }
  return l.filter(Boolean);
}

/** La fête tombe un vendredi, juste avant Chabbat : il faut un érouv tavchilin pour pouvoir cuisiner. Renvoie sa veille, ou null. */
export function erouvTavchilin(e, israel) {
  for (let n = e.debut; e.fiche !== 'omer' && n <= e.fin; n++) {
    if (jourSemaine(n) !== 5 || !estYomTov(n, israel)) continue;
    let veille = n - 1;
    while (estYomTov(veille, israel)) veille--;
    return veille;
  }
  return null;
}

/** Tous les horaires d'un jour : jeûne, ’hamets, Méguila, ’hanoukia, puis bougies ou havdala */
export function horairesDuJour(n, lieu) {
  const l = [];
  const ajouter = (h) => { if (h && h.n === n && !l.some((x) => x.quoi === h.quoi)) l.push(h); };
  for (const e of evenements(n, n + 2, lieu.israel)) {
    const nom = e.fiche === 'hanouka' ? '’Hanouka : ' : '';
    horaires(e, lieu).forEach((h) => ajouter({ ...h, quoi: `${nom}${h.quoi}` }));
  }
  ajouter(soirDe(n, lieu));
  return l;
}
