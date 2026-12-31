// Lecteur du Siddour : chargement des textes, choix des passages du jour, durée, place gardée.

import { aDire, autreOffice } from './office.js';
import { cle } from './calendrier.js';

const memo = new Map();

/** Charge le fichier de textes d'une prière. Il reste ensuite en mémoire. */
export function chargerTexte(priere, rite) {
  const id = `${priere}-${rite}`;
  if (!memo.has(id)) {
    const promesse = fetch(`donnees/${id}.json`).then((r) => {
      if (!r.ok) throw new Error(`Texte ${id} introuvable (${r.status})`);
      return r.json();
    });
    promesse.catch(() => memo.delete(id)); // permet de réessayer
    memo.set(id, promesse);
  }
  return memo.get(id);
}

/** Rite du texte affiché : sans réponse à l'onboarding, on commence en sépharade */
export const riteDuTexte = (profil) => (profil.rite === 'ashkenaze' ? 'ashkenaze' : 'sepharade');

/** Chabbat et les fêtes ont leurs propres offices : ces jours-là, on montre le texte du prochain jour ordinaire */
export function jourDuTexte(priere, n, israel) {
  let j = n;
  while (autreOffice(priere, j, israel)) j++;
  return j;
}

/** Une section, réduite aux passages à dire. « i » garde la position de chaque passage dans le fichier. */
export function preparerSection(s, contexte) {
  const blocs = s.blocs.map((b, i) => ({ ...b, i })).filter((b) => aDire(b.si, contexte));
  const mots = blocs.reduce((t, b) => t + (b.he ? b.he.split(/[ ־]/).length : 0), 0);
  return { ...s, blocs, mots };
}

/** Les sections à dire aujourd'hui. court : seulement l'essentiel (Cha'harit). */
export const preparer = (texte, contexte, court = false) => texte.sections
  .filter((s) => aDire(s.si, contexte) && (!court || !texte.parties || s.court))
  .map((s) => preparerSection(s, contexte));

/** Ce qu'on dit d'abord quand le temps manque, et qui fait qu'une prière est complète */
export const ESSENTIEL = { chaharit: ['chema', 'amida'], minha: ['amida'], arvit: ['chema', 'amida'] };
export const essentielDit = (priere, faites) => ESSENTIEL[priere].every((id) => faites.includes(id));

// Vitesses de lecture prudentes, en mots hébreux par minute
const VITESSE = { debut: 60, parfois: 85, toujours: 130 };
export const minutes = (mots, niveau) => Math.max(1, Math.round(mots / (VITESSE[niveau] ?? 85)));

/** « 45 min », « 1 h 20 » */
export const enMinutes = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`);

/** « Le Chéma » au milieu d'une phrase : « le Chéma » */
export const enPhrase = (titre) => titre.replace(/^(Les? |La |L’)/, (x) => x.toLowerCase());

/* ---------- Place gardée ---------- */

// lecture = { "2026-12-27": { minha: { section, bloc, faites: [], finie, avance } } }
// avance : lue avant son heure, pour se préparer. Quand l'heure vient, on repart du début.

export const lectureDuJour = (lecture, n, priere) => lecture[cle(n)]?.[priere] ?? null;

/** Une prière commencée et pas encore finie ? */
export const lectureEnCours = (place) => Boolean(place && !place.finie && !place.avance && (place.bloc > 0 || place.faites?.length > 0));

/** Range une nouvelle place et oublie celles des jours passés */
export function rangerLecture(lecture, n, priere, place) {
  const jour = cle(n);
  const garde = Object.fromEntries(Object.entries(lecture).filter(([j]) => j >= cle(n - 1)));
  return { ...garde, [jour]: { ...garde[jour], [priere]: place } };
}

const OU = {
  achre: 'à Achré', amida: 'à l’Amida', alenou: 'à Alénou', chema: 'au Chéma', hallel: 'au Hallel', tahanoun: 'au Ta’hanoun',
  korbanot: 'aux offrandes', reveil: 'aux bénédictions du matin', torah: 'aux bénédictions de la Torah', psaumes: 'aux psaumes du matin',
  psaume: 'au psaume de conclusion', 'psaume-du-jour': 'au psaume du jour', omer: 'au compte de l’Omer',
};

/** « à l’Amida, bénédiction 7 » */
export function ouEnEtais(sections, place) {
  const s = sections.find((x) => x.id === place?.section);
  if (!s) return '';
  let benediction = null;
  for (const b of s.blocs) { if (b.i > place.bloc) break; if (b.benediction) benediction = b.benediction; }
  const nom = OU[s.id] ?? `à « ${s.titre} »`;
  return benediction ? `${nom}, bénédiction ${benediction}` : nom;
}

/** Affichage de départ selon le niveau choisi à l'onboarding */
export function reglagesDeDepart(niveau) {
  return {
    hebreu: niveau !== 'debut',
    phonetique: niveau !== 'toujours',
    francais: niveau === 'debut',
    livreHe: niveau !== 'debut', // Tanakh et Michna : pas de phonétique, leurs langues se règlent à part
    livreFr: true,
    taille: 0,
    interligne: 1,
    explications: niveau !== 'toujours',
    minyan: false,
    court: niveau === 'debut', // Cha'harit : version courte pour commencer
    minuteur: 0,
  };
}
