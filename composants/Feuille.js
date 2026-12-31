// Feuille qui monte du bas de l'écran, sous le pouce : réglages de lecture, sommaire, pause.

import { html, useEffect, useRef, cx } from './base.js';
import { IconeFermer } from './Icones.js';
import { useRetour } from '../logique/retour.js';

/**
 * voile : assombrit l'écran derrière. Sans voile, on voit le texte changer pendant les réglages.
 * onglet : ouverte depuis un onglet qui défile. Elle se place alors au-dessus de la page, pas dedans.
 * haute : peut monter presque jusqu'en haut de l'écran, pour que tout se voie sans défiler.
 */
export function Feuille({ titre, fermer, children, voile = true, onglet = false, haute = false }) {
  const boite = useRef(null);
  useRetour(true, fermer);
  useEffect(() => {
    const avant = document.activeElement;
    boite.current?.focus({ preventScroll: true });
    const echap = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } };
    document.addEventListener('keydown', echap, true);
    return () => { document.removeEventListener('keydown', echap, true); avant?.focus?.({ preventScroll: true }); };
  }, []);
  const feuille = html`<div className="absolute inset-0 z-40 flex flex-col justify-end">
    <button type="button" tabIndex="-1" aria-label="Fermer" onClick=${fermer} className=${cx('absolute inset-0 cursor-default', voile && 'voile')} />
    <div ref=${boite} tabIndex="-1" role="dialog" aria-modal="true" aria-label=${titre} className=${cx('feuille', haute && 'feuille-haute')}>
      <header role="presentation" className="flex items-center justify-between gap-3 pb-1 pl-6 pr-3 pt-3">
        <h2 className="font-titre text-[25px] leading-tight text-or-clair">${titre}</h2>
        <button type="button" onClick=${fermer} className="bouton-icone" aria-label="Fermer"><${IconeFermer} /></button>
      </header>
      <div tabIndex="0" className="sans-contour min-h-0 flex-1 overflow-y-auto px-6 pb-[max(24px,env(safe-area-inset-bottom))]">${children}</div>
    </div>
  </div>`;
  const dessus = onglet && document.getElementById('dessus');
  return dessus ? window.ReactDOM.createPortal(feuille, dessus) : feuille;
}
