// Compte à rebours : chaque chiffre a une largeur fixe, et seul celui qui change s'anime.

import { html, cx } from './base.js';

export function decouper(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const min = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${min}:${sec}` : `${min}:${sec}`;
}

export function Chiffres({ ms, className = '' }) {
  const texte = decouper(ms);
  const depuisLaFin = (i) => texte.length - i; // garde les clés stables quand les heures passent de 2 chiffres à 1
  return html`<span className=${cx('chiffres', texte.length > 7 && 'chiffres-long', className)} role="timer" aria-label=${texte}>
    ${texte.split('').map((c, i) => (c === ':'
      ? html`<span key=${`s${depuisLaFin(i)}`} className="chiffres-sep" aria-hidden="true">:</span>`
      : html`<span key=${`p${depuisLaFin(i)}`} className="chiffres-case" aria-hidden="true"><span key=${c} className="chiffres-valeur">${c}</span></span>`))}
  </span>`;
}
