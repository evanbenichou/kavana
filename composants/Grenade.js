// La grenade du mois : chaque mitsva notée allume un grain. « Même les plus vides sont pleins de mitsvot, comme une grenade » (Bérakhot 57a).
// Coupe d'une grenade : six loges autour d'une petite étoile, et des grains du cœur vers l'écorce.

import { html, useMemo, cx } from './base.js';
import { geometrie } from './Etoile.js';

const RAD = Math.PI / 180;
const C = [100, 122];
const ECORCE = 86;
// Rangées de grains dans une loge, du cœur vers l'écorce : rayon, nombre, demi-angle occupé, taille
const RANGEES = [[37, 3, 17.6, 0.92], [54, 5, 22, 1], [71.5, 7, 24.6, 1.06]];
export const PLEINE = 6 * RANGEES.reduce((t, [, nb]) => t + nb, 0); // 90 grains

const TONS = ['#8E6A18', '#A67E17', '#C9A227', '#DDB843', '#EBD08A', '#FAE9B4'];

/** Grains dans l'ordre où ils s'allument : rangée par rangée, en tournant */
function grains() {
  const l = [];
  for (const [r, nb, demi, taille] of RANGEES) {
    for (let loge = 0; loge < 6; loge++) {
      for (let i = 0; i < nb; i++) {
        const angle = -90 + 60 * loge - demi + (2 * demi * i) / (nb - 1);
        const x = C[0] + r * Math.cos(angle * RAD);
        const y = C[1] + r * Math.sin(angle * RAD);
        // Lumière d'en haut à gauche, avec un léger scintillement d'un grain à l'autre
        const lumiere = (Math.cos((angle - 225) * RAD) + 1) / 2;
        const ton = Math.max(0, Math.min(TONS.length - 1, Math.round(lumiere * 3.4 + 0.9 + ((l.length * 7) % 5) * 0.32)));
        l.push({ x, y, angle: angle + 90, taille, ton: TONS[ton] });
      }
    }
  }
  return l;
}

const GRAIN = 'M0 -7.4C2.6 -4.6 4.7 -1.2 4.7 2.1C4.7 5 2.7 6.7 0 6.7C-2.7 6.7 -4.7 5 -4.7 2.1C-4.7 -1.2 -2.6 -4.6 0 -7.4Z';
const REFLET = 'M-1.9 -1.7C-3 .3 -3 2.4 -2 3.9';

/** Une grenade déjà pleine, en petit */
export function PetiteGrenade({ taille = 26 }) {
  const etoile = useMemo(() => geometrie(0, 40), []);
  return html`<svg width=${taille} height=${taille * 1.07} viewBox="0 0 200 214" aria-hidden="true">
    <path d="M78 42C80 34 76 22 70 12C79 14 85 19 88 25C89 16 93 8 100 1C107 8 111 16 112 25C115 19 121 14 130 12C124 22 120 34 122 42C108 36 92 36 78 42Z" fill="#DDB843" />
    <circle cx=${C[0]} cy=${C[1]} r=${ECORCE} fill="#C9A227" />
    <g transform=${`translate(${C[0]} ${C[1]})`}>${etoile.triangles.map((p, i) => html`<polygon key=${i} points=${p} fill="none" stroke="#3A2C0D" strokeWidth="9" strokeLinejoin="round" />`)}</g>
  </svg>`;
}

/** allumes : nombre de grains dorés (0 à 90) ; nouveau : le dernier vient de s'allumer ; fete : toute la grenade brille un instant */
export function Grenade({ taille = 150, allumes = 0, nouveau = false, fete = false, className }) {
  const liste = useMemo(grains, []);
  const etoile = useMemo(() => geometrie(0, 15.5), []);
  const n = Math.min(allumes, PLEINE);
  return html`<svg width=${taille} height=${taille * 1.07} viewBox="0 0 200 214" className=${cx('grenade', fete && 'grenade-fete', className)} aria-hidden="true">
    <defs>
      <linearGradient id="ecorce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBEDBE" /><stop offset=".45" stopColor="#C9A227" /><stop offset="1" stopColor="#7A5A12" /></linearGradient>
      <radialGradient id="chair" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor=${n ? '#3A2C0D' : '#1D180E'} /><stop offset="1" stopColor="#100D07" /></radialGradient>
    </defs>
    <path d="M78 42C80 34 76 22 70 12C79 14 85 19 88 25C89 16 93 8 100 1C107 8 111 16 112 25C115 19 121 14 130 12C124 22 120 34 122 42C108 36 92 36 78 42Z" fill="url(#ecorce)" fillOpacity=".92" />
    <path d="M88 25C89 31 89.500 34 90 38M112 25C111 31 110.500 34 110 38" stroke="#5E470F" strokeWidth="1.300" fill="none" strokeLinecap="round" opacity=".7" />
    <circle cx=${C[0]} cy=${C[1]} r=${ECORCE} fill="url(#chair)" stroke="url(#ecorce)" strokeWidth="3.400" />
    <circle cx=${C[0]} cy=${C[1]} r=${ECORCE - 4.6} fill="none" stroke="#C9A227" strokeOpacity=".28" strokeWidth="1" />
    ${[0, 1, 2, 3, 4, 5].map((k) => {
      const a = (-60 + 60 * k) * RAD;
      return html`<line key=${k} x1=${C[0] + 23 * Math.cos(a)} y1=${C[1] + 23 * Math.sin(a)} x2=${C[0] + 80 * Math.cos(a)} y2=${C[1] + 80 * Math.sin(a)} stroke="#C9A227" strokeOpacity=".3" strokeWidth="1.100" strokeLinecap="round" />`;
    })}
    ${liste.map((g, i) => {
      const allume = i < n;
      return html`<g key=${i} transform=${`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.angle.toFixed(1)}) scale(${g.taille})`}>
        <g className=${cx(allume && 'grain-allume', allume && nouveau && i === n - 1 && 'grain-nouveau')}>
          <path d=${GRAIN} fill=${allume ? g.ton : '#1B1610'} stroke=${allume ? '#6E5012' : '#C9A227'} strokeOpacity=${allume ? 0.55 : 0.26} strokeWidth=".8" />
          ${allume && html`<path d=${REFLET} fill="none" stroke="#FFF6DA" strokeOpacity=".75" strokeWidth="1.100" strokeLinecap="round" />`}
        </g>
      </g>`;
    })}
    <g transform=${`translate(${C[0]} ${C[1]})`}>
      ${etoile.pointes.map((p, k) => p.facettes.map((f, i) => html`<polygon key=${`${k}${i}`} points=${f.points} fill=${n ? f.ton : f.doux} />`))}
      <polygon points=${etoile.hexagone} fill=${n ? '#E2BE55' : '#3A2C0D'} />
    </g>
  </svg>`;
}
