// Icônes dessinées pour l'appli (traits fins, 24 × 24)

import { html } from './base.js';

const trace = (chemins) => function Icone({ taille = 24, className }) {
  return html`<svg width=${taille} height=${taille} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className=${className} aria-hidden="true">
    ${chemins.map((d, i) => html`<path key=${i} d=${d} />`)}
  </svg>`;
};

export const IconeBoussole = trace(['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'm15.900 8.100-2.300 5.500-5.500 2.300 2.300-5.500Z']);
// La posture pendant la prière
export const IconeDebout = trace(['M12 6.600a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400Z', 'M12 9v6.500', 'M8.300 13.200 9.500 9.800c.3-.6.8-.8 1.400-.8h2.200c.6 0 1.100.2 1.400.8l1.200 3.400', 'M12 15.500 10 21.800M12 15.500l2 6.300']);
export const IconeAssis = trace(['M9.500 6.600a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400Z', 'M9.500 9v6h5.500v6.800', 'M9.500 11l3.300 1.900h2.700', 'M6 10.500V21.800M6 18h5.500']);
export const IconeEtoile = trace(['M12 2.6 20.2 16.8H3.8Z', 'M12 21.4 3.8 7.2h16.4Z']);
export const IconeLivre = trace(['M12 6.2C10 4.7 7 4.2 3.5 4.6v13.6c3.5-.4 6.5.1 8.5 1.6', 'M12 6.2c2-1.5 5-2 8.5-1.6v13.6c-3.5-.4-6.5.1-8.5 1.6Z']);
export const IconeListe = trace(['M4 6.2 5.3 7.5 7.8 5', 'M11.5 6.2H20', 'M4 12.2l1.3 1.3L7.8 11', 'M11.5 12.2H20', 'M4 18.2l1.3 1.3L7.8 17', 'M11.5 18.2H20']);
export const IconeCalendrier = trace(['M4 7.5C4 6.1 5.1 5 6.5 5h11C18.9 5 20 6.1 20 7.5v10c0 1.4-1.1 2.5-2.5 2.5h-11C5.1 20 4 18.9 4 17.5Z', 'M8 3v3.5M16 3v3.5', 'M14.9 15.9a3.4 3.4 0 1 1-1.9-5.5 2.9 2.9 0 0 0 1.9 5.5Z']);
export const IconeGroupe = trace(['M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z', 'M3 19.5c.3-3.3 2.7-5.3 6-5.3s5.7 2 6 5.3', 'M15.5 5.5a2.9 2.9 0 0 1 0 5.6', 'M17.6 14.6c2 .7 3.2 2.4 3.4 4.9']);
export const IconeReglages = trace(['M4 8h9M18 8h2', 'M15.5 10.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z', 'M4 16h2M11 16h9', 'M8.5 18.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z']);
export const IconeRetour = trace(['M14.5 5.5 8 12l6.5 6.5']);
export const IconeFermer = trace(['M6 6l12 12M18 6 6 18']);
export const IconeCoche = trace(['M5 12.5 10 17.5 19.5 7']);
export const IconeLoupe = trace(['M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z', 'M20 20l-4.3-4.3']);
export const IconeLieu = trace(['M12 21c4.3-4.3 6.5-7.7 6.5-10.7a6.5 6.5 0 0 0-13 0C5.5 13.3 7.7 16.7 12 21Z', 'M12 12.7a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z']);
export const IconeCloche = trace(['M6.2 16.8V11a5.8 5.8 0 0 1 11.6 0v5.8l1.7 1.9h-15Z', 'M12 5.2V3.500', 'M10 21.200h4']);
export const IconeHorloge = trace(['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z', 'M12 7.5V12l3 2']);
export const IconeChevron = trace(['M7 10l5 5 5-5']);
export const IconeSuite = trace(['M9.5 6l6 6-6 6']);
export const IconeCorbeille = trace(['M5 7h14M9.5 7V5.2c0-.7.5-1.200 1.200-1.200h2.600c.7 0 1.200.5 1.200 1.200V7M7 7l.8 11.300c.1.9.8 1.700 1.800 1.700h4.800c1 0 1.700-.8 1.800-1.700L17 7M10.200 11v5M13.800 11v5']);
// Les mêmes dessins que sur le téléphone, pour les reconnaître au moment d'installer l'appli
export const IconePartager = trace(['M12 14.5V3.5', 'M8.2 7.2 12 3.5l3.8 3.7', 'M8.5 10.5H7c-.8 0-1.5.7-1.5 1.5v7c0 .8.7 1.5 1.5 1.5h10c.8 0 1.5-.7 1.5-1.5v-7c0-.8-.7-1.5-1.5-1.5h-1.5']);
export const IconePlus = trace(['M4 7.5C4 5.6 5.6 4 7.5 4h9C18.4 4 20 5.6 20 7.5v9c0 1.9-1.6 3.5-3.5 3.5h-9C5.6 20 4 18.4 4 16.5Z', 'M12 8.3v7.4M8.3 12h7.4']);
export const IconeTraits = trace(['M5 7.5h14M5 12h14M5 16.5h14']);
const points = (centres) => function Icone({ taille = 24, className }) {
  return html`<svg width=${taille} height=${taille} viewBox="0 0 24 24" fill="currentColor" className=${className} aria-hidden="true">
    ${centres.map(([x, y]) => html`<circle key=${`${x}-${y}`} cx=${x} cy=${y} r="1.9" />`)}
  </svg>`;
};
export const IconePoints = points([[5, 12], [12, 12], [19, 12]]);
export const IconePointsHauts = points([[12, 5], [12, 12], [12, 19]]);

/** Marque-page : plein quand la prière est dans les favoris */
export function IconeFavori({ taille = 24, plein = false, className }) {
  return html`<svg width=${taille} height=${taille} viewBox="0 0 24 24" fill=${plein ? 'currentColor' : 'none'} stroke="currentColor"
    strokeWidth="1.6" strokeLinejoin="round" className=${className} aria-hidden="true">
    <path d="M6.5 5.4c0-1 .8-1.9 1.9-1.9h7.2c1 0 1.9.8 1.9 1.9v15.1L12 16.4l-5.5 4.1Z" />
  </svg>`;
}

/** Flamme d'une date à retenir */
export function IconeFlamme({ taille = 24, className }) {
  return html`<svg width=${taille} height=${taille} viewBox="0 0 24 24" fill="currentColor" className=${className} aria-hidden="true">
    <path d="M12.400 2.500c.9 3.700 5.800 6 5.800 11.300a6.200 6.200 0 0 1-12.400 0c0-2.700 1.500-4.500 2.900-6.100.2 1.800.8 2.800 1.900 3.400-.4-3.300.2-6.200 1.800-8.600Z" /></svg>`;
}

/** Fin croissant de lune : Roch ’Hodech */
export function IconeCroissant({ taille = 24, className }) {
  return html`<svg width=${taille} height=${taille} viewBox="0 0 24 24" fill="currentColor" className=${className} aria-hidden="true">
    <path d="M15.500 2.800A9.600 9.600 0 1 0 21 17.600 8.600 8.600 0 1 1 15.500 2.800Z" /></svg>`;
}

/** Deux bougies de Chabbat */
export function IconeBougies({ taille = 40, className }) {
  const bougie = (x) => html`<g key=${x}>
    <path d=${`M${x} 7c2.3 3 3.2 4.7 3.2 6.3a3.2 3.2 0 0 1-6.4 0C${x - 3.2} 11.7 ${x - 2.3} 10 ${x} 7Z`} fill="#F4C56A" />
    <path d=${`M${x} 11c1 1.3 1.4 2.1 1.4 2.9a1.4 1.4 0 0 1-2.8 0c0-.8.4-1.6 1.4-2.9Z`} fill="#FFF3D0" />
    <path d=${`M${x - 3} 19h6v13h-6z`} fill="#F5EFE0" />
    <path d=${`M${x} 19h3v13h-3z`} fill="#D9CFB8" />
    <path d=${`M${x - 5.5} 32h11l-2 3.5h-7z`} fill="#C9A227" />
  </g>`;
  return html`<svg width=${taille} height=${taille} viewBox="0 0 40 40" className=${className} aria-hidden="true">
    ${[12, 28].map(bougie)}
  </svg>`;
}

/** Réglages de lecture : un petit et un grand A */
export function IconeTexte({ taille = 26, className }) {
  return html`<svg width=${taille} height=${taille} viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className=${className} aria-hidden="true">
    <path d="M11 20.5 17 5l6 15.5M13.2 15h7.6" /><path d="M2.5 20.5 6.3 11l3.7 9.5M3.9 17.2h4.7" />
  </svg>`;
}
