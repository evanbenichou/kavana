// Barre d'onglets, en bas sous le pouce

import { html, cx } from './base.js';
import { IconeEtoile, IconeLivre, IconeListe, IconeCalendrier, IconeGroupe } from './Icones.js';

const ONGLETS = [
  ['accueil', 'Accueil', IconeEtoile],
  ['siddour', 'Siddour', IconeLivre],
  ['mitsvot', 'Mitsvot', IconeListe],
  ['calendrier', 'Calendrier', IconeCalendrier],
  ['communaute', 'Communauté', IconeGroupe],
];

/** nouveaux : onglets arrivés avec une mise à jour et pas encore ouverts, signalés par un point doré */
export function Navigation({ onglet, surChoix, nouveaux = [] }) {
  return html`<nav aria-label="Navigation principale" className="relative z-10 border-t border-or/20 bg-nuit pb-[max(6px,env(safe-area-inset-bottom))]">
    <ul className="mx-auto grid max-w-[480px] grid-cols-5">
      ${ONGLETS.map(([id, nom, Icone]) => html`<li key=${id}>
        <button type="button" onClick=${() => surChoix(id)} aria-current=${onglet === id ? 'page' : undefined}
          className=${cx('flex h-[60px] w-full flex-col items-center justify-center gap-1', onglet === id ? 'text-or-clair' : 'text-cendre')}>
          <span className="relative"><${Icone} taille=${25} />${nouveaux.includes(id) && html`<span className="absolute -right-1.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-nuit bg-or-clair" />`}</span><span className="text-[clamp(10px,3.05vw,12.5px)] font-semibold leading-none">${nom}</span>${nouveaux.includes(id) && html`<span className="sr-only">, nouveau</span>`}
        </button>
      </li>`)}
    </ul>
  </nav>`;
}
