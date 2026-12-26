// Onglets pas encore construits.

import { html } from '../composants/base.js';
import { EtoileTracee } from '../composants/Etoile.js';
import { BIENTOT } from '../donnees/textes.js';

export function Bientot({ onglet, retour }) {
  const e = BIENTOT[onglet];
  return html`<div className="mx-auto flex min-h-full max-w-[480px] flex-col items-center justify-center px-8 py-16 text-center">
    <${EtoileTracee} taille=${104} progres=${e.progres} />
    <h1 className="titre mt-7 text-[30px] text-or-clair">${e.titre.toUpperCase()}</h1>
    <p className="mt-3 font-titre text-[23px] leading-tight">${e.quand}</p>
    <p className="mt-3 text-[17px] leading-snug text-sable">${e.texte}</p>
    <button type="button" onClick=${retour} className="bouton-ligne mt-8 px-7">Revenir à l’Accueil</button>
  </div>`;
}
