// L'étoile de David de l'appli : six pointes à facettes dorées, deux par prière.

import { html, useMemo } from './base.js';

const RAD = Math.PI / 180;
const point = (c, r, angle) => [c + r * Math.cos(angle * RAD), c + r * Math.sin(angle * RAD)];
const texte = (points) => points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

/** Pointes allumées par chaque prière, placées comme sur un cadran de 24 heures (midi en haut) */
export const POINTES = { chaharit: [4, 5], minha: [0, 1], arvit: [2, 3] };

// Du plus sombre au plus clair, pour donner du relief aux facettes
const TONS = ['#6E5012', '#93701A', '#B8901F', '#D3AC38', '#E9CB6C', '#FAE9B4'];
// Les mêmes en veilleuse : jours de repos et jours à venir
const TONS_DOUX = ['#2B2109', '#38290A', '#46360E', '#554212', '#645019', '#735E22'];

/** Sommets et facettes d'une étoile de rayon r centrée en (c, c) */
export function geometrie(c, r) {
  const dehors = [0, 1, 2, 3, 4, 5].map((k) => point(c, r, -90 + 60 * k));
  const dedans = [0, 1, 2, 3, 4, 5].map((k) => point(c, r / Math.sqrt(3), -60 + 60 * k));
  const pointes = dehors.map((sommet, k) => {
    const a = dedans[(k + 5) % 6];
    const b = dedans[k];
    const milieu = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // Lumière venant d'en haut à gauche : chaque facette reçoit un ton selon son orientation
    const eclairage = (angle) => {
      const i = Math.round(((Math.cos((angle - 235) * RAD) + 1) / 2) * (TONS.length - 1));
      return { ton: TONS[i], doux: TONS_DOUX[i] };
    };
    const axe = -90 + 60 * k;
    return {
      contour: texte([a, sommet, b]),
      facettes: [
        { points: texte([a, sommet, milieu]), ...eclairage(axe - 90) },
        { points: texte([milieu, sommet, b]), ...eclairage(axe + 90) },
      ],
    };
  });
  return {
    pointes,
    hexagone: texte(dedans),
    triangles: [texte([dehors[0], dehors[2], dehors[4]]), texte([dehors[1], dehors[3], dehors[5]])],
  };
}

/** Pointes allumées pour un jour de suivi : { chaharit, minha, arvit } */
export function pointesAllumees(jour = {}) {
  const allumees = Array(6).fill(false);
  for (const [priere, indices] of Object.entries(POINTES)) if (jour[priere]) indices.forEach((i) => { allumees[i] = true; });
  return allumees;
}

/** Petite étoile autonome (semaine, logo). « pleine » remplit aussi le centre. */
export function Etoile({ taille = 32, allumees = [], pleine = false, className, attenuee = false }) {
  const g = useMemo(() => geometrie(50, 47), []);
  return html`<svg width=${taille} height=${taille} viewBox="0 0 100 100" className=${className} aria-hidden="true">
    ${g.pointes.map((p, k) => (pleine || allumees[k]) && html`<g key=${k}>
      ${p.facettes.map((f, i) => html`<polygon key=${i} points=${f.points} fill=${attenuee ? f.doux : f.ton} />`)}
    </g>`)}
    ${pleine && html`<polygon points=${g.hexagone} fill=${attenuee ? '#4A3A10' : '#C9A227'} />`}
    ${g.triangles.map((t, i) => html`<polygon key=${`t${i}`} points=${t} fill="none" stroke="#C9A227"
      strokeWidth=${taille < 40 ? 4 : 2.4} strokeLinejoin="round" opacity=${attenuee ? 0.5 : 0.85} />`)}
  </svg>`;
}

/** Étoile qui se dessine trait par trait pendant l'onboarding (progres de 0 à 1) */
export function EtoileTracee({ taille = 88, progres = 1, pleine = false, className }) {
  const g = useMemo(() => geometrie(50, 46), []);
  return html`<svg width=${taille} height=${taille} viewBox="0 0 100 100" className=${className} aria-hidden="true">
    ${g.pointes.map((p, k) => html`<g key=${k} className="etoile-pointe" style=${{ opacity: pleine ? 1 : 0, transitionDelay: `${k * 90}ms` }}>
      ${p.facettes.map((f, i) => html`<polygon key=${i} points=${f.points} fill=${f.ton} />`)}
    </g>`)}
    ${g.triangles.map((t, i) => html`<polygon key=${`f${i}`} points=${t} fill="none" stroke="#C9A227" strokeWidth="1" opacity=".22" />`)}
    ${g.triangles.map((t, i) => {
      const part = Math.min(1, Math.max(0, progres * 2 - i));
      return html`<polygon key=${`t${i}`} points=${t} fill="none" stroke="#EBD08A" strokeWidth="1.7" strokeLinejoin="round"
        pathLength="100" strokeDasharray="100 100" className="etoile-trait" style=${{ strokeDashoffset: 100 - part * 100 }} />`;
    })}
  </svg>`;
}
