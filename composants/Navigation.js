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

export function Navigation({ onglet, surChoix }) {
  return html`<nav aria-label="Navigation principale" className="relative z-10 border-t border-or/20 bg-nuit pb-[max(6px,env(safe-area-inset-bottom))]">
    <ul className="mx-auto grid max-w-[480px] grid-cols-5">
      ${ONGLETS.map(([id, nom, Icone]) => html`<li key=${id}>
        <button type="button" onClick=${() => surChoix(id)} aria-current=${onglet === id ? 'page' : undefined}
          className=${cx('flex h-[60px] w-full flex-col items-center justify-center gap-1', onglet === id ? 'text-or-clair' : 'text-cendre')}>
          <${Icone} taille=${25} /><span className="text-[clamp(10.5px,3.05vw,12.5px)] font-semibold leading-none">${nom}</span>
        </button>
      </li>`)}
    </ul>
  </nav>`;
}
