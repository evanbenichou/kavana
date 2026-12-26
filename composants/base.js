// Outils communs : React est chargé dans index.html, htm permet d'écrire du JSX sans étape de compilation.

const { React, htm } = window;

export const {
  useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback, useDeferredValue, Fragment, memo,
} = React;

/**
 * Le moteur de Safari peut décaler en hauteur un mot hébreu qui finit par une voyelle, comme « לְךָ ».
 * Une marque invisible (sens de lecture, U+200F) après cette voyelle l'évite, sans rien changer ailleurs.
 */
const droit = (t) => t.replace(/([\u05B0-\u05BC\u05C1\u05C2\u05C7])(?![\u0591-\u05EA\u200F])/g, '$1\u200F');

/** Typographie française : espaces insécables avant : ; ! ? et dans les guillemets, pour que ces signes ne passent jamais seuls à la ligne */
const insecable = (enfant) => (typeof enfant === 'string'
  ? droit(enfant).replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/Roch ’/g, 'Roch\u00a0’').replace(/ D\./g, '\u00a0D.') : enfant);

export const html = htm.bind((type, props, ...enfants) => React.createElement(type, props, ...enfants.map(insecable)));

/** Assemble des classes CSS en ignorant les valeurs vides */
export const cx = (...classes) => classes.filter(Boolean).join(' ');

/** L'utilisateur préfère-t-il moins d'animations ? */
export const mouvementReduit = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
