// Horaires du jour (zmanim) calculés à partir de la position du soleil.
// Formules publiques de la NOAA. Tout se passe dans le téléphone : ni Internet, ni envoi de la position.
//
// Opinions suivies par défaut (À FAIRE VALIDER PAR UN RABBIN). Ce sont celles des tableaux du Consistoire de Paris,
// auxquels ces calculs ont été comparés (louah 5786) : au plus une minute d'écart.
//   - aube : soleil à 16,1° sous l'horizon ; nuit et sortie de Chabbat : 8,5° ; fin des jeûnes : 7,083°
//   - heures solaires comptées du lever au coucher (Gaon de Vilna) ; limite du Chéma donnée aussi selon le Maguen Avraham
//   - téfilines : soleil à 11° sous l'horizon, moyenne des avis donnée par les Peniné Halakha ; Rabbénou Tam : 16,1°, comme les tableaux publiés en France
//   - Minha guedola : une demi-heure solaire après le milieu du jour, et jamais moins de 30 minutes
//   - bougies : 18 minutes avant le coucher du soleil, 40 à Jérusalem

const RAD = Math.PI / 180;
export const MINUTE = 60000;
export const HEURE = 60 * MINUTE;
export const JOUR = 24 * HEURE;

export const REGLES = { aube: 16.1, tefilines: 11, nuit: 8.5, finJeune: 7.083, bougies: 18, bougiesJerusalem: 40 };

/** Déclinaison du soleil (degrés) et équation du temps (minutes) à un instant donné */
function positionSoleil(ms) {
  const T = (ms / JOUR + 2440587.5 - 2451545) / 36525;
  const L = (((280.46646 + T * (36000.76983 + T * 0.0003032)) % 360) + 360) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const centre = Math.sin(M * RAD) * (1.914602 - T * (0.004817 + 0.000014 * T))
    + Math.sin(2 * M * RAD) * (0.019993 - 0.000101 * T)
    + Math.sin(3 * M * RAD) * 0.000289;
  const omega = (125.04 - 1934.136 * T) * RAD;
  const longitude = (L + centre - 0.00569 - 0.00478 * Math.sin(omega)) * RAD;
  const obliquite = (23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60
    + 0.00256 * Math.cos(omega)) * RAD;
  const y = Math.tan(obliquite / 2) ** 2;
  return {
    declinaison: Math.asin(Math.sin(obliquite) * Math.sin(longitude)),
    equation: (4 / RAD) * (y * Math.sin(2 * L * RAD) - 2 * e * Math.sin(M * RAD)
      + 4 * e * y * Math.sin(M * RAD) * Math.cos(2 * L * RAD)
      - 0.5 * y * y * Math.sin(4 * L * RAD) - 1.25 * e * e * Math.sin(2 * M * RAD)),
  };
}

/** Instant où le soleil passe « angle » degrés sous l'horizon, le matin ou le soir. null s'il n'y passe pas. */
function passage(lieu, { a, m, j }, angle, matin) {
  const midiMoyen = Date.UTC(a, m - 1, j, 12) - lieu.lon * 4 * MINUTE;
  const lat = lieu.lat * RAD;
  let t = midiMoyen + (matin ? -6 : 6) * HEURE;
  for (let i = 0; i < 6; i++) {
    const { declinaison, equation } = positionSoleil(t);
    const cos = (Math.cos((90 + angle) * RAD) - Math.sin(lat) * Math.sin(declinaison))
      / (Math.cos(lat) * Math.cos(declinaison));
    if (cos > 1 || cos < -1) return null;
    const heure = (Math.acos(cos) / RAD) * 4 * MINUTE;
    t = midiMoyen - equation * MINUTE + (matin ? -heure : heure);
  }
  return t;
}

// Un début est arrondi à la minute d'après, une limite à la minute d'avant : on ne prie jamais trop tôt ni trop tard.
const debut = (ms) => Math.ceil(ms / MINUTE) * MINUTE;
const limite = (ms) => Math.floor(ms / MINUTE) * MINUTE;

const memo = new Map();

/** Tous les horaires d'une date civile { a, m, j } pour un lieu { lat, lon, tz } */
export function zmanim(lieu, date) {
  const id = `${lieu.lat},${lieu.lon},${date.a}-${date.m}-${date.j}`;
  if (memo.has(id)) return memo.get(id);

  const lever = passage(lieu, date, 0.833333, true);
  const coucher = passage(lieu, date, 0.833333, false);
  const heureSolaire = (coucher - lever) / 12;
  const aube = passage(lieu, date, REGLES.aube, true);
  const nuit = passage(lieu, date, REGLES.nuit, false);
  const finJeune = passage(lieu, date, REGLES.finJeune, false);
  const soir = passage(lieu, date, REGLES.aube, false); // même angle que l'aube, pour les heures du Maguen Avraham
  const h = (n) => lever + n * heureSolaire;

  const r = {
    // Au nord (Lille, Bruxelles…), en juin, le soleil ne descend pas assez bas : on prend 72 minutes avant le lever
    aube: debut(aube ?? lever - 72 * MINUTE),
    aubeDeSecours: aube === null,
    tefilines: debut((aube === null ? null : passage(lieu, date, REGLES.tefilines, true)) ?? lever - 52 * MINUTE), // jamais avant l'aube
    lever: debut(lever),
    finChema: limite(h(3)),
    finChemaTot: aube === null || soir === null ? null : limite(aube + (soir - aube) / 4), // Maguen Avraham : 3 heures sur 12, de l'aube à la nuit noire
    finChaharit: limite(h(4)),
    finChaharitTot: aube === null || soir === null ? null : limite(aube + (soir - aube) / 3), // Maguen Avraham : 4 heures sur 12
    midi: limite(h(6)),
    minhaGuedola: debut(h(6) + Math.max(heureSolaire / 2, 30 * MINUTE)),
    minhaKetana: debut(h(9.5)),
    plag: debut(h(10.75)),
    coucher: limite(coucher),
    nuit: debut(nuit ?? coucher + 50 * MINUTE),
    rabbenouTam: soir === null && coucher + 67 * MINUTE < (nuit ?? 0) ? null : debut(soir ?? coucher + 72 * MINUTE), // un avis plus tardif que la nuit, jamais plus tôt
    debutJeune: limite(aube ?? lever - 72 * MINUTE), // un jeûne commence plutôt une minute trop tôt
    finJeune: debut((nuit === null ? null : finJeune) ?? coucher + 50 * MINUTE),
    bougies: limite(coucher - (lieu.jerusalem ? REGLES.bougiesJerusalem : REGLES.bougies) * MINUTE),
    heureSolaire,
  };
  if (memo.size > 400) memo.clear();
  memo.set(id, r);
  return r;
}

/* ---------- Heure locale de la ville choisie ---------- */

const formats = new Map();
function format(tz) {
  if (!formats.has(tz)) {
    formats.set(tz, new Intl.DateTimeFormat('en-GB', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    }));
  }
  return formats.get(tz);
}

/** Instant -> date et heure affichées par une horloge de la ville */
export function heureLocale(ms, tz) {
  const v = {};
  for (const p of format(tz).formatToParts(ms)) v[p.type] = Number(p.value);
  return { a: v.year, m: v.month, j: v.day, h: v.hour, min: v.minute, s: v.second };
}

/** Date et heure de la ville -> instant */
export function instant({ a, m, j, h = 0, min = 0 }, tz) {
  const vise = Date.UTC(a, m - 1, j, h, min);
  let t = vise;
  for (let i = 0; i < 3; i++) {
    const l = heureLocale(t, tz);
    t += vise - Date.UTC(l.a, l.m - 1, l.j, l.h, l.min);
  }
  return t;
}

/** « 17:43 » */
export function hhmm(ms, tz) {
  const { h, min } = heureLocale(ms, tz);
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

/** « 2 h 31 », « 45 min » */
export function duree(ms) {
  const minutes = Math.max(0, Math.round(ms / MINUTE));
  const h = Math.floor(minutes / 60);
  const min = minutes % 60;
  if (h === 0) return `${min} min`;
  return min === 0 ? `${h} h` : `${h} h ${String(min).padStart(2, '0')}`;
}
