// Les rappels : lesquels envoyer, à quelle heure et avec quels mots.
// Le même calcul sert dans l'appli (« prochain rappel ») et dans le service qui envoie les notifications (dossier serveur).
// Règle absolue : rien entre les bougies et la sortie de Chabbat ou d'une fête.

import { dateCivile, jourSemaine, cle, estJourSaint, estYomTov, fetesDuJour, omer, parachaDeLaSemaine } from './calendrier.js';
import { zmanim, hhmm, instant, MINUTE } from './zmanim.js';
import { jourCivil, fenetres, finDuJour, veilleDeJourSaint, ceQuiCommence, havdalaReportee, blocSaint, estPessah } from './journee.js';
import { tefilinesLe, annonceSansTefilines } from './mitsvot.js';
import { finDuHamets, heuresDuJeune, allumageHanouka, erouvTavchilin } from './fetes.js';
import { datesDuJour } from './anniversaires.js';
import { JOURS, majuscule } from './dates.js';

const z = (lieu, n) => zmanim(lieu, dateCivile(n));
const rang = (x) => (x === 1 ? '1er' : `${x}e`);
const phrases = (...l) => l.filter(Boolean).join(' ');
/** « l'érouv tavchilin, Minha et les téfilines » */
const enumerer = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0]);

/* ---------- Ce que l'on peut choisir ---------- */

export const SUJETS = ['chaharit', 'minha', 'arvit', 'tefilines', 'limite', 'chabbat', 'fetes', 'dates'];

/** Au début, ce qui va avec l'objectif. Chabbat, les fêtes et tes dates pour tout le monde. */
export function choixDeDepart(objectif) {
  const trois = objectif === 'trois';
  return {
    chaharit: trois, minha: objectif !== 'tefilines', arvit: trois, tefilines: trois || objectif === 'tefilines',
    chabbat: true, fetes: true, dates: true, matin: 450,
  };
}

/** Heures proposées pour le matin, en minutes après minuit. 0 : avant le lever du soleil, comme les autres prières. */
export const MATINS = [0, 360, 390, 420, 450, 480, 510, 540];

/** Courts, variés, jamais culpabilisants. Un par jour, à tour de rôle. */
export const MOTS = {
  chaharit: [
    'Quelques minutes pour toi et Hachem, avant tout le reste.',
    'Une belle façon de commencer la journée.',
    'Un nouveau jour commence : dis merci.',
    'Ce moment-là est à toi.',
    'Prends une grande respiration, et vas-y.',
  ],
  minha: [
    'Cinq minutes pour toi et Hachem.',
    'Une pause au milieu de la journée, ça fait du bien.',
    'C’est la plus courte des trois.',
    'Entre deux choses à faire, un moment qui compte.',
    'Trouve un coin calme, et c’est parti.',
  ],
  arvit: [
    'La journée se termine. Garde-toi un moment au calme.',
    'Pose la journée, et souffle un peu.',
    'Une belle façon de finir la journée.',
    'Quelques minutes pour toi et Hachem.',
  ],
};
const mot = (priere, n) => MOTS[priere][n % MOTS[priere].length];

/* ---------- Une journée ---------- */

const AVANT_LA_FIN = 30; // minutes : « Il te reste 30 minutes »
const DEMI_HEURE = AVANT_LA_FIN * MINUTE;

/**
 * Les rappels d'une journée n, sans ordre : [{ id, ms, jusqua, titre, corps, ouvrir }]
 * reglages : { lieu, rite, delai (minutes), matin (voir MATINS), veut: { un booléen par sujet }, dates: [sans les noms] }
 * faites : ce qui est déjà noté, « 2027-01-03:minha ». Ses rappels ne partent plus.
 * jusqua : après cette heure, la phrase ne serait plus vraie. Un téléphone éteint ne reçoit donc rien de faux en se rallumant.
 */
function rappelsDuJour(n, reglages, faites) {
  const { lieu, rite } = reglages;
  const { israel, tz } = lieu;
  const l = [];
  const c = {
    ...reglages, n,
    jour: z(lieu, n),
    saint: estJourSaint(n, israel),
    veille: veilleDeJourSaint(n, israel), // Chabbat ou une fête commence ce soir
    soirLibre: !estJourSaint(n + 1, israel), // ce soir, le téléphone est permis
    tefilines: tefilinesLe(n, lieu, rite),
    minuit: instant(dateCivile(n + 1), tz),
    h: (ms) => hhmm(ms, tz),
    a: (heures, min = 0) => instant({ ...dateCivile(n), h: heures, min }, tz),
    est: (d, id) => fetesDuJour(d, israel).some((x) => x.id === id),
    fait: (quoi) => faites.includes(`${cle(n)}:${quoi}`),
    met: (id, ms, jusqua, titre, corps, ouvrir) => {
      if (Number.isFinite(ms) && Number.isFinite(jusqua)) l.push({ id: `${id}:${cle(n)}`, ms: Math.round(ms / MINUTE) * MINUTE, jusqua, titre, corps, ouvrir });
    },
  };
  const jourOmer = c.soirLibre ? omer(n + 1) : 0;
  c.omer = jourOmer ? `Ce soir, compte le ${rang(jourOmer)} jour de l’Omer.` : '';
  c.lumieres = fetesDuJour(n + 1, israel).find((x) => x.type === 'hanouka')?.rang ?? 0;
  c.nbLumieres = `${c.lumieres} lumière${c.lumieres > 1 ? 's' : ''}`;
  c.pourimCeSoir = c.soirLibre && c.est(n + 1, lieu.jerusalem ? 'chouchan-pourim' : 'pourim');

  const omerDit = [desPrieres(c), deChabbat(c)].some(Boolean);
  desFetes(c, jourOmer, omerDit);
  desDates(c);
  return l;
}

/** Nom de la fête qui arrive : [nom, verbe]. Les deux derniers jours de Pessa'h ont leur propre annonce. */
function nommerFete(bloc, israel) {
  if (bloc.ids[0] !== 'pessah' || !estPessah(bloc.premier - 1, israel)) return [bloc.nom, 'commence'];
  return israel ? ['le dernier jour de Pessa’h', 'commence'] : ['les derniers jours de Pessa’h', 'commencent'];
}

/** Les trois prières et les téfilines. Renvoie vrai si le compte de l'Omer est déjà dit ce soir. */
function desPrieres(c) {
  const { lieu, n, veut, delai, matin, tefilines, saint, veille, soirLibre, est, fait, met, h, a } = c;
  const { chaharit, minha, arvit } = fenetres(lieu, n);
  const neufAv = est(n, '9-av');
  const avant = veille ? `, avant ${ceQuiCommence(n)}` : '';
  let omerDit = false;

  if (!saint && !fait('chaharit')) {
    const { debut, limite, clair } = chaharit;
    if (veut.chaharit) {
      let suite = '';
      if (veut.tefilines && !fait('tefilines')) {
        suite = { oui: 'Pense à tes téfilines.', non: 'Pas de téfilines à ’Hol Hamoed.', selon: 'À ’Hol Hamoed, les téfilines dépendent de ta communauté.' }[tefilines];
        if (neufAv) suite = 'Aujourd’hui, le tallit et les téfilines se mettent souvent à Minha.';
      }
      // Le matin, chacun part à son heure : on prévient à l'heure choisie, jamais avant qu'il fasse assez clair, ni trop près de la limite
      let ms = matin ? Math.min(Math.max(clair, a(0, matin)), limite - 60 * MINUTE) : debut - delai * MINUTE;
      if (matin && ms < debut && debut - ms < 10 * MINUTE) ms = debut; // à quelques minutes près, autant attendre le lever du soleil
      if (!matin) met('chaharit', ms, debut, `Cha’harit dans ${delai} minutes`, phrases(`Dès ${h(debut)}, au lever du soleil.`, suite), 'chaharit');
      else if (ms < debut) met('chaharit', ms, debut, 'Bientôt Cha’harit', phrases(`Le soleil se lève à ${h(debut)}. Si tu pars tôt, tu peux déjà prier.`, suite), 'chaharit');
      else met('chaharit', ms, limite - DEMI_HEURE, 'C’est l’heure de Cha’harit', phrases(!neufAv && mot('chaharit', n), `Jusqu’à ${h(limite)}.`, suite), 'chaharit');
      if (veut.limite && limite - DEMI_HEURE >= ms + 60 * MINUTE) {
        met('chaharit-limite', limite - DEMI_HEURE, limite - DEMI_HEURE + 10 * MINUTE, `Il te reste ${AVANT_LA_FIN} minutes pour Cha’harit`, phrases(`Jusqu’à ${h(limite)}.`, !neufAv && 'Pressé ? La version courte est faite pour ça.'), 'chaharit');
      }
    } else if (veut.tefilines && tefilines === 'oui' && !fait('tefilines')) {
      const fin = finDuJour(lieu, n);
      const ms = neufAv ? minha.debut : Math.max(clair, a(0, matin || 450));
      met('tefilines', ms, fin - 60 * MINUTE, 'Tes téfilines t’attendent', neufAv ? `Ticha Béav : elles se mettent souvent à Minha, jusqu’à ${h(fin)}.` : `Ce matin, ou jusqu’à ${h(fin)}${avant}.`, 'tefilines');
      if (veut.limite && !(veille && veut.chabbat)) met('tefilines-limite', fin - 60 * MINUTE, fin - 45 * MINUTE, 'Tes téfilines : encore une heure', `Jusqu’à ${h(fin)}${avant}. Même quelques minutes, avec le Chéma.`, 'tefilines');
    }
  }

  if (!saint && veut.minha && !fait('minha')) {
    const { debut, limite } = minha;
    const fin = `Jusqu’à ${h(limite)}${avant}.`;
    const kippour = est(n + 1, 'kippour');
    let corps = phrases(mot('minha', n), fin);
    if (kippour) corps = 'Aujourd’hui, elle se dit tôt, avant le dernier repas.';
    if (neufAv) corps = phrases(fin, veut.tefilines && 'Avec le tallit et les téfilines, si tu ne les as pas mis ce matin.');
    met('minha', debut - delai * MINUTE, debut, `Minha dans ${delai} minutes`, corps, 'minha');
    if (veut.limite && !kippour) met('minha-limite', limite - DEMI_HEURE, limite - DEMI_HEURE + 10 * MINUTE, `Il te reste ${AVANT_LA_FIN} minutes pour Minha`, `${fin} Même l’Amida seule, ça compte.`, 'minha');
  }

  if (soirLibre && veut.arvit && !fait('arvit')) {
    const { debut, limite } = arvit;
    const deuil = est(n + 1, '9-av');
    if (!saint) {
      const yaale = fetesDuJour(n + 1, lieu.israel).some((x) => x.type === 'roch-hodech') ? 'Ce soir, c’est Roch ’Hodech : on ajoute Yaalé véyavo.' : '';
      met('arvit', debut - delai * MINUTE, debut, `Arvit dans ${delai} minutes`, deuil ? 'Ticha Béav a commencé : Arvit, puis les Lamentations.' : phrases(mot('arvit', n), yaale, yaale ? c.omer.replace('Ce soir, compte', 'Compte aussi') : c.omer), 'arvit');
      omerDit = Boolean(c.omer);
    }
    // Le second, avant d'aller dormir et jamais en pleine nuit
    const ms = Math.min(Math.max(a(22, 30), debut + 45 * MINUTE), limite - DEMI_HEURE);
    if (veut.limite && ms >= debut + DEMI_HEURE && ms <= a(23, 30)) {
      met('arvit-limite', ms, c.minuit, 'Arvit avant de dormir ?', phrases(`Le mieux, c’est avant ${h(limite)}.`, c.omer), 'arvit');
      omerDit = Boolean(c.omer);
    }
  }
  return omerDit;
}

/** Les bougies et la havdala. Renvoie vrai si le compte de l'Omer est déjà dit ce soir. */
function deChabbat(c) {
  const { lieu, n, jour, veut, tefilines, saint, veille, soirLibre, est, fait, met, h } = c;
  const { israel } = lieu;
  if (!veut.chabbat) return false;

  if (veille) {
    const bloc = blocSaint(jour.bougies, lieu);
    const fete = estYomTov(n + 1, israel);
    const paracha = parachaDeLaSemaine(n + 1, israel);
    const jeune = fetesDuJour(n, israel).some((x) => x.type === 'jeune');
    const [nom, verbe] = fete ? nommerFete(bloc, israel) : [`Chabbat${paracha.fete ? '' : ` ${paracha.texte}`}`, 'commence'];
    const aFaire = [
      erouvTavchilin({ debut: bloc.premier, fin: bloc.dernier }, israel) === n && 'l’érouv tavchilin',
      !fait('minha') && 'Minha',
      tefilines === 'oui' && veut.tefilines && !fait('tefilines') && 'les téfilines',
    ].filter(Boolean);
    const corps = est(n + 1, 'kippour')
      ? 'Yom Kippour commence ce soir, et le jeûne aussi.'
      : phrases(
        `${majuscule(nom)} ${verbe} ce soir.`,
        c.lumieres && `D’abord la ’hanoukia : ${c.nbLumieres}, de ${allumageHanouka(n, lieu)}.`,
        aFaire.length && `À faire avant : ${enumerer(aFaire)}.`,
        jeune && `Le jeûne finit à ${h(jour.finJeune)}, au kiddouch.`,
      );
    met('bougies', jour.bougies - 60 * MINUTE, jour.bougies, `Bougies à ${h(jour.bougies)}`, `${corps} ${bloc.souhait} !`, 'bougies');
  }

  if (!saint || !soirLibre) return false;
  const ms = jour.nuit + 15 * MINUTE; // pas à la minute même : on laisse sortir Chabbat
  const finir = (titre, corps) => met('havdala', ms, Math.min(ms + 180 * MINUTE, Math.max(c.minuit, ms + DEMI_HEURE)), titre, corps, 'havdala');
  const suite = phrases(c.lumieres && `Ce soir, ${c.nbLumieres} de ’Hanouka.`, c.pourimCeSoir && 'Pourim commence : la Méguila se lit ce soir.', c.omer);
  if (havdalaReportee(n, israel)) finir('Ticha Béav commence', 'Ce soir, seulement la bénédiction de la flamme. La havdala attend demain soir, après le jeûne.');
  else if (est(n, 'kippour')) finir('Kippour est fini', 'Arvit, la havdala, puis bon appétit.');
  else if (jourSemaine(n) === 6) finir('Chabbat est sorti', phrases('Le texte de la havdala est prêt. Bonne semaine !', suite));
  else finir('La fête est finie', phrases('Le texte de la havdala est prêt : un verre de vin suffit.', suite));
  return Boolean(c.omer);
}

/** Fêtes et jeûnes la veille, fin des jeûnes, ’Hanouka, Pourim, ’hamets et Omer */
function desFetes(c, jourOmer, omerDit) {
  const { lieu, rite, n, jour, veut, saint, veille, soirLibre, est, met, h, a, minuit } = c;
  const { israel } = lieu;
  if (!veut.fetes) return;
  const tropTard = a(23, 30);
  const le = (heure) => (saint ? Math.max(a(heure), jour.nuit + 45 * MINUTE) : a(heure)); // à la sortie de Chabbat, après la havdala
  const avecMinuscule = (nom) => nom.replace(/^Jeûne/, 'jeûne');

  // Une fête commence demain soir
  if (soirLibre && estJourSaint(n + 2, israel)) {
    const bloc = blocSaint(z(lieu, n + 1).bougies, lieu);
    if (bloc.fete && le(18) <= tropTard) {
      met('fete', le(18), minuit, `Demain soir : ${estYomTov(n + 2, israel) ? '' : 'Chabbat, puis '}${nommerFete(bloc, israel)[0]}`,
        phrases(`Bougies à ${h(bloc.entree)}.`, erouvTavchilin({ debut: bloc.premier, fin: bloc.dernier }, israel) === n + 1 && 'Demain, pense à l’érouv tavchilin.', annonceSansTefilines(bloc, lieu, rite)), `fete:${bloc.jours.find((d) => estYomTov(d, israel))}`);
    }
  }

  // Les jeûnes, la veille. Si Chabbat finit trop tard pour prévenir, c'est dit le vendredi.
  for (const d of [n + 1, n + 2]) {
    const jeune = fetesDuJour(d, israel).find((x) => x.type === 'jeune');
    if (!jeune) continue;
    const { debut, fin } = heuresDuJeune(jeune, d, lieu);
    const apresChabbat = estJourSaint(d - 1, israel);
    if (jeune.desLaVeille) {
      if (d === n + 1 && !saint) met('jeune', a(14), debut, 'Ticha Béav commence ce soir', `Le jeûne va de ${h(debut)}, ce soir, à ${h(fin)}, demain.`, `fete:${d}`);
      if (d === n + 2 && apresChabbat) met('jeune', a(12), jour.bougies, 'Ticha Béav commence demain soir', `Le jeûne commence à ${h(debut)}, avant la sortie de Chabbat. Pense à manger et à boire avant.`, `fete:${d}`);
      continue;
    }
    const de = `De ${h(debut)} à ${h(fin)}.`;
    const sortie = z(lieu, d - 1).nuit + 45 * MINUTE;
    if (d === n + 1 && le(20) <= tropTard) met('jeune', le(20), minuit, `Demain, ${avecMinuscule(jeune.nom)}`, `${de} Mange et bois bien ce soir.`, `fete:${d}`);
    if (d === n + 2 && apresChabbat && sortie > instant({ ...dateCivile(d - 1), h: 23, min: 30 }, lieu.tz)) met('jeune', a(12), jour.bougies, `Dimanche, ${avecMinuscule(jeune.nom)}`, `${de} Chabbat sort tard : pense à manger et à boire avant.`, `fete:${d}`);
  }
  const jeuneIci = fetesDuJour(n, israel).some((x) => x.type === 'jeune');
  if (jeuneIci) {
    const attendue = havdalaReportee(n - 1, israel);
    let corps = 'Bon appétit.';
    if (attendue) corps = 'La havdala d’abord, sur un verre de vin. Puis bon appétit.';
    if (c.pourimCeSoir) corps = 'Et Pourim commence : la Méguila d’abord, puis bon appétit.';
    met('fin-jeune', jour.finJeune, jour.finJeune + 120 * MINUTE, 'Le jeûne est fini', corps, attendue ? 'havdala' : 'accueil');
  }

  // ’Hanouka. Le vendredi et à la sortie de Chabbat, c'est déjà dit avec les bougies et la havdala.
  if (c.lumieres && soirLibre && !(saint && veut.chabbat)) met('hanouka', jour.nuit + (saint ? 15 : 0) * MINUTE, minuit, `’Hanouka : ${c.nbLumieres} ce soir`, 'Allume, puis prends le temps de les regarder.', 'hanouka');
  if (c.lumieres && veille && !veut.chabbat) met('hanouka', jour.plag, jour.bougies, `’Hanouka : ${c.nbLumieres} avant Chabbat`, `De ${allumageHanouka(n, lieu)}.`, 'hanouka');

  // Pourim
  if (c.pourimCeSoir && !jeuneIci && !(saint && veut.chabbat)) met('pourim-soir', saint ? jour.nuit + 15 * MINUTE : Math.min(a(18), jour.nuit), minuit, 'Pourim commence ce soir', `La Méguila se lit dès ${h(jour.nuit)}.`, `fete:${n + 1}`);
  if (est(n, lieu.jerusalem ? 'chouchan-pourim' : 'pourim') && !saint) {
    const fin = finDuJour(lieu, n);
    met('pourim', a(10), fin - 60 * MINUTE, 'Pourim Saméa’h !', `La Méguila, les cadeaux et le repas : jusqu’à ${h(fin)}${veille ? `, avant ${ceQuiCommence(n)}` : ''}.`, `fete:${n}`);
  }

  // Le ’hamets : la recherche, puis la dernière bouchée
  if (est(n + 2, 'pessah') && !est(n + 1, 'pessah') && !saint && soirLibre) met('hamets-soir', jour.nuit, minuit, 'Ce soir, la recherche du ’hamets', `À la bougie, dès ${h(jour.nuit)}.`, `fete:${n + 2}`);
  if (est(n + 1, 'pessah') && !est(n, 'pessah') && !saint) {
    const { manger, bruler } = finDuHamets(n, lieu);
    met('hamets', manger - 60 * MINUTE, manger, `’Hamets : dernière bouchée avant ${h(manger)}`, `Et ce qui reste est brûlé avant ${h(bruler)}.`, `fete:${n + 1}`);
  }

  // L'Omer, s'il n'est pas déjà dit avec Arvit ou la havdala
  if (c.omer && !omerDit) met('omer', jour.nuit + 15 * MINUTE, minuit, `Omer : ${rang(jourOmer)} jour`, 'Compte-le ce soir, avant de dormir.', 'omer');
}

/** Anniversaires hébraïques et azkarot. Le service ne connaît que les dates : aucun nom ne quitte le téléphone. */
function desDates(c) {
  const { lieu, rite, dates, n, jour, veut, saint, veille, soirLibre, met, h, a, minuit } = c;
  if (!veut.dates || !dates?.length) return;
  const yahrzeit = rite === 'ashkenaze' ? 'un yahrzeit' : 'une azkara';
  const nommer = (type) => (type === 'yahrzeit' ? yahrzeit : 'un anniversaire');
  const types = (d) => [...new Set(datesDuJour(dates, d, rite).map((x) => x.type))];

  // Elle commence ce soir
  for (const type of soirLibre || veille ? types(n + 1) : []) {
    const ms = saint ? jour.nuit + 30 * MINUTE : a(12);
    let corps = 'Touche ici pour voir de qui.';
    if (type === 'yahrzeit') corps = phrases(saint ? 'Tu peux allumer la bougie maintenant.' : `La bougie s’allume avant ${veille ? `celles de ${ceQuiCommence(n)}, à ` : ''}${h(finDuJour(lieu, n))}.`, 'Touche ici pour voir de qui.');
    met(`date-${type}`, ms, minuit, `Ce soir, ${nommer(type)}`, corps, 'dates');
  }
  // Elle commence pendant Chabbat ou la fête qui arrive : on prévient avant les bougies
  if (!veille) return;
  const { dernier } = blocSaint(jour.bougies, lieu);
  for (let d = n + 2; d <= dernier; d++) {
    for (const type of types(d)) met(`date-${type}-${d}`, a(12), jour.bougies, `${majuscule(nommer(type))} ${JOURS[jourSemaine(d - 1)]} soir`, type === 'yahrzeit' ? 'Prépare la bougie avant ce soir. Touche ici pour voir de qui.' : 'Touche ici pour voir de qui.', 'dates');
  }
}

/* ---------- Les prochains ---------- */

/** Retire ce qui tomberait pendant Chabbat ou une fête, et arrête chaque rappel aux bougies */
function horsDeChabbat(l, lieu) {
  return l.flatMap((r) => {
    const bloc = blocSaint(r.ms, lieu);
    if (bloc.enCours) return [];
    const jusqua = Math.min(r.jusqua, bloc.entree);
    return jusqua - r.ms >= 5 * MINUTE ? [{ ...r, jusqua }] : [];
  });
}

/** Les prochains rappels après « depuis », dans l'ordre. jours : jusqu'où regarder. */
export function prochainsRappels(reglages, depuis, { faites = [], nombre = 1, jours = 12 } = {}) {
  const premier = jourCivil(depuis, reglages.lieu);
  const trouves = [];
  for (let n = premier; n <= premier + jours && trouves.length < nombre; n++) {
    const duJour = horsDeChabbat(rappelsDuJour(n, reglages, faites), reglages.lieu).filter((r) => r.ms > depuis);
    trouves.push(...duJour.sort((x, y) => x.ms - y.ms));
  }
  return trouves.slice(0, nombre);
}
