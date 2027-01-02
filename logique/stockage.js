// Sauvegarde dans le téléphone uniquement (localStorage). Rien n'est envoyé ailleurs, sauf ce qu'il faut pour les rappels si on les active (voir notifications.js).
// Les clés ne doivent pas changer d'une livraison à l'autre, sinon les données déjà notées seraient perdues.

const CLE_PROFIL = 'kavana.profil';
const CLE_SUIVI = 'kavana.suivi';
const CLE_SIDDOUR = 'kavana.siddour';
const CLE_LECTURE = 'kavana.lecture';
const CLE_FAVORIS = 'kavana.favoris';
const CLE_MITSVOT = 'kavana.mitsvot';
const CLE_LISTE = 'kavana.liste-mitsvot';
const CLE_DATES = 'kavana.dates';
const CLE_VUS = 'kavana.vus';
const CLE_ETUDE = 'kavana.etude';
const CLE_FILTRES = 'kavana.filtres';

function lire(cle, defaut) {
  try {
    const valeur = JSON.parse(localStorage.getItem(cle));
    // Une donnée abîmée ne doit jamais empêcher l'appli de s'ouvrir
    return valeur && typeof valeur === 'object' ? valeur : defaut;
  } catch {
    return defaut;
  }
}

function ecrire(cle, valeur) {
  try {
    if (valeur === null) localStorage.removeItem(cle);
    else localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // Navigation privée ou stockage plein : l'appli marche quand même, sans mémoire
  }
}

const parmi = (valeur, choix, defaut) => (choix.includes(valeur) ? valeur : defaut);

/** Profil : prénom, ville, rite, niveau, objectif, rappels. null tant que l'onboarding n'est pas fini. */
export function lireProfil() {
  const p = lire(CLE_PROFIL, null);
  if (!p?.ville?.tz) return null; // sans ville, pas d'horaires : on repose les questions
  return {
    ...p,
    prenom: typeof p.prenom === 'string' ? p.prenom : '',
    rite: parmi(p.rite, ['sepharade', 'ashkenaze', 'inconnu'], 'inconnu'),
    niveau: parmi(p.niveau, ['debut', 'parfois', 'toujours'], 'parfois'),
    objectif: parmi(p.objectif, ['une', 'minha', 'tefilines', 'trois'], 'une'),
    delai: Number(p.delai) || 15,
  };
}
export const ecrireProfil = (profil) => ecrire(CLE_PROFIL, profil);

/**
 * Suivi : { "2026-12-27": { chaharit: 1735..., minha: ..., partielles: ['minha'] } }
 * Chaque prière garde l'heure à laquelle elle a été cochée ; « partielles » liste celles dites en partie.
 */
export const lireSuivi = () => lire(CLE_SUIVI, {});
export const ecrireSuivi = (suivi) => ecrire(CLE_SUIVI, suivi);

/** Affichage du Siddour : langues, taille du texte, minyan… null tant que rien n'a été changé */
export const lireSiddour = () => lire(CLE_SIDDOUR, null);
export const ecrireSiddour = (reglages) => ecrire(CLE_SIDDOUR, reglages);

/** Place gardée dans chaque prière du jour */
export const lireLecture = () => lire(CLE_LECTURE, {});
export const ecrireLecture = (lecture) => ecrire(CLE_LECTURE, lecture);

/** Favoris : ["arvit/chema", "berakhot/havdala"], du plus ancien au plus récent */
export const lireFavoris = () => { const f = lire(CLE_FAVORIS, []); return Array.isArray(f) ? f : []; };
export const ecrireFavoris = (favoris) => ecrire(CLE_FAVORIS, favoris);

/** Mitsvot notées, jour par jour : { "2026-12-27": { tefilines: 1735..., etude: 1 } }. 1 : notée après coup, sans heure. */
export const lireMitsvot = () => lire(CLE_MITSVOT, {});
export const ecrireMitsvot = (histoire) => ecrire(CLE_MITSVOT, histoire);

/** Liste choisie : { suivies: ['tefilines', 'perso-1'], perso: [{ id, nom }], depuis: { tefilines: jour } }. null tant que rien n'est choisi. */
export function lireListe() {
  const l = lire(CLE_LISTE, null);
  if (!Array.isArray(l?.suivies)) return null;
  return { suivies: l.suivies.filter((x) => typeof x === 'string'), perso: Array.isArray(l.perso) ? l.perso.filter((p) => p?.id && p?.nom) : [], depuis: l.depuis ?? {} };
}
export const ecrireListe = (liste) => ecrire(CLE_LISTE, liste);

/** Dates à retenir : [{ id, type: 'anniversaire' | 'yahrzeit', nom, annee, mois, jour }], en date hébraïque */
export function lireDates() {
  const d = lire(CLE_DATES, []);
  return Array.isArray(d) ? d.filter((x) => x?.id && x?.mois && Number(x.jour) > 0 && Number(x.annee) > 0) : [];
}
export const ecrireDates = (dates) => ecrire(CLE_DATES, dates);

/** Nouveaux onglets déjà ouverts, pour enlever leur pastille */
export const lireVus = () => { const v = lire(CLE_VUS, []); return Array.isArray(v) ? v : []; };
export const ecrireVus = (vus) => ecrire(CLE_VUS, vus);

/** Dernier endroit lu : { tehilim: { type, id, ch, bloc }, livre: { type, id, ch, bloc } } */
export const lireEtude = () => { const e = lire(CLE_ETUDE, {}); return Object.fromEntries(Object.entries(e).filter(([, x]) => x?.type && x?.id && Number(x.ch) > 0)); };
export const ecrireEtude = (etude) => ecrire(CLE_ETUDE, etude);

/** Ce que l'on montre dans la liste du calendrier : ['fetes', 'jeunes', …]. null tant que rien n'a été changé. */
export const lireFiltres = () => { const f = lire(CLE_FILTRES, null); return Array.isArray(f) ? f : null; };
export const ecrireFiltres = (filtres) => ecrire(CLE_FILTRES, filtres);

export function toutEffacer() {
  [CLE_PROFIL, CLE_SUIVI, CLE_SIDDOUR, CLE_LECTURE, CLE_FAVORIS, CLE_MITSVOT, CLE_LISTE, CLE_DATES, CLE_VUS, CLE_ETUDE, CLE_FILTRES].forEach((c) => ecrire(c, null));
}
