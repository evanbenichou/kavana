// Que dit-on aujourd'hui ? Règles qui choisissent les passages du jour : pluie, Roch ’Hodech, jeûnes, Ta’hanoun…
// Vérifiées jour par jour avec Hebcal. À faire valider par un rabbin avant la publication.

import { jourSemaine, versHebreu, depuisHebreu, fetesDuJour, estJourSaint, jourAbsolu, omer, yomHaatsmaout } from './calendrier.js';

const avec = (n, israel, ids) => fetesDuJour(n, israel).some((f) => ids.includes(f.id) || ids.includes(f.type));

/** « Machiv haroua’h » : de Chemini Atséret (22 Tichri) à la veille de Pessa’h */
function enHiver(h) {
  return ['hechvan', 'kislev', 'tevet', 'chevat', 'adar', 'adar1', 'adar2'].includes(h.mois)
    || (h.mois === 'tichri' && h.jour >= 22) || (h.mois === 'nissan' && h.jour <= 14);
}

/** Demande de pluie : en Israël depuis le 7 ’Hechvan ; ailleurs depuis le soir du 4 décembre (du 5 avant une année civile bissextile) */
function demandeDePluie(n, israel) {
  const h = versHebreu(n);
  if (!enHiver(h) || h.mois === 'tichri') return false;
  if (israel) return n >= depuisHebreu(h.annee, 'hechvan', 7);
  const a = h.annee - 3761; // année civile où tombe l'automne de cette année hébraïque
  const suivante = a + 1;
  const bissextile = (suivante % 4 === 0 && suivante % 100 !== 0) || suivante % 400 === 0;
  return n > jourAbsolu({ a, m: 12, j: bissextile ? 5 : 4 });
}

/**
 * Jour sans Ta’hanoun ? Renvoie la raison, ou null.
 * selon : true quand l'usage change d'une communauté à l'autre.
 */
function jourSansTahanoun(n, israel, jerusalem) {
  const { mois, jour, annee } = versHebreu(n);
  const f = fetesDuJour(n, israel);
  if (jourSemaine(n) === 6) return { nom: 'Chabbat' };
  const marquante = f.find((x) => ['yomtov', 'hol-hamoed', 'hanouka', 'roch-hodech'].includes(x.type)
    || ['tou-bichvat', 'pourim', 'chouchan-pourim', 'pourim-katan', 'lag-baomer', '9-av', 'tou-beav'].includes(x.id));
  if (marquante) return { nom: marquante.nom };
  if (mois === 'nissan') return { nom: 'le mois de Nissan' };
  // Quand le 15 Adar tombe un Chabbat, Pourim se termine le dimanche à Jérusalem
  if (jerusalem && ['adar', 'adar2'].includes(mois) && jour === 16 && jourSemaine(n) === 0) return { nom: 'Pourim à Jérusalem' };
  if (mois === 'adar1' && jour === 15) return { nom: 'Chouchan Pourim Katan' };
  if (mois === 'sivan' && jour <= (israel ? 7 : 8)) return { nom: jour < 6 ? 'les jours avant Chavouot' : 'le lendemain de Chavouot' };
  if (mois === 'eloul' && jour === 29) return { nom: 'la veille de Roch Hachana' };
  if (mois === 'tichri' && jour === 9) return { nom: 'la veille de Kippour' };
  if (mois === 'tichri' && jour > 9 && jour <= (israel ? 23 : 24)) return { nom: jour < 15 ? 'les jours entre Kippour et Souccot' : 'le lendemain de la fête' };
  // Usages qui varient
  if (mois === 'tichri' && jour > 9) return { nom: 'la fin du mois de Tichri', selon: true };
  if (mois === 'sivan' && jour <= 13) return { nom: 'les jours après Chavouot', selon: true };
  if (mois === 'iyar' && jour === 14) return { nom: 'Pessa’h Cheni', selon: true };
  if (mois === 'iyar' && annee >= 5708 && n === yomHaatsmaout(annee)) return { nom: 'Yom Haatsmaout', selon: true };
  if (mois === 'iyar' && annee >= 5727 && jour === 28) return { nom: 'Yom Yerouchalayim', selon: true };
  return null;
}

/** Ta’hanoun à Minha : { dire: 'oui' | 'non' | 'selon', raison } */
export function tahanounAMinha(n, israel, jerusalem = false) {
  const ici = jourSansTahanoun(n, israel, jerusalem);
  if (ici && !ici.selon) return { dire: 'non', raison: ici.nom };
  if (jourSemaine(n) === 5) return { dire: 'non', raison: 'la veille de Chabbat' };
  const { mois, jour } = versHebreu(n);
  const demain = jourSansTahanoun(n + 1, israel, jerusalem);
  // La veille d'un jour sans Ta’hanoun, on l'arrête dès Minha, sauf avant la veille de Roch Hachana et de Kippour
  const exception = (mois === 'eloul' && jour === 28) || (mois === 'tichri' && jour === 8);
  if (demain && !demain.selon && !exception) return { dire: 'non', raison: `la veille ${de(demain.nom)}` };
  if (ici) return { dire: 'selon', raison: ici.nom };
  return { dire: 'oui' };
}

function de(nom) {
  if (nom.startsWith('le ')) return `du ${nom.slice(3)}`;
  if (nom.startsWith('les ')) return `des ${nom.slice(4)}`;
  if (nom.startsWith('Jeûne')) return `du ${nom.charAt(0).toLowerCase()}${nom.slice(1)}`;
  return `de ${nom}`;
}

/** Ta’hanoun à Cha’harit : seul le jour lui-même compte, pas la veille */
export function tahanounAChaharit(n, israel, jerusalem = false) {
  const ici = jourSansTahanoun(n, israel, jerusalem);
  if (!ici) return { dire: 'oui' };
  return { dire: ici.selon ? 'selon' : 'non', raison: ici.nom };
}

/** Le soir ouvre déjà le jour hébraïque suivant : Arvit du 26 décembre se dit avec les règles du 27 */
export const jourDeLOffice = (priere, n) => (priere === 'arvit' ? n + 1 : n);

/** L'office de cette prière est-il celui des jours de semaine ? Sinon, renvoie le nom du jour. */
export function autreOffice(priere, n, israel) {
  const j = jourDeLOffice(priere, n);
  if (!estJourSaint(j, israel)) return null;
  const fete = fetesDuJour(j, israel).find((f) => f.type === 'yomtov');
  return fete ? fete.nom : 'Chabbat';
}

/** Conditions communes aux prières, pour une date hébraïque */
function duJour(n, israel, jerusalem) {
  const h = versHebreu(n);
  const fetes = fetesDuJour(n, israel);
  const jeune = fetes.find((f) => f.type === 'jeune');
  const c = {
    israel,
    hiver: enHiver(h),
    pluie: demandeDePluie(n, israel),
    techouva: h.mois === 'tichri' && h.jour <= 10,
    jeune: Boolean(jeune),
    neufAv: jeune?.id === '9-av',
    nomDuJeune: jeune?.nom,
    rochHodech: avec(n, israel, ['roch-hodech']),
    holPessah: h.mois === 'nissan' && avec(n, israel, ['hol-hamoed']),
    holSouccot: h.mois === 'tichri' && avec(n, israel, ['hol-hamoed']),
    hanouka: avec(n, israel, ['hanouka']),
    pourim: avec(n, israel, [jerusalem ? 'chouchan-pourim' : 'pourim']),
    vendredi: jourSemaine(n) === 5,
    // Psaume 27 en ashkénaze : du 1er Eloul à Hochaana Rabba
    ledavid: h.mois === 'eloul' || (h.mois === 'tichri' && h.jour <= 21),
  };
  c.holHamoed = c.holPessah || c.holSouccot;
  c.yaale = c.rochHodech || c.holHamoed;
  c.miracles = c.hanouka || c.pourim;
  // Titres des passages ajoutés. Roch ’Hodech Tévet tombe pendant ’Hanouka : chaque ajout garde son propre nom.
  c.noms = {
    yaale: fetes.find((f) => ['roch-hodech', 'hol-hamoed'].includes(f.type))?.nom,
    miracles: c.hanouka ? '’Hanouka' : 'Pourim',
  };
  return c;
}

function poserTahanoun(c, t) {
  c.tahanoun = t.dire !== 'non';
  c.tahanounSelon = t.dire === 'selon';
  c.raison = t.raison;
}

function contexteMinha(n, { israel = false, jerusalem = false }, { rite }) {
  const h = versHebreu(n);
  const c = duJour(n, israel, jerusalem);
  poserTahanoun(c, tahanounAMinha(n, israel, jerusalem));
  // Avinou Malkénou : dix jours de Téchouva dans les deux rites ; aussi les jeûnes en ashkénaze. Pas la veille de Kippour.
  c.veilleDeKippour = h.mois === 'tichri' && h.jour === 9;
  c.avinou = !c.veilleDeKippour && (rite === 'ashkenaze' ? (c.techouva || c.jeune) && c.tahanoun : c.techouva);
  c.psaume102 = c.jeune && !c.vendredi;
  c.psaume67 = !c.vendredi && !c.psaume102;
  return c;
}

function contexteChaharit(n, { israel = false, jerusalem = false }, { rite }) {
  const { mois, jour } = versHebreu(n);
  const semaine = jourSemaine(n);
  const ashkenaze = rite === 'ashkenaze';
  const c = duJour(n, israel, jerusalem);
  poserTahanoun(c, tahanounAChaharit(n, israel, jerusalem));
  const veilleDeKippour = mois === 'tichri' && jour === 9;
  const veilleDePessah = mois === 'nissan' && jour === 14;
  // En ashkénaze, on dit Avinou Malkénou la veille de Kippour seulement si Kippour tombe un Chabbat
  c.avinou = ashkenaze
    ? (c.techouva && (!veilleDeKippour || c.vendredi)) || (c.jeune && !c.neufAv)
    : c.techouva && !veilleDeKippour;
  c.lundiJeudi = semaine === 1 || semaine === 4;
  c.lectureTorah = c.lundiJeudi || c.yaale || c.miracles || c.jeune;
  c.hallel = c.yaale || c.hanouka;
  c.hallelEntier = c.hanouka || c.holSouccot;
  const pourims = avec(n, israel, ['pourim', 'chouchan-pourim', 'pourim-katan']) || (mois === 'adar1' && jour === 15);
  c.lamnatseah = ashkenaze
    ? !(c.yaale || c.hanouka || pourims || c.neufAv || veilleDePessah || veilleDeKippour)
    : c.tahanoun;
  c.sansLetoda = c.holPessah || veilleDePessah || veilleDeKippour;
  // Téfilines : pas à ’Hol Hamoed dans l'usage choisi ici, et à Minha seulement le 9 Av
  c.tefilines = !c.holHamoed && !c.neufAv;
  // Psaume du jour, et psaumes propres à certaines dates en sépharade
  for (let j = 0; j < 6; j++) c[`jour${j}`] = semaine === j;
  c.psaume83 = avec(n, israel, ['guedalia', '10-tevet']);
  c.psaume22 = avec(n, israel, ['esther']) || c.pourim;
  c.dixSeptTamouz = avec(n, israel, ['17-tamouz']);
  c.lendemainKippour = mois === 'tichri' && jour === 11;
  c.nahem = c.neufAv && jerusalem && !ashkenaze;
  return c;
}

function contexteArvit(n, { israel = false, jerusalem = false }, { rite }) {
  const soir = n + 1; // la date hébraïque a déjà changé
  const ashkenaze = rite === 'ashkenaze';
  const c = duJour(soir, israel, jerusalem);
  const chabbat = jourSemaine(n) === 6;
  c.motsae = estJourSaint(n, israel); // Chabbat ou une fête vient de se terminer
  c.noms.motsae = chabbat ? 'Sortie de Chabbat' : 'Sortie de la fête';
  // Vihi noam, à la sortie de Chabbat. En ashkénaze, on ne le dit pas si une fête tombe dans la semaine.
  let feteDansLaSemaine = false;
  for (let j = 1; j <= 6; j++) feteDansLaSemaine ||= fetesDuJour(n + j, israel).some((f) => f.type === 'yomtov');
  c.noam = chabbat && !c.neufAv && !(ashkenaze && feteDansLaSemaine);
  c.noamSelon = c.noam && feteDansLaSemaine;
  c.kadoch = c.noam || c.neufAv || c.pourim;
  c.jourDuOmer = omer(soir);
  c.omer = c.jourDuOmer > 0;
  if (c.omer) c[`omer${c.jourDuOmer}`] = true;
  c.nahem = c.neufAv && jerusalem && !ashkenaze;
  return c;
}

const CONTEXTES = { chaharit: contexteChaharit, minha: contexteMinha, arvit: contexteArvit };

/**
 * Toutes les conditions qu'un passage peut demander (champ « si » des fichiers de textes).
 * n : jour civil de la prière ; lecteur : { rite, minyan, jourReel }
 * jourReel : aujourd'hui. À Chabbat et aux fêtes, n est un jour de semaine, lu pour s'entraîner : il faut alors dire que les téfilines attendent.
 */
export const contexteOffice = (priere, n, lieu, lecteur) => ({
  ...CONTEXTES[priere](n, lieu, lecteur), priere, minyan: Boolean(lecteur.minyan), ashkenaze: lecteur.rite === 'ashkenaze',
  sansTefilines: Boolean(lecteur.jourReel) && estJourSaint(lecteur.jourReel, lieu.israel),
});

/** Bérakhot : n est la date hébraïque du moment ; choix : ce que l'utilisateur a coché (« vin », « zimoun »…) */
export function contexteBerakhot(n, { israel = false, jerusalem = false }, choix = {}) {
  const c = duJour(n, israel, jerusalem);
  poserTahanoun(c, tahanounAChaharit(n, israel, jerusalem));
  return { ...c, ...choix, dejaUn: Boolean(choix.mezonot || choix.vin), jourSaint: autreOffice('minha', n, israel) };
}

/** « jeune », « !techouva » ou « jeune+minyan » : le passage est-il à dire ? */
export function aDire(si, contexte) {
  if (!si) return true;
  return si.split('+').every((x) => (x.startsWith('!') ? !contexte[x.slice(1)] : Boolean(contexte[x])));
}

/* ---------- Relire un passage hors de son jour (favoris et recherche) ---------- */

const JOURS_SEMAINE = ['le dimanche', 'le lundi', 'le mardi', 'le mercredi', 'le jeudi', 'le vendredi'];
const MOMENTS = {
  hanouka: 'à ’Hanouka', pourim: 'à Pourim', miracles: 'à ’Hanouka et à Pourim',
  rochHodech: 'à Roch ’Hodech', yaale: 'à Roch ’Hodech et à ’Hol Hamoed', holHamoed: 'à ’Hol Hamoed',
  holPessah: 'à ’Hol Hamoed Pessa’h', holSouccot: 'à ’Hol Hamoed Souccot',
  hallel: 'à Roch ’Hodech, à ’Hanouka et à ’Hol Hamoed', hallelEntier: 'à ’Hanouka et à ’Hol Hamoed Souccot',
  techouva: 'entre Roch Hachana et Kippour', avinou: 'entre Roch Hachana et Kippour, et certains jours de jeûne',
  jeune: 'les jours de jeûne', psaume102: 'les jours de jeûne', psaume83: 'le jeûne de Guédalia et le 10 Tévet',
  psaume22: 'au jeûne d’Esther et à Pourim', dixSeptTamouz: 'le 17 Tamouz', neufAv: 'à Ticha Béav', nahem: 'à Ticha Béav',
  sansTefilines: 'à Chabbat et aux fêtes', lendemainKippour: 'le lendemain de Kippour', ledavid: 'du 1er Eloul à Hochaana Rabba',
  motsae: 'à la sortie de Chabbat ou d’une fête', noam: 'à la sortie de Chabbat', kadoch: 'à la sortie de Chabbat',
  noamSelon: 'les semaines où tombe une fête', omer: 'entre Pessa’h et Chavouot',
  hiver: 'en hiver', '!hiver': 'en été', pluie: 'pendant la saison des pluies', '!pluie': 'hors de la saison des pluies',
  tahanoun: 'les jours ordinaires', '!tahanoun': 'les jours sans Ta’hanoun', lundiJeudi: 'le lundi et le jeudi',
  lectureTorah: 'les jours où l’on lit la Torah', vendredi: 'le vendredi', minyan: 'avec un minyan', '!minyan': 'sans minyan',
  lamnatseah: 'les jours ordinaires', '!israel': 'hors d’Israël', psaume67: 'les jours ordinaires', zimoun: 'à trois ou plus',
};
const conditions = (...si) => si.filter(Boolean).flatMap((x) => x.split('+'));
const remplie = (x, c) => (x.startsWith('!') ? !c[x.slice(1)] : Boolean(c[x]));

/** « à ’Hanouka » : quand se dit un passage qui n'est pas du jour ? null s'il se dit aujourd'hui. */
export function quandSeDit(contexte, ...si) {
  const x = conditions(...si).find((k) => !remplie(k, contexte));
  if (!x) return null;
  if (/^omer\d/.test(x)) return `le ${x.slice(4) === '1' ? '1er' : `${x.slice(4)}e`} soir de l’Omer`;
  if (/^jour\d/.test(x)) return JOURS_SEMAINE[x.slice(4)];
  return MOMENTS[x] ?? 'certains jours';
}

/** Fait comme si ces conditions étaient remplies, pour montrer le passage à sa place */
export function forcer(contexte, ...si) {
  const c = { ...contexte, noms: { ...contexte.noms } };
  const fete = (nom) => { for (const k of ['rochHodech', 'holPessah', 'holSouccot']) c[k] = k === nom; c.yaale = true; c.holHamoed = nom !== 'rochHodech'; };
  for (const x of conditions(...si)) {
    if (remplie(x, c)) continue;
    const vrai = !x.startsWith('!');
    c[vrai ? x : x.slice(1)] = vrai;
    if (/^omer\d/.test(x)) { for (let i = 1; i <= 49; i++) c[`omer${i}`] = x === `omer${i}`; c.omer = true; }
    if (/^jour\d/.test(x)) for (let i = 0; i < 6; i++) c[`jour${i}`] = x === `jour${i}`;
    if (x === 'hanouka' || x === 'miracles') { c.hanouka = true; c.pourim = false; c.miracles = true; c.noms.miracles = '’Hanouka'; }
    if (x === 'pourim') { c.hanouka = false; c.miracles = true; c.noms.miracles = 'Pourim'; }
    if (x === 'rochHodech' || x === 'yaale') { fete('rochHodech'); c.noms.yaale = 'Roch ’Hodech'; }
    if (x === 'holPessah' || x === 'holHamoed') { fete('holPessah'); c.noms.yaale = '’Hol Hamoed Pessa’h'; }
    if (x === 'holSouccot') { fete('holSouccot'); c.noms.yaale = '’Hol Hamoed Souccot'; }
    if (x === 'pluie') c.hiver = true;
    if (x === '!hiver') c.pluie = false;
    if (x === 'motsae') c.noms.motsae = 'Sortie de Chabbat';
  }
  return c;
}

/** Ce qui change aujourd'hui, en phrases courtes */
export function particularites(c, { israel = false }) {
  const l = [];
  const matin = c.priere === 'chaharit';
  const soir = c.priere === 'arvit';
  if (c.motsae) l.push(`${c.noms.motsae} : on ajoute « Ata ’honantanou » dans l’Amida${c.noam ? ', puis Vihi noam et Véata kadoch' : ''}.`);
  if (c.noamSelon) l.push('Une fête tombe cette semaine : certaines communautés ne disent pas Vihi noam.');
  if (c.omer) l.push(`On compte l’Omer : ce soir, ${c.jourDuOmer === 1 ? 'c’est le 1er jour' : `le ${c.jourDuOmer}e jour`}.`);
  if (c.yaale) l.push(`On ajoute Yaalé véyavo pour ${c.noms.yaale}.`);
  if (c.miracles) l.push(`On ajoute Al hanissim pour ${c.noms.miracles}.`);
  if (matin && c.hallel) l.push(`On dit le Hallel, ${c.hallelEntier ? 'en entier' : 'en version courte'}.`);
  if (c.neufAv && c.priere === 'minha') l.push('Avant Minha, mets le tallit et les téfilines si tu ne les as pas mis ce matin.', 'On ajoute Na’hem dans la bénédiction sur Jérusalem.');
  // Des communautés sépharades (Beit El, à Jérusalem, et celles qui la suivent) les mettent le matin
  if (matin && c.neufAv) l.push(`Ticha Béav : ${c.ashkenaze ? '' : 'dans la plupart des communautés, '}le tallit et les téfilines se mettent à Minha, pas ce matin.`);
  if (matin && c.holHamoed) l.push('Pas de téfilines à ’Hol Hamoed, sauf dans certaines communautés ashkénazes.');
  // Anénou : aux deux offices en sépharade ; en ashkénaze, seul l'officiant le dit le matin
  if (c.jeune && (c.priere === 'minha' || (matin && !c.ashkenaze))) l.push('Si tu jeûnes, tu ajoutes Anénou dans « Écoute notre prière ».');
  if (c.techouva) l.push('Des phrases s’ajoutent jusqu’à Kippour, comme « Zokhrénou lé’hayim ».');
  if (soir && c.neufAv) l.push('Ticha Béav a commencé : on dit Véata kadoch après l’Amida.');
  if (soir && c.pourim) l.push('Après la Méguila, on dit Véata kadoch.');
  if (c.avinou) l.push('On dit Avinou Malkénou après l’Amida.');
  if (matin && c.lectureTorah && c.minyan) l.push('On lit la Torah ce matin.');
  if (c.pluie) l.push('On dit « Machiv haroua’h » et on demande la pluie.');
  else if (c.hiver) l.push(`On dit « Machiv haroua’h ». La demande de pluie commence ${israel ? 'le 7 ’Hechvan' : 'le 4 ou le 5 décembre au soir'}.`);
  else if (c.ashkenaze && !israel) l.push('À la place de « Machiv haroua’h », on dit « Morid hatal » ou rien, selon les communautés. On ne demande pas la pluie.');
  else l.push('On dit « Morid hatal », et on ne demande pas la pluie.');
  if (soir) return l;
  if (!c.tahanoun) l.push(`Pas de Ta’hanoun : ${cEst(c.raison)}.`);
  else if (c.tahanounSelon) l.push(`Ta’hanoun : l’usage change selon les communautés pendant ${c.raison}.`);
  else if (matin && c.lundiJeudi) l.push('Le Ta’hanoun est plus long le lundi et le jeudi.');
  return l;
}

function cEst(raison) {
  return /^les /.test(raison) ? `ce sont ${raison}` : `c’est ${raison}`;
}

/** Ce qui se dit ce jour-là et que l'appli ne contient pas encore : on le dit franchement */
export function manquesDuJour(c) {
  const l = [];
  const imprime = 'prends un siddour imprimé pour ce passage';
  if (c.veilleDeKippour) l.push(`Veille de Kippour : un Vidouï s’ajoute à la fin de l’Amida. Il n’est pas encore dans l’appli, ${imprime}.`);
  if (c.priere === 'chaharit') {
    if (c.yaale) l.push(`Moussaf, la prière qui suit Cha’harit à ${c.noms.yaale}, n’est pas encore dans l’appli : ${imprime}.${c.tefilines ? ' Enlève tes téfilines avant de la commencer.' : ''}`);
    if (c.jeune && !c.neufAv) l.push('Les Séli’hot du jeûne ne sont pas encore dans l’appli.');
  }
  if (c.neufAv && c.priere !== 'minha') l.push(`Les Kinot${c.priere === 'arvit' ? ' et la Méguilat Ekha' : ''} ne sont pas encore dans l’appli.`);
  if (c.pourim && c.priere !== 'minha') l.push('La Méguila d’Esther n’est pas encore dans l’appli.');
  return l;
}
