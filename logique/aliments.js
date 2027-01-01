// Quelle bérakha pour cet aliment ? Recherche tolérante, et réponse selon le rite.

import { ALIMENTS } from '../donnees/aliments.js';
import { plier } from './recherche.js';

/** Bénédictions d'avant : id dans les textes des Bérakhot */
export const AVANT = { pain: 'Hamotsi', mezonot: 'Mézonot', vin: 'Haguéfen', arbre: 'Haéts', terre: 'Haadama', chehakol: 'Chéhakol' };
/** Bénédictions d'après : texte à ouvrir, et ce qu'il faut y cocher */
export const APRES = {
  bh: { nom: 'Birkat hamazon', id: 'birkat-hamazon' }, am: { nom: 'Al hami’hya', id: 'al-hamihya', choix: 'mezonot' },
  av: { nom: 'Al haguéfen', id: 'al-hamihya', choix: 'vin' }, af: { nom: 'Al haéts', id: 'al-hamihya', choix: 'sept' }, bn: { nom: 'Boré néfachot', id: 'bore-nefachot' },
};

const fiche = (categorie) => ([nom, avant, apres, options = {}]) => ({ nom, categorie, avant, apres, ...options });
export const TOUS = ALIMENTS.flatMap((g) => g.liste.map(fiche(g.nom)));
const PETITS = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'un', 'une', 'a', 'au', 'aux', 'et', 'en', 'avec'].map((m) => plier(m).trim()));
/** Les mots qui comptent : « jus d'orange », « jus d orange » et « jus orange » se valent */
const motsDe = (texte) => {
  const tous = plier(texte.replace(/(^|[\s(])[dl][’'‘]/gi, '$1')).trim().split(' ').filter(Boolean);
  const utiles = tous.filter((m) => !PETITS.has(m));
  return utiles.length ? utiles : tous;
};
/** « avocats » retrouve « avocat », « gâteaux » retrouve « gâteau » ; mais « paix » n'est pas « pain » */
const singulier = (m) => (m.length > 3 ? m.replace(/s$/, '').replace(/ux$/, 'u') : m);
const INDEX = TOUS.map((a) => { const nom = motsDe(a.nom).join(' '); return { a, nom: ` ${nom}`, mots: ` ${nom} ${motsDe(a.mots ?? '').join(' ')} ` }; });

/** Les aliments les plus proches de ce qui est tapé */
export function chercherAliment(demande, max = 8) {
  const mots = motsDe(demande).map(singulier);
  if (!mots.length || mots.join('').length < 2) return [];
  const suite = ` ${mots.join(' ')}`;
  const note = ({ nom, mots: m }) => {
    if (nom.trim().split(' ').map(singulier).join(' ') === mots.join(' ')) return 100;
    if (nom.startsWith(suite)) return 80 - nom.length / 10;
    if (mots.every((x) => nom.includes(` ${x}`))) return 60 - nom.length / 10;
    if (m.includes(`${suite} `) || m.includes(`${suite}s `)) return 45;
    if (mots.every((x) => m.includes(` ${x}`))) return 30;
    return 0;
  };
  return INDEX.map((x) => ({ a: x.a, n: note(x) })).filter((x) => x.n > 0).sort((x, y) => y.n - x.n).slice(0, max).map((x) => x.a);
}

/** La réponse pour un rite, et ce qui change dans l'autre. pessah : la matsa y prend la place du pain, pour tous. */
export function reponse(aliment, rite, pessah = false) {
  if (pessah && aliment.p) return { ...aliment.p, autre: null };
  const [ici, la] = rite === 'ashkenaze' ? ['k', 's'] : ['s', 'k'];
  const pour = (r) => ({ avant: aliment.avant, apres: aliment.apres, note: aliment.note, partage: aliment.partage, ...aliment[r] });
  const moi = pour(ici);
  const autre = pour(la);
  const differe = moi.avant !== autre.avant || moi.apres !== autre.apres;
  return { ...moi, autre: differe ? { ...autre, chez: rite === 'ashkenaze' ? 'Chez les Séfarades' : 'Chez les Ashkénazes' } : null };
}
