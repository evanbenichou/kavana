// Calendrier hébraïque : conversion de dates, fêtes, jeûnes, paracha de la semaine.
// Règles écrites pour l'appli (aucune bibliothèque), comparées jour par jour à Hebcal de 1950 à 2100.
//
// Une date est manipulée sous forme de « jour absolu » : un simple numéro de jour qui augmente de 1 chaque jour.

/* ---------- Dates civiles ---------- */

export const jourAbsolu = ({ a, m, j }) => Math.floor(Date.UTC(a, m - 1, j) / 86400000) + 719163;

export function dateCivile(n) {
  const d = new Date((n - 719163) * 86400000);
  return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, j: d.getUTCDate() };
}

/** 0 = dimanche … 5 = vendredi, 6 = Chabbat */
export const jourSemaine = (n) => ((n % 7) + 7) % 7;

/** Clé de rangement : « 2026-12-25 » */
export function cle(n) {
  const { a, m, j } = dateCivile(n);
  return `${a}-${String(m).padStart(2, '0')}-${String(j).padStart(2, '0')}`;
}

/* ---------- Année hébraïque ---------- */

const ORIGINE = -1373427;

export const estBissextile = (annee) => (7 * annee + 1) % 19 < 7;

function joursEcoules(annee) {
  const mois = Math.floor((235 * annee - 234) / 19);
  const parts = 12084 + 13753 * mois;
  const jours = 29 * mois + Math.floor(parts / 25920);
  return (3 * (jours + 1)) % 7 < 3 ? jours + 1 : jours;
}

function report(annee) {
  const avant = joursEcoules(annee - 1);
  const ici = joursEcoules(annee);
  const apres = joursEcoules(annee + 1);
  if (apres - ici === 356) return 2;
  return ici - avant === 382 ? 1 : 0;
}

const memoRochHachana = new Map();
/** Jour absolu du 1er Tichri de l'année donnée */
export function rochHachana(annee) {
  if (!memoRochHachana.has(annee)) {
    memoRochHachana.set(annee, ORIGINE + joursEcoules(annee) + report(annee));
  }
  return memoRochHachana.get(annee);
}

const memoMois = new Map();
/** Mois de l'année, dans l'ordre depuis Tichri : [clé, nombre de jours] */
export function moisDeLAnnee(annee) {
  if (memoMois.has(annee)) return memoMois.get(annee);
  const duree = rochHachana(annee + 1) - rochHachana(annee);
  const adar = estBissextile(annee) ? [['adar1', 30], ['adar2', 29]] : [['adar', 29]];
  const liste = [
    ['tichri', 30],
    ['hechvan', duree % 10 === 5 ? 30 : 29],
    ['kislev', duree % 10 === 3 ? 29 : 30],
    ['tevet', 29],
    ['chevat', 30],
    ...adar,
    ['nissan', 30],
    ['iyar', 29],
    ['sivan', 30],
    ['tamouz', 29],
    ['av', 30],
    ['eloul', 29],
  ];
  memoMois.set(annee, liste);
  return liste;
}

export const NOMS_MOIS = {
  tichri: ['Tichri', 'תשרי'],
  hechvan: ['’Hechvan', 'חשון'],
  kislev: ['Kislev', 'כסלו'],
  tevet: ['Tévet', 'טבת'],
  chevat: ['Chevat', 'שבט'],
  adar: ['Adar', 'אדר'],
  adar1: ['Adar I', 'אדר א׳'],
  adar2: ['Adar II', 'אדר ב׳'],
  nissan: ['Nissan', 'ניסן'],
  iyar: ['Iyar', 'אייר'],
  sivan: ['Sivan', 'סיון'],
  tamouz: ['Tamouz', 'תמוז'],
  av: ['Av', 'אב'],
  eloul: ['Eloul', 'אלול'],
};

/** Jour absolu -> { annee, mois, jour } */
export function versHebreu(n) {
  let annee = dateCivile(n).a + 3760;
  if (rochHachana(annee + 1) <= n) annee++;
  let reste = n - rochHachana(annee);
  for (const [mois, duree] of moisDeLAnnee(annee)) {
    if (reste < duree) return { annee, mois, jour: reste + 1 };
    reste -= duree;
  }
  throw new Error('Date hébraïque introuvable');
}

/** { annee, mois, jour } -> jour absolu. « adar » désigne Adar II les années à 13 mois. */
export function depuisHebreu(annee, mois, jour) {
  let voulu = mois;
  if (mois === 'adar' && estBissextile(annee)) voulu = 'adar2';
  let n = rochHachana(annee);
  for (const [nom, duree] of moisDeLAnnee(annee)) {
    if (nom === voulu) return n + jour - 1;
    n += duree;
  }
  throw new Error(`Mois inconnu : ${mois}`);
}

/* ---------- Écriture en lettres hébraïques ---------- */

const LETTRES = [
  [400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'],
  [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'],
  [3, 'ג'], [2, 'ב'], [1, 'א'],
];

export function enLettres(nombre) {
  let reste = nombre % 1000;
  let texte = '';
  while (reste > 0) {
    // 15 et 16 s'écrivent טו et טז, jamais avec les lettres du Nom
    if (reste === 15) { texte += 'טו'; break; }
    if (reste === 16) { texte += 'טז'; break; }
    const [valeur, lettre] = LETTRES.find(([v]) => v <= reste);
    texte += lettre;
    reste -= valeur;
  }
  return texte.length === 1 ? `${texte}׳` : `${texte.slice(0, -1)}״${texte.slice(-1)}`;
}

export function dateHebraiqueFr(n) {
  const { annee, mois, jour } = versHebreu(n);
  return `${jour} ${NOMS_MOIS[mois][0]} ${annee}`;
}

export function dateHebraiqueHe(n) {
  const { annee, mois, jour } = versHebreu(n);
  return `${enLettres(jour)} ${NOMS_MOIS[mois][1]} ${enLettres(annee)}`;
}

/* ---------- Fêtes et jeûnes ---------- */

// type : 'yomtov' (on ne travaille pas), 'hol-hamoed', 'jeune', 'roch-hodech', 'hanouka', 'jour'
const memoFetes = new Map();

function fetesDeLAnnee(annee, israel) {
  const id = `${annee}-${israel}`;
  if (memoFetes.has(id)) return memoFetes.get(id);
  const carte = new Map();
  const poser = (n, f) => carte.set(n, [...(carte.get(n) ?? []), f]);
  const jour = (mois, j) => depuisHebreu(annee, mois, j);
  const chabbat = (n) => jourSemaine(n) === 6;

  // Tichri
  poser(jour('tichri', 1), { id: 'roch-hachana', nom: 'Roch Hachana', type: 'yomtov', rang: 1 });
  poser(jour('tichri', 2), { id: 'roch-hachana', nom: 'Roch Hachana', type: 'yomtov', rang: 2 });
  const guedalia = jour('tichri', 3);
  poser(chabbat(guedalia) ? guedalia + 1 : guedalia, { id: 'guedalia', nom: 'Jeûne de Guédalia', type: 'jeune' });
  poser(jour('tichri', 10), { id: 'kippour', nom: 'Yom Kippour', type: 'yomtov', jeune: true });
  for (let j = 15; j <= 21; j++) {
    const yomtov = j === 15 || (!israel && j === 16);
    if (yomtov) poser(jour('tichri', j), { id: 'souccot', nom: 'Souccot', type: 'yomtov', rang: j - 14 });
    else if (j === 21) poser(jour('tichri', j), { id: 'hochaana-rabba', nom: 'Hochaana Rabba', type: 'hol-hamoed' });
    else poser(jour('tichri', j), { id: 'souccot', nom: '’Hol Hamoed Souccot', type: 'hol-hamoed' });
  }
  poser(jour('tichri', 22), {
    id: 'chemini-atseret', nom: israel ? 'Chemini Atséret et Sim’hat Torah' : 'Chemini Atséret', type: 'yomtov',
  });
  if (!israel) poser(jour('tichri', 23), { id: 'simhat-torah', nom: 'Sim’hat Torah', type: 'yomtov' });

  // ’Hanouka : 8 jours à partir du 25 Kislev
  for (let i = 0; i < 8; i++) {
    poser(jour('kislev', 25) + i, { id: 'hanouka', nom: '’Hanouka', type: 'hanouka', rang: i + 1 });
  }

  poser(jour('tevet', 10), { id: '10-tevet', nom: 'Jeûne du 10 Tévet', type: 'jeune' });
  poser(jour('chevat', 15), { id: 'tou-bichvat', nom: 'Tou Bichvat', type: 'jour' });

  // Adar
  if (estBissextile(annee)) poser(jour('adar1', 14), { id: 'pourim-katan', nom: 'Pourim Katan', type: 'jour' });
  const esther = jour('adar', 13);
  poser(chabbat(esther) ? esther - 2 : esther, { id: 'esther', nom: 'Jeûne d’Esther', type: 'jeune' });
  poser(jour('adar', 14), { id: 'pourim', nom: 'Pourim', type: 'jour' });
  poser(jour('adar', 15), { id: 'chouchan-pourim', nom: 'Chouchan Pourim', type: 'jour' });

  // Nissan
  for (let j = 15; j <= (israel ? 21 : 22); j++) {
    const yomtov = j === 15 || j === 21 || (!israel && (j === 16 || j === 22));
    poser(jour('nissan', j), yomtov
      ? { id: 'pessah', nom: 'Pessa’h', type: 'yomtov', rang: j - 14 }
      : { id: 'pessah', nom: '’Hol Hamoed Pessa’h', type: 'hol-hamoed' });
  }

  poser(jour('iyar', 14), { id: 'pessah-cheni', nom: 'Pessa’h Cheni', type: 'jour' });
  poser(jour('iyar', 18), { id: 'lag-baomer', nom: 'Lag Baomer', type: 'jour' });
  poser(jour('sivan', 6), { id: 'chavouot', nom: 'Chavouot', type: 'yomtov', rang: 1 });
  if (!israel) poser(jour('sivan', 7), { id: 'chavouot', nom: 'Chavouot', type: 'yomtov', rang: 2 });

  const tamouz = jour('tamouz', 17);
  poser(chabbat(tamouz) ? tamouz + 1 : tamouz, { id: '17-tamouz', nom: 'Jeûne du 17 Tamouz', type: 'jeune' });
  const neufAv = jour('av', 9);
  poser(chabbat(neufAv) ? neufAv + 1 : neufAv, { id: '9-av', nom: 'Ticha Béav', type: 'jeune', desLaVeille: true });
  poser(jour('av', 15), { id: 'tou-beav', nom: 'Tou Béav', type: 'jour' });

  // Roch ’Hodech : le 1er du mois, et aussi le 30 du mois précédent quand il existe
  const liste = moisDeLAnnee(annee);
  let debut = rochHachana(annee);
  liste.forEach(([mois, duree], i) => {
    if (i > 0) {
      if (liste[i - 1][1] === 30) poser(debut - 1, { id: 'roch-hodech', nom: `Roch ’Hodech ${NOMS_MOIS[mois][0]}`, type: 'roch-hodech' });
      poser(debut, { id: 'roch-hodech', nom: `Roch ’Hodech ${NOMS_MOIS[mois][0]}`, type: 'roch-hodech' });
    }
    debut += duree;
  });

  memoFetes.set(id, carte);
  return carte;
}

/** Fêtes, jeûnes et jours particuliers d'une date */
export function fetesDuJour(n, israel = false) {
  return fetesDeLAnnee(versHebreu(n).annee, israel).get(n) ?? [];
}

export const estYomTov = (n, israel) => fetesDuJour(n, israel).some((f) => f.type === 'yomtov');

/** Chabbat ou Yom Tov : jours où l'on ne touche pas au téléphone */
export const estJourSaint = (n, israel) => jourSemaine(n) === 6 || estYomTov(n, israel);

/** Compte du Omer commencé la veille au soir : 1 à 49, ou 0 en dehors de la période */
export function omer(n) {
  const premier = depuisHebreu(versHebreu(n).annee, 'nissan', 16);
  const jour = n - premier + 1;
  return jour >= 1 && jour <= 49 ? jour : 0;
}

/* ---------- Journées d’Israël et Chabbatot particuliers ---------- */

/** 5 Iyar, avancé ou retardé pour ne jamais toucher Chabbat */
export function yomHaatsmaout(annee) {
  const n = depuisHebreu(annee, 'iyar', 5);
  const j = jourSemaine(n);
  if (j === 5) return n - 1;
  if (j === 6) return n - 2;
  if (j === 1 && annee >= 5764) return n + 1;
  return n;
}

/** Yom Hachoah, Yom Hazikaron, Yom Haatsmaout, Yom Yerouchalayim. À part des fêtes : ces jours ne changent pas les prières de l'appli. */
export function journeesDIsrael(n) {
  const { annee, mois } = versHebreu(n);
  const l = [];
  if (mois === 'nissan' && annee >= 5711) {
    let choah = depuisHebreu(annee, 'nissan', 27);
    if (jourSemaine(choah) === 5) choah -= 1; else if (jourSemaine(choah) === 0) choah += 1;
    if (n === choah) l.push({ id: 'yom-hachoah', nom: 'Yom Hachoah', type: 'israel' });
  }
  if (mois === 'iyar' && annee >= 5708) {
    const independance = yomHaatsmaout(annee);
    if (n === independance - 1) l.push({ id: 'yom-hazikaron', nom: 'Yom Hazikaron', type: 'israel' });
    if (n === independance) l.push({ id: 'yom-haatsmaout', nom: 'Yom Haatsmaout', type: 'israel' });
    if (annee >= 5727 && n === depuisHebreu(annee, 'iyar', 28)) l.push({ id: 'yom-yerouchalayim', nom: 'Yom Yerouchalayim', type: 'israel' });
  }
  return l;
}

/** « Chabbat Zakhor », « Chabbat Chouva »… ou null */
export function chabbatParticulier(n, israel = false) {
  if (jourSemaine(n) !== 6) return null;
  const { annee, mois, jour } = versHebreu(n);
  const avant = (m, j) => { const d = depuisHebreu(annee, m, j); return n <= d && n > d - 7; }; // dernier Chabbat jusqu'à cette date comprise
  if (mois === 'tichri' && jour > 2 && jour < 10) return 'Chabbat Chouva';
  if (avant('adar', 1)) return 'Chabbat Chekalim';
  if (avant('adar', 13)) return 'Chabbat Zakhor';
  if (avant('nissan', 1)) return 'Chabbat Ha’hodech';
  if (n === depuisHebreu(annee, 'nissan', 1) - 7 - ((jourSemaine(depuisHebreu(annee, 'nissan', 1)) + 1) % 7)) return 'Chabbat Para';
  if (avant('nissan', 14)) return 'Chabbat Hagadol';
  if (avant('av', 9)) return 'Chabbat ’Hazon';
  if (mois === 'av' && jour > 9 && jour <= 16) return 'Chabbat Na’hamou';
  if (parachiotDuChabbat(n, israel).includes(15)) return 'Chabbat Chira';
  return null;
}

/* ---------- Paracha de la semaine ---------- */

export const PARACHIOT = [
  'Béréchit', 'Noa’h', 'Lekh Lekha', 'Vayéra', '’Hayé Sarah', 'Toledot', 'Vayétsé', 'Vayichla’h', 'Vayéchev', 'Mikets',
  'Vayigach', 'Vayé’hi', 'Chemot', 'Vaéra', 'Bo', 'Bechala’h', 'Yitro', 'Michpatim', 'Terouma', 'Tetsavé', 'Ki Tissa',
  'Vayakhel', 'Pekoudé', 'Vayikra', 'Tsav', 'Chemini', 'Tazria', 'Metsora', 'A’haré Mot', 'Kedochim', 'Émor', 'Béhar',
  'Bé’houkotaï', 'Bamidbar', 'Nasso', 'Béha’alotekha', 'Chela’h Lekha', 'Kora’h', '’Houkat', 'Balak', 'Pin’has', 'Matot',
  'Massé', 'Devarim', 'Vaét’hanan', 'Ékev', 'Reé', 'Choftim', 'Ki Tétsé', 'Ki Tavo', 'Nitsavim', 'Vayélekh', 'Haazinou',
];

const memoCycles = new Map();

/** Répartit les parachiot sur tous les Chabbatot, de Sim’hat Torah à la suivante */
function cycleParachiot(annee, israel) {
  const id = `${annee}-${israel}`;
  if (memoCycles.has(id)) return memoCycles.get(id);

  const debut = depuisHebreu(annee, 'tichri', israel ? 22 : 23) + 1;
  const pessah = depuisHebreu(annee, 'nissan', 15);
  const chavouot = depuisHebreu(annee, 'sivan', 6);
  const neufAv = depuisHebreu(annee, 'av', 9);
  const finAnnee = rochHachana(annee + 1);
  const finCycle = depuisHebreu(annee + 1, 'tichri', israel ? 22 : 23);

  // Chabbatot « libres » (sans fête ni ’Hol Hamoed) entre deux dates
  const libres = (de, a) => {
    const r = [];
    for (let n = de; n < a; n++) {
      if (jourSemaine(n) !== 6) continue;
      if (fetesDuJour(n, israel).some((f) => f.type === 'yomtov' || f.type === 'hol-hamoed')) continue;
      r.push(n);
    }
    return r;
  };

  const resultat = new Map();
  // Place les parachiot de « de » à « a » sur les Chabbatot, en doublant certaines paires s'il manque des semaines
  const repartir = (chabbatot, de, a, paires) => {
    let manque = a - de + 1 - chabbatot.length;
    const doubles = new Set();
    for (const p of paires) if (manque > 0 && p >= de && p + 1 <= a) { doubles.add(p); manque--; }
    let p = de;
    for (const n of chabbatot) {
      if (doubles.has(p)) { resultat.set(n, [p, p + 1]); p += 2; } else { resultat.set(n, [p]); p += 1; }
    }
    return p; // première paracha non lue
  };

  const hiver = libres(debut, pessah);
  let suite = repartir(hiver, 0, Math.max(24, hiver.length - 1), [21]);
  const omerLibres = libres(pessah, chavouot);
  suite = repartir(omerLibres, suite, Math.max(33, suite + omerLibres.length - 1), [26, 28, 31]);
  suite = repartir(libres(chavouot, neufAv + 1), suite, 43, [41, 38]);
  const tichri = libres(finAnnee, finCycle);
  repartir(libres(neufAv + 1, finAnnee), 44, tichri.length === 2 ? 50 : 51, [50]);
  repartir(tichri, tichri.length === 2 ? 51 : 52, 52, []);

  memoCycles.set(id, resultat);
  return resultat;
}

/** Numéros des parachiot lues un Chabbat donné ([] si une fête prend la place) */
export function parachiotDuChabbat(n, israel = false) {
  const { annee, mois, jour } = versHebreu(n);
  const cycle = mois === 'tichri' && jour <= (israel ? 22 : 23) ? annee - 1 : annee;
  return cycleParachiot(cycle, israel).get(n) ?? [];
}

/** Vézot Habérakha, la dernière paracha : lue à Sim’hat Torah, jamais un Chabbat ordinaire */
export const VEZOT = PARACHIOT.length;

/**
 * La lecture que l'on prépare : { chabbat, nums }. Celle du prochain Chabbat ; si une fête prend sa place, la suivante.
 * Entre Haazinou et Sim’hat Torah, c'est Vézot Habérakha, et chabbat est alors le jour de Sim’hat Torah.
 */
export function lectureAPreparer(n, israel = false) {
  let chabbat = n + ((6 - jourSemaine(n) + 7) % 7);
  while (!parachiotDuChabbat(chabbat, israel).length) chabbat += 7;
  const nums = parachiotDuChabbat(chabbat, israel);
  const torah = depuisHebreu(versHebreu(n).annee, 'tichri', israel ? 22 : 23);
  return nums[0] === 0 && n <= torah ? { chabbat: torah, nums: [VEZOT] } : { chabbat, nums };
}

/** Paracha de la semaine : celle du prochain Chabbat (ou d'aujourd'hui si on est Chabbat) */
export function parachaDeLaSemaine(n, israel = false) {
  const chabbat = n + ((6 - jourSemaine(n) + 7) % 7);
  const nums = parachiotDuChabbat(chabbat, israel);
  if (nums.length) return { chabbat, texte: nums.map((i) => PARACHIOT[i]).join('-'), fete: false };
  const fete = fetesDuJour(chabbat, israel).find((f) => f.type === 'yomtov' || f.type === 'hol-hamoed');
  return { chabbat, texte: fete ? fete.nom : '', fete: true };
}
