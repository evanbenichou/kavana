// Partager une phrase : la feuille de partage du téléphone, ou à défaut une copie.

import { estWeb } from './version.js';

const adresse = () => (estWeb ? `${window.location.origin}${window.location.pathname}` : '');

/** Renvoie 'partage', 'copie', ou null si la personne a changé d'avis ou si le navigateur refuse */
export async function partager(texte) {
  const complet = [texte, adresse() && `Kavana, le Siddour en français\n${adresse()}`].filter(Boolean).join('\n\n');
  if (navigator.share) {
    try { await navigator.share({ text: complet }); return 'partage'; } catch (e) { if (e?.name === 'AbortError') return null; }
  }
  try { await navigator.clipboard.writeText(complet); return 'copie'; } catch { return null; }
}
