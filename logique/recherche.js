// Recherche dans le Siddour : tolère les accents oubliés et les façons d'écrire l'hébreu (Shema, Chéma, chema).

import { chargerTexte } from './lecture.js';
import { MOTS_CLES } from '../donnees/textes.js';

const TEXTES = ['chaharit', 'minha', 'arvit', 'berakhot'];

/** Écriture simplifiée, la même pour ce qu'on tape et pour les textes */
export function plier(texte) {
  return ` ${texte.replace(/\bD\./g, 'dieu').normalize('NFD').replace(/[\u0300-\u036f’'‘]/g, '').toLowerCase()
    .replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim()} `
    .replace(/sch|sh/g, 'ch').replace(/kh/g, 'h').replace(/tz/g, 'ts').replace(/ph/g, 'f').replace(/w/g, 'v')
    .replace(/ou|oo/g, 'u').replace(/gu(?=[ei])/g, 'g').replace(/qu|q/g, 'k').replace(/cc(?=[aou])|ck/g, 'k').replace(/c(?=[aou lrt])/g, 'k').replace(/c(?=[eiy])/g, 's')
    .replace(/y/g, 'i').replace(/ei/g, 'e').replace(/([a-z])\1+/g, '$1').replace(/([^c])h(?= )/g, '$1');
}

const consonnes = (t) => t.normalize('NFD').replace(/[^\u05D0-\u05EA ]/g, '').replace(/ +/g, ' ').trim();
const VIDES = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'un', 'une', 'a', 'au', 'et', 'en', 'pour', 'sur', 'priere', 'prier', 'benediktion'].map((m) => plier(m).trim()));

const memo = new Map();

/** Prépare la recherche pour un rite : la liste des prières et bénédictions, et celle des passages */
export function preparerRecherche(rite) {
  if (!memo.has(rite)) {
    const promesse = Promise.all(TEXTES.map((p) => chargerTexte(p, rite))).then((textes) => {
      const titres = [];
      const passages = new Map();
      textes.forEach((t) => t.sections.forEach((s) => {
        const ou = { priere: t.priere, id: s.id };
        const titre = t.priere === 'berakhot' ? s.nom : s.titre;
        if (!/kaddich|barekhou-fin/.test(s.id) || s.id === 'hatsi-kaddich') {
          titres.push({ ...ou, titre: s.titre, nom: s.nom, he: s.he, titres: plier(`${s.titre} ${s.nom ?? ''}`), cles: plier(`${t.priere === 'berakhot' ? s.intro : ''} ${MOTS_CLES[s.id] ?? ''}`), nu: consonnes(s.he) });
        }
        s.blocs.forEach((b, i) => {
          if (!b.he) return;
          const nu = consonnes(b.he);
          const deja = passages.get(nu); // l'Amida est dans les trois offices : un seul résultat
          if (deja) { if (!deja.lieux.some((l) => l.priere === ou.priere)) deja.lieux.push({ ...ou, bloc: i, titre }); return; }
          passages.set(nu, { fr: b.fr, ph: b.ph, he: b.he, nu, fr1: plier(b.fr), ph1: plier(b.ph), lieux: [{ ...ou, bloc: i, titre }] });
        });
      }));
      return { titres, passages: [...passages.values()] };
    });
    promesse.catch(() => memo.delete(rite));
    memo.set(rite, promesse);
  }
  return memo.get(rite);
}

/** Mots utiles de la demande, déjà simplifiés */
export function motsCherches(demande) {
  const tous = plier(demande).trim().split(' ').filter(Boolean);
  const utiles = tous.filter((m) => !VIDES.has(m));
  return utiles.length ? utiles : tous;
}

/** « guérison » retrouve aussi « guéris-nous » */
export const racine = (m) => (m.length > 6 ? m.slice(0, -2) : m);

const MAX = 30;

/** Résultats : { titres, passages, reste } du plus proche au plus lointain */
export function chercher(index, demande) {
  const he = consonnes(demande);
  if (he.length > 1) {
    const passages = index.passages.filter((p) => p.nu.includes(he));
    return { titres: index.titres.filter((t) => t.nu.includes(he)), passages: passages.slice(0, MAX), reste: Math.max(0, passages.length - MAX) };
  }
  const mots = motsCherches(demande);
  if (!mots.length || mots.join('').length < 2) return { titres: [], passages: [], reste: 0 };
  const suite = mots.join(' ');
  /** 4 : le texte commence par ces mots ; 3 : la phrase exacte ; 2 : chaque mot commence un mot du texte ; 1 : approchant ; 0 : absent */
  const note = (t) => {
    const ou = t.indexOf(` ${suite}`);
    if (ou >= 0) return ou === 0 ? 4 : 3;
    if (mots.every((m) => t.includes(` ${m}`))) return 2;
    return mots.every((m) => m.length > 3 && (t.includes(m) || t.includes(` ${racine(m)}`))) ? 1 : 0;
  };
  const titres = index.titres.map((t) => ({ t, n: note(t.titres) * 10 || note(t.titres + t.cles) })).filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n).map((x) => x.t);
  const passages = index.passages.map((p) => ({ p, n: Math.max(note(p.fr1), note(p.ph1)) || note(p.fr1 + p.ph1) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).map((x) => x.p);
  return { titres: grouper(titres), passages: passages.slice(0, MAX), reste: Math.max(0, passages.length - MAX) };
}

/** « Alénou » existe dans les trois offices : une seule ligne, avec le choix de l'office */
function grouper(titres) {
  const l = [];
  for (const t of titres) {
    const deja = t.priere !== 'berakhot' && l.find((x) => x.priere !== 'berakhot' && x.id === t.id && x.titre === t.titre);
    if (deja) deja.lieux.push(t); else l.push({ ...t, lieux: [t] });
  }
  return l;
}
