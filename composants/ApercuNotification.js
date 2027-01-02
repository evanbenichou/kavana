// Aperçu d'une notification, comme elle s'affichera sur le téléphone.

import { html } from './base.js';
import { EtoileTracee } from './Etoile.js';

export function ApercuNotification({ titre, corps, quand = 'maintenant' }) {
  return html`<div className="notification" role="img" aria-label=${`Exemple de notification : ${titre}. ${corps}`}>
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[11px] border border-or/40 bg-nuit"><${EtoileTracee} taille=${30} pleine=${true} /></span>
    <span className="min-w-0 flex-1">
      <span className="flex items-baseline justify-between gap-2"><strong className="text-[16px] font-bold leading-tight">${titre}</strong><span className="shrink-0 text-[13px] text-ivoire/60">${quand}</span></span>
      <span className="mt-0.5 block text-[15px] leading-snug text-ivoire/90">${corps}</span>
    </span>
  </div>`;
}
