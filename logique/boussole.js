// Vers où se tourner pour l'Amida : la direction de Jérusalem depuis une ville, et la boussole du téléphone.

import { declinaison } from './nord.js';

const RAD = Math.PI / 180;
const TEMPLE = { lat: 31.778, lon: 35.2354 }; // le mont du Temple

const tour = (x) => ((x % 360) + 360) % 360;
/** Angle pour passer d'une direction à une autre, de -180 à 180 : positif vers la droite */
export const ecart = (de, vers) => tour(vers - de + 180) - 180;

/* ---------- Direction de Jérusalem ---------- */

/** Le chemin le plus court, en suivant le globe */
function surLeGlobe({ lat, lon }) {
  const [a, b, d] = [lat * RAD, TEMPLE.lat * RAD, (TEMPLE.lon - lon) * RAD];
  return tour(Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d)) / RAD);
}

/** La ligne droite sur une carte à plat, comme celle de Google Maps */
function surLaCarte({ lat, lon }) {
  const haut = (x) => Math.log(Math.tan(Math.PI / 4 + (x * RAD) / 2));
  return tour(Math.atan2(ecart(lon, TEMPLE.lon) * RAD, haut(TEMPLE.lat) - haut(lat)) / RAD);
}

const NOMS = ['le nord', 'le nord-est', 'l’est', 'le sud-est', 'le sud', 'le sud-ouest', 'l’ouest', 'le nord-ouest'];

/** 121 → « vers le sud-est », comme l'app Boussole d'un téléphone ; 112, à la limite de deux noms → « entre l’est et le sud-est » */
export function enMots(cap) {
  const k = Math.round(tour(cap) / 45) % 8;
  const reste = ecart(k * 45, cap);
  if (Math.abs(reste) <= 19) return `vers ${NOMS[k]}`;
  const cotes = [k, (k + Math.sign(reste) + 8) % 8].sort((a, b) => (a % 2) - (b % 2)); // le point cardinal d'abord
  return `entre ${NOMS[cotes[0]]} et ${NOMS[cotes[1]]}`;
}

const LOIN = 18; // au-delà, les deux façons de viser ne montrent plus le même côté (15° au plus en France)

/**
 * Où est Jérusalem, vue de cette ville ? Il y a deux façons de la viser, et la direction générale suffit (Aroukh Hachoul'han 94).
 * - Europe, Afrique du Nord, Israël : la ligne droite sur la carte. C'est ainsi que le Levouch (94) trouve le sud-est,
 *   et la plupart des décisionnaires l'ont suivi. Le chemin le plus court passe à une dizaine de degrés de là.
 * - Très loin, comme en Amérique : le chemin le plus court ; on cite aussi la carte, car beaucoup de communautés
 *   la suivent (Bemaré habazak, réponse 190).
 * cap : degrés depuis le vrai nord ; nord : écart du nord magnétique ; boussole : le cap lu sur une boussole ordinaire ;
 * carte : la direction sur la carte, seulement quand on ne l'a pas suivie.
 * null à Jérusalem même : là, on se tourne vers le mont du Temple, et tout dépend du quartier.
 */
export function versJerusalem(lieu, ms) {
  if (lieu.jerusalem) return null;
  const globe = surLeGlobe(lieu);
  const carte = surLaCarte(lieu);
  const loin = Math.abs(ecart(globe, carte)) > LOIN;
  const cap = loin ? globe : carte;
  const nord = declinaison(lieu, ms);
  return {
    cap,
    nord,
    mots: enMots(cap),
    boussole: Math.round(tour(cap - nord)) % 360,
    carte: loin ? enMots(carte) : null,
  };
}

/* ---------- Boussole du téléphone ---------- */

// L'iPhone demande l'accord de l'utilisateur à chaque ouverture de l'appli, et seulement après un appui.
// Android donne d'habitude la boussole sans rien demander ; Chrome pourra bientôt poser la question lui aussi.
const D = window.DeviceOrientationEvent;
const demande = typeof D?.requestPermission === 'function';
let accord = !D ? 'absente' : (demande ? 'a-demander' : 'donne'); // 'a-demander' | 'question' | 'donne' | 'refuse' | 'absente'
const REPONSE = 'kavana-boussole'; // prévient les écrans ouverts

const retenir = (etat) => { accord = etat; window.dispatchEvent(new Event(REPONSE)); };

if (demande && navigator.permissions) {
  Promise.all(['accelerometer', 'gyroscope', 'magnetometer'].map((name) => navigator.permissions.query({ name })))
    .then((l) => { if (accord === 'a-demander' && l.every((x) => x.state === 'granted')) retenir('donne'); }, () => {}); // l'iPhone ne connaît pas ces noms
}

export const accordBoussole = () => accord;

/** À appeler pendant un appui : le téléphone peut alors poser la question */
export async function demanderBoussole() {
  if (accord !== 'a-demander' && accord !== 'refuse') return;
  retenir('question');
  const reponse = await D.requestPermission(true).catch(() => 'denied');
  retenir({ granted: 'donne', denied: 'refuse' }[reponse] ?? 'a-demander'); // question fermée sans répondre : on pourra la reposer
}

/** Appelle suite() à chaque réponse. Renvoie de quoi s'arrêter. */
export function quandAccord(suite) {
  window.addEventListener(REPONSE, suite);
  return () => window.removeEventListener(REPONSE, suite);
}

/** Vers où pointe le haut de l'écran, en degrés depuis le nord magnétique ; null si ce signal ne le dit pas */
export function capDuTelephone(e, rotation = 0) {
  if (typeof e.webkitCompassHeading === 'number') return e.webkitCompassHeading >= 0 && !(e.webkitCompassAccuracy < 0) ? tour(e.webkitCompassHeading + rotation) : null;
  if (!(e.absolute || e.type === 'deviceorientationabsolute') || typeof e.alpha !== 'number' || typeof e.beta !== 'number') return null;
  const [a, b, g] = [e.alpha * RAD, e.beta * RAD, (e.gamma ?? 0) * RAD];
  // À plat, on suit le haut du téléphone ; tenu presque droit, on suit ce que regarde son dos
  const droit = Math.min(1, Math.max(0, (Math.abs(e.beta) - 45) / 30));
  const est = -(1 - droit) * Math.cos(b) * Math.sin(a) - droit * (Math.cos(a) * Math.sin(g) + Math.cos(g) * Math.sin(a) * Math.sin(b));
  const nord = (1 - droit) * Math.cos(a) * Math.cos(b) - droit * (Math.sin(a) * Math.sin(g) - Math.cos(a) * Math.cos(g) * Math.sin(b));
  if (Math.hypot(est, nord) < 0.15) return null;
  return tour(Math.atan2(est, nord) / RAD + rotation);
}

const SIGNAUX = ['deviceorientationabsolute', 'deviceorientation'];

/** Suit la boussole : surCap({ cap, floue }) à chaque mouvement. Renvoie de quoi s'arrêter. */
export function suivreBoussole(surCap) {
  const entendre = (e) => {
    const cap = capDuTelephone(e, window.screen?.orientation?.angle ?? window.orientation ?? 0);
    if (cap !== null) surCap({ cap, floue: e.webkitCompassAccuracy > 30 });
  };
  SIGNAUX.forEach((s) => window.addEventListener(s, entendre));
  return () => SIGNAUX.forEach((s) => window.removeEventListener(s, entendre));
}
