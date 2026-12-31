// Outil de préparation, pas utilisé par l'appli : fabrique les Téhilim, le Tanakh et la Michna du dossier donnees/.
// Lancer : TEXTES=/dossier/des/textes node outils/textes/etude.js
// Sources, toutes libres de droits, publiées par Sefaria : hébreu du Tanakh (tanach.us), Bible du Rabbinat (1899),
// Michna de Torat Emet, et la Michna du Talmud de Jérusalem traduite par Moïse Schwab (1878-1890).
// Le Tanakh « selon la Massora » ne sert qu'à vérifier la prononciation des qamats ; son texte n'est pas repris.
import fs from 'fs';
import './exceptions.js';
import './exceptions-tehilim.js';
import { phrase, inconnus, nue, EXCEPTIONS } from './phonetique.js';
import { typo } from './outils.js';
import { TANAKH, MICHNA } from '../../donnees/etude.js';
import { CORRECTIONS_FR, COMPLEMENTS, AVOT, GLOSES } from './etude-francais.js';

const D = process.env.TEXTES ?? '/home/claude/textes_etude/';
const lire = (f) => JSON.parse(fs.readFileSync(D + f, 'utf8')).text;
const sortie = (f) => new URL(`../../donnees/${f}`, import.meta.url).pathname;
const cons = (m) => m.normalize('NFD').replace(/[^\u05D0-\u05EA]/g, '');
const VOYELLES = /[\u05B0-\u05BC\u05C1\u05C2\u05C7]/;

/* ---------- Hébreu du Tanakh ---------- */

/** Un verset propre, tel qu'il se lit : quand un mot s'écrit d'une façon et se lit d'une autre, on garde la lecture */
function hebreu(brut) {
  let t = brut.replace(/<[^>]+>/g, '').replace(/[\u200d\u200e\u200f]/g, '').replace(/\//g, '').normalize('NFC');
  t = t.replace(/־\[/g, '־ [').replace(/\]־/g, '־]').replace(/\s+/g, ' ').trim();
  const mots = [];
  let dans = false;
  for (const m of t.split(' ')) {
    if (m.includes('[')) { // le mot écrit, sans voyelles, est juste avant : on l'enlève
      while (mots.length) {
        const parts = mots[mots.length - 1].m.split('־');
        const fin = parts[parts.length - 1];
        if (!fin || VOYELLES.test(fin) || !/[\u05D0-\u05EA]/.test(fin)) break;
        parts.pop();
        if (parts.length) { mots[mots.length - 1].m = `${parts.join('־')}־`; break; }
        mots.pop();
      }
      dans = true;
    }
    const x = m.replace(/[\[\]]/g, '');
    if (x) mots.push({ m: x, lu: dans });
    if (m.includes(']')) dans = false;
  }
  t = mots.filter(({ m }) => !/[\u05D0-\u05EA]/.test(m) || VOYELLES.test(m)).map(({ m }) => m).join(' ').replace(/־ /g, '־').replace(/ ?׃/g, '');
  // Le Nom, comme dans le Siddour de l'appli ; avec un « i », il se lit Élohim
  return t.replace(/י[\u05B0-\u05BC]*ה[\u05B0-\u05BC]*ו[\u05B0-\u05BC]*ה(?![\u05B0-\u05BC\u05D0-\u05EA])/g, (x) => (cons(x) !== 'יהוה' ? x : (/ו\u05B4/.test(x.normalize('NFD')) ? 'יֱהֹוִה' : 'יְהֹוָה'))).normalize('NFC');
}

/* ---------- Phonétique des Téhilim ---------- */

const massora = (t) => t.replace(/<span class="mam-kq-k">.*?<\/span>/g, ' ').replace(/<sup class="footnote-marker">.*?<\/sup>/g, '').replace(/<i class="footnote">.*?<\/i>/g, '')
  .replace(/<span class="mam-spi-(pe|samekh|invnun)">.*?<\/span>/g, ' ').replace(/&thinsp;|&nbsp;/g, ' ').replace(/<[^>]+>/g, '').replace(/[\[\]()׀׃]/g, ' ');

/** Aligne deux suites de mots par leurs consonnes (plus longue suite commune) : [[i, j], …] */
function aligner(a, b) {
  const n = a.length; const m = b.length;
  const l = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) l[i][j] = a[i] === b[j] ? l[i + 1][j + 1] + 1 : Math.max(l[i + 1][j], l[i][j + 1]);
  const r = [];
  for (let i = 0, j = 0; i < n && j < m;) if (a[i] === b[j]) { r.push([i, j]); i++; j++; } else if (l[i + 1][j] >= l[i][j + 1]) i++; else j++;
  return r;
}

export const suspects = [];
/** Mots d'un verset pour la phonétique : qamats lus « o » marqués, et une virgule à la grande pause du verset */
function motsLus(he, brutMassora) {
  const groupes = he.split(' ').map((g) => g.split('־'));
  const plat = groupes.flatMap((g, i) => g.map((m, k) => ({ i, k, m })));
  const M = massora(brutMassora).split(/[\s־]+/).filter((x) => /[\u05D0-\u05EA]/.test(x));
  const paires = aligner(plat.map((x) => cons(x.m)), M.map(cons));
  const pauses = new Set();
  for (const [a, b] of paires) {
    const { i, k, m } = plat[a];
    const mm = M[b].normalize('NFD');
    // La grande pause : etna'hta ; dans les Téhilim, « olé véyored », dont la seconde moitié peut être sur le mot suivant
    if (mm.includes('\u0591')) pauses.add(i);
    if (mm.includes('\u05AB')) pauses.add(/\u05AB.*\u05A5/.test(mm) || a + 1 >= plat.length ? i : plat[a + 1].i);
    if (!mm.includes('\u05C7') || EXCEPTIONS.has(nue(m)) || /^[והבלכמשד]*כל$/.test(cons(m))) continue;
    // Le même mot, avec ses qamats dans le même ordre
    const qm = [...mm].filter((c) => c === '\u05B8' || c === '\u05C7' || c === '\u05B3');
    let q = 0;
    const nm = [...m.normalize('NFD')];
    const places = nm.map((c, x) => (c === '\u05B8' || c === '\u05B3' || c === '\u05C7' ? x : -1)).filter((x) => x >= 0);
    if (places.length !== qm.length) { suspects.push(`${m} / ${M[b]}`); continue; }
    for (const x of places) { if (qm[q] === '\u05C7') nm[x] = '\u05C7'; q++; }
    groupes[i][k] = nm.join('').normalize('NFC');
  }
  return groupes.map((g, i) => ({ m: g.join('־'), p: i === groupes.length - 1 ? '.' : (pauses.has(i) ? ',' : '') }));
}

const NOMS_PROPRES = new Set(('אסף ידותון הימן איתן שאול אבשלום דואג אבימלך אחימלך יואב ארם אדום מואב עמון עמלק פלשת צור כוש אשור חרמון תבור בשן גלעד מנשה אפרים בנימן זבלון נפתלי שלמה קדש סיסרא יבין'
  + ' עורב ערב זאב זבח צלמנע עוג סיחון רהב שלם קישון אפרתה חם דתן אבירם פינחס מסה מריבה לויתן סכות שכם צובה זיף גבל לוט יוסף צידון תרשיש שבא סבא אופיר משך קדר חשבון סיחון מדין קרח לוי עשו שיח שמואל נהרים כשי בת־שבע').split(' '));
const avecMajuscule = (m, p) => p.split(' ').map((x, i) => {
  const c = cons(m.split('־')[i] ?? '');
  if (NOMS_PROPRES.has(c)) return x.startsWith('’h') ? `’H${x.slice(2)}` : x.charAt(0).toUpperCase() + x.slice(1);
  return x;
}).join(' ');

function phonetique(he, brutMassora) {
  const mots = motsLus(he, brutMassora);
  const l = phrase(mots).split(' ');
  // Un mot hébreu peut en donner plusieurs ; on remet la majuscule aux noms propres des Téhilim
  let k = 0;
  const r = mots.map(({ m }) => { const nb = m.split('־').length; const bout = l.slice(k, k + nb).join(' '); k += nb; return avecMajuscule(m, bout); });
  return r.join(' ').replace(/^(’?)(.)(.?)/, (x, a, b, c) => (a ? a + b.toUpperCase() + c : b.toUpperCase() + c)).replace(/\s+/g, ' ');
}

/* ---------- Français ---------- */

/** Choix du projet : en français, le nom de D. s'écrit « D. ». Le point de l'abréviation sert aussi de point final. */
const abreger = (t) => t.replace(/\bDieu\b\.?/g, 'D.');
const ACCENTS = [[/\bE(?=(cout|loign|clat|cart|vit|difi|migr|margn|largi|pouvant|pargn|pou[sx]|p[ée]e|galement|tends|tendez|tant\b|tait\b|tabli|crie|criv|lev|noncé|voqu|gypt|thiop|z[eé]ch|zra|rig|gar|tat|cole|pine|tranger|p[iî]tre|toile|t[eé]rn))/g, 'É'],
  [/\bElie\b/g, 'Élie'], [/\bElisée\b/g, 'Élisée'], [/\bElicha\b/g, 'Élicha'], [/\bEsaü\b/g, 'Ésaü'], [/\bEphra/g, 'Éphra'], [/\bElève/g, 'Élève'], [/\bElohim/g, 'Élohim'], [/\bElazar\b/g, 'Élazar']];

function francais(brut) {
  let t = brut.replace(/<[^>]+>/g, ' ').replace(/Ã‡/g, 'Ç').replace(/ ?\[dit le Seigneur\]/g, ', dit le Seigneur,').replace(/[\[\]_`´•“”„]/g, (c) => (c === '“' || c === '”' ? '"' : (c === '„' ? ',' : '')));
  t = t.replace(/[\u0590-\u05FF]/g, '').replace(/^\((\d+)\)\s?/, '').replace(/\s?\((10|[1-9])\)\s?(?=")/g, ' ').replace(/\b0n\b/g, 'On').replace(/\s—\s?/g, ' – ').replace(/, –/g, ' –');
  t = t.replace(/‘([^‘]+)’(?=[\s,.;:!?]|$)/g, '"$1"').replace(/([:;,.!?])"(?=[A-ZÀÉÊÔÇa-zà-ÿ])/g, '$1 "').replace(/([:;,.!?])« ?/g, '$1 « ').replace(/\s+/g, ' ').trim();
  t = t.replace(/(^|[.!?"«:;] ?)A (?=[a-zà-ÿéÉA-Z\d])/g, (x, a, i, tout) => (/^(\w+ )?(eu|été|dit|fait|donné)\b/.test(tout.slice(i + x.length)) ? x : `${a}À `)).replace(/(^|[.!?"«:;] ?)O (?=[A-ZÉa-zéè])/g, '$1Ô ');
  t = t.replace(/(?<!\p{L})l(?=ssachar|saac|sra[ëê]l|dum[ée]en|sboseth|bçân|ls(?!\p{L})|l(?!\p{L})|thamar|mm[êe]r|sma[ëe]l|yyê|ehoudi|[ée]zer|[ée]zrites|econia|erahme|[ée]houkhal|ahça|aw[âa]n|av[âa]n|edouthoun)/gu, 'I');
  t = t.replace(/\biI(?=[\sy’'])/g, 'il').replace(/([a-zà-ÿ])I(?=[a-zà-ÿ])/g, '$1l').replace(/\bles? Dieux\b|\bdes Dieux\b|\bleurs Dieux\b/g, (x) => x.replace('Dieux', 'dieux')).replace(/\bSabbat(s?)\b/g, 'Chabbat').replace(/\bd’Our[Kk]asdim/g, 'd’Our-Kasdim');
  for (const [a, b] of ACCENTS) t = t.replace(a, b);
  return abreger(typo(t)).replace(/«\u00a0\s*»/g, '').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').replace(/(\p{L})\(/gu, '$1 (').trim();
}

// Limites de mots qui connaissent les accents (le « \b » de JavaScript les ignore)
const mot = (x, options = 'gu') => new RegExp(`(?<!\\p{L})(?:${x})(?!\\p{L})`, options);
const RAB = '(Rabbi |Rabban |ben |b\\. |fils de |bar )';
const MODERNE = [ // écriture des noms, comme dans le reste de l'appli
  [/(?<!\p{L})R\. ?(?=[A-ZÉ]|aqiba)/gu, 'Rabbi '], [/(?<!\p{L})Rab\. (?=[A-ZÉ])/gu, 'Rabban '], [mot('Rabbi Gam[a]?liel'), 'Rabban Gamliel'], [mot('Rabbi (Simon|Siméon|Chimon) (b\\.|ben|fils de) (Rabban )?Gam[a]?liel'), 'Rabban Chimon ben Gamliel'],
  [mot(`${RAB}(?:Judah?|Yeh[o]?uda|Yéhuda)`), '$1Yéhouda'], [mot(`${RAB}(?:Simon|Siméon)`), '$1Chimon'],
  [mot(`${RAB}(?:Josu[ée])`), '$1Yéhochoua'], [mot(`${RAB}(?:Isma[ëe]l)`), '$1Yichmaël'], [mot('[EÉ]li[eé][sz]er'), 'Éliézer'], [mot('[EÉ]l[eé]azar'), 'Élazar'],
  [mot('M[eé][iï]r'), 'Méïr'], [mot('S(?:c)?hamm?aï'), 'Chammaï'], [mot('S(?:c)?hamm?aïtes?'), 'Chammaïtes'], [mot('Hill[eé]lites'), 'Hillélites'], [mot("Shabb?a[th]*'?s?", 'giu'), 'Chabbat'], [mot('[Ss]abbats?'), 'Chabbat'], [mot("[Ss]hema'?"), 'Chéma'], [mot('Halla'), '’Halla'],
  [mot('(?:la )?[Ff]êtes? des (?:Tabernacles|Tentes|cabanes|tabernacles|tentes)'), 'Souccot'], [mot('des Tabernacles'), 'de Souccot'], [mot('aux [Tt]abernacles'), 'à Souccot'], [mot('les [Tt]abernacles'), 'Souccot'], [mot('Suk+a'), 'Soucca'], [mot('suk+a'), 'soucca'], [mot('Suk+oth?'), 'Souccot'],
  [mot('d[eu]s? Pâques?'), 'de Pessa’h'], [mot('la Pâque'), 'l’agneau de Pessa’h'], [mot('Pâques?'), 'Pessa’h'], [mot('la Pentecôte'), 'Chavouot'], [mot('Pentecôte'), 'Chavouot'], [mot('Hanuk?ka'), '’Hanouka'], [mot('Pur[i]m'), 'Pourim'],
  [mot('Meg[hu]*illa?'), 'Méguila'], [mot('meg[hu]*illa?'), 'méguila'], [mot('S(?:c?)hofar'), 'Choffar'], [mot('shofar'), 'choffar'],
  [mot('Tis[c]?hri'), 'Tichri'], [mot('Siwan'), 'Sivan'], [mot('Shebat'), 'Chevat'], [mot('Elul|Ellul|Eloul'), 'Éloul'], [mot('Kislew'), 'Kislev'], [mot('T[eé]beth?'), 'Tévet'], [mot('Tamm[o]?uz'), 'Tamouz'], [mot('Mar[h]?[’\']?[h]?es[c]?h?wan'), '’Hechvan'], [/(\d+|mois d[’'])( ?)Ab(?!\p{L})/gu, '$1$2Av'],
  [mot('Torah?'), 'Torah'], [mot('Mis[c]?hnah?'), 'Michna'], [mot('Tarphon'), 'Tarfon'], [mot('Hakhinaï|Hachinaï'), '’Hakhinaï'],
  [mot('Ketuba'), 'Kétouba'], [mot('ketuba'), 'kétouba'], [mot('Yohanan'), 'Yo’hanan'], [mot('la Loi'), 'la Torah'], [mot('du [Gg]rand [Pp]ardon'), 'de Kippour'], [mot('du Pardon'), 'de Kippour'], [mot('[Aa][kq]i[bv]a'), 'Akiva'],
  [mot('J[ée]hovah?'), 'l’Éternel'], [/(?<!\p{L})Eternel/gu, 'Éternel'], [mot('Hallel', 'giu'), 'Hallel'],
];

const G = GLOSES.map((g) => g.normalize('NFC')).join('|');
const GLOSE_ENTRE = new RegExp(`\\s?\\((?:grec : |latin : )?(?:(?:${G})(?: ?»)?[ ,]*)+\\)`, 'gu');
const GLOSE = new RegExp(`,?[ \u00a0](?:${G})(?!\\p{L})(?:[ \u00a0]?»)?`, 'gu');
const VOCABULAIRE = [
  [mot('samedis?'), 'Chabbat'], [/celle du gr\. pardon et des Tentes/g, 'celle de Kippour et celle de Souccot'], [/«\s+/g, '«\u00a0'], // mots hébreux courants, écrits comme dans le reste de l'appli
  [mot('[Ee]ruvs'), 'érouvin'], [mot('[Ee]ruv|éroub'), 'érouv'], [mot('[Ll]ulav|[Ll]oulab'), 'loulav'], [mot('[Ss]habb?atiques'), 'sabbatiques'], [mot('[Ss]habb?atique'), 'sabbatique'], [mot('pea'), 'péa'], [mot('théphilins'), 'téfilines'], [mot('phylactères'), 'téfilines'],
  [mot('[Mm]ezuza'), 'mézouza'], [mot('[Mm]ezuzot|mezouz[oô]th'), 'mézouzot'], [mot('haftarah'), 'haftara'], [mot('talit'), 'talith'], [mot('habdalah'), 'havdala'], [mot('prosbou?lh'), 'prozboul'], [mot('entr’elles'), 'entre elles'], [mot('entr’eux'), 'entre eux'], [mot('septenaire|septennaire'), 'septénaire'], [mot('jérusalémite'), 'de Jérusalem'], [mot('tekia'), 'tékia'], [mot('teroua'), 'téroua'], [mot('pilis|pilos'), 'pilis'], [/ ;(?=\p{L})/gu, ' ; '], [/»?\s*«\s*$/u, ' »'], [mot('muad'), 'mouad'], [mot('muadim'), 'mouadim'], [mot('tebel'), 'tével'],
  [mot('[Kk]ethouba'), 'kétouba'], [mot('shemita|shmita'), 'chemita'], [mot('sopha'), 'sofa'], [mot('voeu'), 'vœu'], [mot('voeux'), 'vœux'], [mot('dûs'), 'dus'], [mot('dimes'), 'dîmes'], [mot('dime'), 'dîme'], [mot('kipour'), 'Kippour'], [/(\d) ?er(?!\p{L})/gu, '$1er'],
];
function michnaFr(brut) {
  let t = brut.replace(/<sup class="footnote-marker">.*?<\/sup>/g, '').replace(/<i class="footnote">.*?<\/i>/g, '').replace(/&amp;/g, '&');
  t = t.replace(/\((?:p|ci-après|voir|cf|Cf|V|J|B|b|ib|ibid)\.[^)]*\)/g, '').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1');
  for (const [a, b] of MODERNE) t = t.replace(a, b);
  t = francais(t).normalize('NFC');
  t = t.replace(GLOSE_ENTRE, '').replace(GLOSE, '').replace(/(?<!\p{L})(\p{L}+) »(?=[ ,.;)]|$)/gu, (x, m, i, tout) => (tout.slice(0, i).split('«').length > tout.slice(0, i).split('»').length ? x : m));
  for (const [a, b] of VOCABULAIRE) t = t.replace(a, b);
  return t.replace(/\s+([,.])/g, '$1').replace(/,\s*,/g, ',').replace(/\(\s*\)/g, '').replace(/ +/g, ' ').trim();
}

/* ---------- Fabrication ---------- */

const compact = (o) => JSON.stringify(o);
const ecrire = (f, tete, lignes) => {
  const corps = `${compact(tete).slice(0, -1)},"c":[\n${lignes.map((c) => ` [${c.map(compact).join(',\n  ')}]`).join(',\n')}\n]}\n`;
  JSON.parse(corps);
  fs.mkdirSync(sortie(f).replace(/\/[^/]+$/, ''), { recursive: true });
  fs.writeFileSync(sortie(f), corps);
  return corps.length;
};
const corrigeFr = (id, c, v, t) => { const k = `${id} ${c}, ${v}`; const x = CORRECTIONS_FR[k]; if (!x) return t; if (typeof x === 'string') return typo(x); if (x[0] instanceof RegExp ? !x[0].test(t) : !t.includes(x[0])) { console.log(`  correction introuvable : ${k} (${x[0]})`); return t; } return t.replace(x[0], x[1]); };
let poids = 0;

export function tehilim() {
  const H = lire('tanakh/Psalms.he.json'); const F = lire('tanakh/Psalms.fr.json'); const M = lire('massora/Psalms.json');
  const lignes = H.map((ch, c) => ch.map((v, i) => { const he = hebreu(v); return [he, phonetique(he, M[c][i]), corrigeFr('tehilim', c + 1, i + 1, francais(F[c][i]))]; }));
  poids += ecrire('tehilim.json', { id: 'tehilim', aRelire: 'Phonétique produite par un programme : à faire relire par un rabbin avant publication.' }, lignes);
  return lignes;
}

export function tanakh() {
  for (const l of TANAKH.flatMap((g) => g.livres)) {
    if (l.id === 'tehilim') continue;
    const H = lire(`tanakh/${l.source}.he.json`); const F = lire(`tanakh/${l.source}.fr.json`);
    if (H.length !== l.chapitres) throw new Error(`${l.id} : ${H.length} chapitres`);
    const lignes = H.map((ch, c) => ch.map((v, i) => [hebreu(v), corrigeFr(l.id, c + 1, i + 1, francais(F[c][i] ?? ''))]));
    poids += ecrire(`tanakh/${l.id}.json`, { id: l.id }, lignes);
  }
}

const michnaHe = (t) => t.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,:])/g, '$1').trim().replace(/\s*:$/, '').normalize('NFC');
export const sansFrancais = {};
export function michna() {
  for (const l of MICHNA.flatMap((o) => o.livres)) {
    const f = `michna/${l.source}`;
    const H = lire(`${f}.he.json`);
    if (H.length !== l.chapitres) throw new Error(`${l.id} : ${H.length} chapitres`);
    const F = fs.existsSync(`${D}${f}.schwab.json`) ? lire(`${f}.schwab.json`) : [];
    let vides = 0; let n = 0;
    const lignes = H.map((ch, c) => ch.map((m, i) => {
      n++;
      const cle = `${l.id} ${c + 1}, ${i + 1}`;
      const fr = l.id === 'avot' ? typo(AVOT[c][i]) : (COMPLEMENTS[cle] ? typo(COMPLEMENTS[cle]) : corrigeFr(l.id, c + 1, i + 1, michnaFr(F[c]?.[i] ?? '')));
      if (!fr) { vides++; (sansFrancais[l.id] ??= []).push(`${c + 1}, ${i + 1}`); return [michnaHe(m)]; }
      return [michnaHe(m), fr];
    }));
    if (l.id === 'avot' && AVOT.some((ch, c) => ch.length !== H[c].length)) throw new Error('Avot : nombre de michnayot');
    if ((l.francais ?? 'oui') === 'oui' && vides) console.log(`  ${l.id} : ${vides} sur ${n} sans français`, sansFrancais[l.id].join(' ; '));
    poids += ecrire(`michna/${l.id}.json`, { id: l.id }, lignes);
  }
}

if (process.argv[1]?.endsWith('etude.js')) {
  const quoi = process.argv.slice(2);
  if (!quoi.length || quoi.includes('tehilim')) tehilim();
  if (!quoi.length || quoi.includes('tanakh')) tanakh();
  if (!quoi.length || quoi.includes('michna')) michna();
  console.log('mots inconnus', inconnus.size, [...inconnus].slice(0, 40).join(' '), '| qamats à vérifier', suspects.length, suspects.slice(0, 20).join(' ; '), '|', Math.round(poids / 1024), 'Ko');
}
