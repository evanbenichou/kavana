// Sauvegarde dans le téléphone uniquement (localStorage). Rien n'est envoyé ailleurs.
// Les clés ne doivent pas changer d'une livraison à l'autre, sinon les données déjà notées seraient perdues.

const CLE_PROFIL = 'kavana.profil';
const CLE_SUIVI = 'kavana.suivi';
const CLE_SIDDOUR = 'kavana.siddour';
const CLE_LECTURE = 'kavana.lecture';
const CLE_FAVORIS = 'kavana.favoris';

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

export function toutEffacer() {
  [CLE_PROFIL, CLE_SUIVI, CLE_SIDDOUR, CLE_LECTURE, CLE_FAVORIS].forEach((c) => ecrire(c, null));
}
