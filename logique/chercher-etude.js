// Recherche dans l'étude : numéro de psaume, livre du Tanakh, traité de la Michna, paracha.

import { LIVRES, nomParacha, enChiffresHe, VEZOT } from './etude.js';
import { TEHILIM_CONNUS, PARACHIOT_HE } from '../donnees/etude.js';
import { plier } from './recherche.js';

const PSAUME = new Set(['psaume', 'psaumes', 'tehilim', 'tehila', 'psalm', 'tehilim'].map((m) => plier(m).trim()));

const INDEX = [
  ...Array.from({ length: VEZOT + 1 }, (_, i) => ({ cle: `p${i}`, nom: nomParacha(i), quoi: 'Paracha racontée', he: PARACHIOT_HE[i], page: { page: 'paracha', nums: [i] }, mots: plier(`${nomParacha(i)} paracha`), titre: plier(nomParacha(i)) })),
  ...LIVRES.map((l) => ({ cle: `${l.type}/${l.id}`, nom: l.nom, quoi: l.type === 'michna' ? 'Traité de la Michna' : (l.autre || 'Tanakh'), he: l.he, page: { page: 'livre', type: l.type, id: l.id }, mots: plier(`${l.nom} ${l.autre ?? ''} ${l.type}`), titre: plier(`${l.nom} ${l.autre ?? ''}`) })),
];

export function chercherEtude(demande, max = 6) {
  const mots = plier(demande).trim().split(' ').filter(Boolean);
  const resultats = [];
  // « 121 », « psaume 121 », « téhilim 20 »
  const nombre = mots.map(Number).find((x) => x >= 1 && x <= 150);
  if (nombre && mots.every((m) => /^\d+$/.test(m) || PSAUME.has(m))) {
    const connu = TEHILIM_CONNUS.find(([n]) => n === nombre);
    resultats.push({ cle: `t${nombre}`, nom: `Psaume ${nombre}`, quoi: connu ? connu[2].slice(0, -1) : 'Téhilim', he: enChiffresHe(nombre), page: { page: 'chapitre', type: 'tanakh', id: 'tehilim', ch: nombre } });
  }
  // « béréchit 12 », « berakhot 2 » : un livre et son chapitre
  const lettres = mots.filter((m) => !/^\d+$/.test(m));
  if (!lettres.length || lettres.join('').length < 3) return resultats;
  const suite = ` ${lettres.join(' ')}`;
  const note = (x) => (x.titre.startsWith(suite) ? 3 : (lettres.every((m) => x.titre.includes(` ${m}`)) ? 2 : (lettres.every((m) => x.mots.includes(` ${m}`)) ? 1 : 0)));
  const trouves = INDEX.map((x) => ({ x, n: note(x) })).filter((y) => y.n > 1 && !(resultats.length && y.x.cle === 'tanakh/tehilim')).sort((a, b) => b.n - a.n).slice(0, max).map(({ x }) => {
    const ch = mots.map(Number).find((y) => y >= 1);
    const l = LIVRES.find((y) => `${y.type}/${y.id}` === x.cle);
    return l && ch && ch <= l.chapitres ? { ...x, nom: `${x.nom}, chapitre ${ch}`, page: { page: 'chapitre', type: l.type, id: l.id, ch } } : x;
  });
  return [...resultats, ...trouves].slice(0, max);
}
