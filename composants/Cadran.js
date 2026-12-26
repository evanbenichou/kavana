// Le cadran du jour : la journée sur 24 heures (midi en haut, minuit en bas), les fenêtres des trois prières,
// la position du soleil, et au centre l'étoile dont chaque prière allume deux pointes.

import { html, useMemo, cx } from './base.js';
import { geometrie, POINTES } from './Etoile.js';
import { PRIERES, NOMS } from '../logique/journee.js';
import { HEURE } from '../logique/zmanim.js';

const C = 180; // centre du dessin (360 × 360)
const RAYON = 151; // anneau des heures
const RAYON_ETOILE = 136;

const RAD = Math.PI / 180;
const placer = (r, angle) => [C + r * Math.sin(angle * RAD), C - r * Math.cos(angle * RAD)];

function arc(r, de, a, sens = 1) {
  const [x1, y1] = placer(r, sens > 0 ? de : a);
  const [x2, y2] = placer(r, sens > 0 ? a : de);
  const grand = a - de > 180 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${grand} ${sens > 0 ? 1 : 0} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/**
 * minuit : instant de 0 h le jour affiché ; fenetres : celles de journee.js ; statuts : { chaharit: 'faite', … }
 * plein : étoile entièrement dorée (Chabbat et fêtes). children : contenu du centre.
 */
export function Cadran({ minuit, lever, coucher, fenetres, statuts, ms, plein = false, children }) {
  const angle = (t) => ((t - minuit) / HEURE - 12) * 15;
  const etoile = useMemo(() => geometrie(C, RAYON_ETOILE), []);

  const jour = useMemo(() => PRIERES.map((p) => {
    const f = fenetres[p];
    const de = angle(f.debut);
    const a = angle(f.limite);
    const milieu = (((de + a) / 2) % 360 + 360) % 360;
    const enBas = milieu > 95 && milieu < 265;
    // Le nom suit la courbe ; en bas du cadran on le retourne pour qu'il reste lisible
    const large = Math.max(a - de, 66);
    const centre = (de + a) / 2;
    return {
      p, de, a,
      chemin: arc(RAYON, de, a),
      nom: arc(enBas ? RAYON + 23 : RAYON + 13, centre - large / 2, centre + large / 2, enBas ? -1 : 1),
    };
  }), [minuit, fenetres]);

  const ici = angle(ms);
  const [sx, sy] = placer(RAYON, ici);
  const ilFaitJour = ms >= lever && ms < coucher;

  return html`<div className="cadran-place"><div className="cadran">
    <svg viewBox="0 0 360 360" className="block w-full overflow-visible" role="img"
      aria-label=${`Cadran du jour. ${PRIERES.map((p) => `${NOMS[p]} : ${LIBELLES[statuts[p]]}`).join(', ')}.`}>
      <defs>
        <radialGradient id="halo">
          <stop offset="0" stopColor=${ilFaitJour ? '#F2C65A' : '#B9C2D6'} stopOpacity=${ilFaitJour ? 0.5 : 0.18} />
          <stop offset="1" stopColor=${ilFaitJour ? '#C9A227' : '#8C96AE'} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="or-vif" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBEDBE" /><stop offset=".5" stopColor="#E2BE55" /><stop offset="1" stopColor="#B88C1C" />
        </linearGradient>
        <radialGradient id="coeur"><stop offset="0" stopColor="#1C1810" /><stop offset="1" stopColor="#0D0C09" /></radialGradient>
        ${jour.map(({ p, nom }) => html`<path key=${p} id=${`nom-${p}`} d=${nom} />`)}
      </defs>

      <circle cx=${sx} cy=${sy} r=${ilFaitJour ? 92 : 74} fill="url(#halo)" />

      <circle cx=${C} cy=${C} r=${RAYON} fill="none" stroke="#F5EFE0" strokeOpacity=".1" strokeWidth="1.5" />
      <path d=${arc(RAYON, angle(lever), angle(coucher))} fill="none" stroke="#EBD08A" strokeOpacity=".42" strokeWidth="1.5" />
      ${Array.from({ length: 24 }, (_, h) => {
        const [x1, y1] = placer(RAYON - 5, h * 15);
        const [x2, y2] = placer(RAYON - (h % 6 === 0 ? 12 : 8), h * 15);
        return html`<line key=${h} x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke="#EBD08A" strokeOpacity=${h % 6 === 0 ? 0.55 : 0.2} strokeWidth="1.2" />`;
      })}

      ${jour.map(({ p, de, a, chemin }) => {
        const s = plein ? 'repos' : statuts[p];
        const enCours = s === 'en-cours';
        return html`<g key=${p} fill="none" strokeLinecap="round">
          <path d=${chemin} strokeWidth="7" stroke=${COULEURS[s]} strokeOpacity=${OPACITES[s]} />
          ${enCours && html`<path d=${arc(RAYON, Math.min(Math.max(de, ici), a), a)} strokeWidth="7" stroke="url(#or-vif)" />`}
          ${s === 'encore-possible' && html`<path d=${arc(RAYON, Math.max(a, ici), angle(fenetres[p].tardive))} strokeWidth="3" stroke="#EBD08A" strokeDasharray="1 7" />`}
        </g>`;
      })}

      ${jour.map(({ p }) => html`<text key=${p} className=${cx('cadran-nom', `cadran-${plein ? 'repos' : statuts[p]}`)}>
        <textPath href=${`#nom-${p}`} startOffset="50%" textAnchor="middle">${NOMS[p].toUpperCase()}</textPath>
      </text>`)}

      ${etoile.triangles.map((t, i) => html`<polygon key=${i} points=${t} fill="#C9A227" fillOpacity=".035" stroke="#C9A227" strokeOpacity=".5" strokeWidth="1.2" strokeLinejoin="round" />`)}
      <polygon points=${etoile.hexagone} fill="url(#coeur)" stroke="#C9A227" strokeOpacity=".28" strokeWidth="1" />
      ${PRIERES.map((p) => POINTES[p].map((k) => html`<g key=${k} className="etoile-pointe" style=${{ opacity: plein || statuts[p] === 'faite' || statuts[p] === 'repos' ? 1 : 0 }}>
        ${etoile.pointes[k].facettes.map((f, i) => html`<polygon key=${i} points=${f.points} fill=${!plein && statuts[p] === 'repos' ? f.doux : f.ton} />`)}
      </g>`))}

      ${ilFaitJour
        ? html`<g><circle cx=${sx} cy=${sy} r="9" fill="#0A0A0A" /><circle cx=${sx} cy=${sy} r="6.5" fill="#FFF1C2" /></g>`
        : html`<g transform=${`translate(${sx} ${sy})`}><circle r="10" fill="#0A0A0A" /><circle r="7" fill="#E9EDF5" /><circle cx="3.2" cy="-1.8" r="6" fill="#0A0A0A" /></g>`}
    </svg>
    <div className="absolute left-1/2 top-1/2 flex w-[43%] -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">${children}</div>
  </div></div>`;
}

export const LIBELLES = {
  'a-venir': 'à venir', 'en-cours': 'en cours', 'encore-possible': 'encore possible', passee: 'passée', faite: 'faite', repos: 'jour de repos', reportee: 'à noter après la havdala',
};
const COULEURS = {
  'a-venir': '#C9A227', 'en-cours': '#C9A227', 'encore-possible': '#8D8573', passee: '#8D8573', faite: '#D3AC38', repos: '#C9A227', reportee: '#C9A227',
};
const OPACITES = { 'a-venir': 0.34, 'en-cours': 0.4, 'encore-possible': 0.4, passee: 0.4, faite: 1, repos: 0.34, reportee: 0.34 };
