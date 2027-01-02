// Champs partagés par l'onboarding et les réglages : choix, recherche de ville.

import { html, useState, useMemo, cx } from './base.js';
import { IconeCoche, IconeLoupe, IconeLieu } from './Icones.js';
import { chercherVille } from '../donnees/villes.js';

/** Liste de choix : un seul à la fois */
export function Choix({ options, valeur, surChoix, nom }) {
  return html`<div role="radiogroup" aria-label=${nom} className="flex flex-col gap-3">
    ${options.map((o) => {
      const actif = o.id === valeur;
      return html`<button key=${o.id} type="button" role="radio" aria-checked=${actif} onClick=${() => surChoix(o.id)}
        className=${cx('choix', actif && 'choix-actif')}>
        <span className="flex-1">
          <span className="block text-[18px] font-semibold leading-tight">${o.nom}</span>
          ${o.detail && html`<span className="mt-1 block text-[15px] leading-snug text-sable">${o.detail}</span>`}
        </span>
        <span className="choix-rond" aria-hidden="true">${actif && html`<${IconeCoche} taille=${18} />`}</span>
      </button>`;
    })}
  </div>`;
}

/** Petites valeurs côte à côte (minutes) */
export function Pastilles({ options, valeur, surChoix, format = (x) => x, nom, egales = false }) {
  return html`<div role="radiogroup" aria-label=${nom} className=${egales ? 'pastilles-egales' : 'flex flex-wrap gap-2.5'}>
    ${options.map((o) => html`<button key=${o} type="button" role="radio" aria-checked=${o === valeur}
      onClick=${() => surChoix(o)} className=${cx('pastille', o === valeur && 'pastille-active')}>${format(o)}</button>`)}
  </div>`;
}

/** Plusieurs choix possibles à la fois. choisis : { id: vrai ou faux } ; options : [[id, nom], …] */
export function PastillesAChoix({ options, choisis, surChange, nom }) {
  return html`<div role="group" aria-label=${nom} className="grid grid-cols-2 gap-2.5">
    ${options.map(([id, titre]) => html`<button key=${id} type="button" aria-pressed=${Boolean(choisis[id])} onClick=${() => surChange(id, !choisis[id])}
      className=${cx('pastille flex items-center justify-center gap-1.5 px-2', choisis[id] && 'pastille-active')}>${choisis[id] && html`<${IconeCoche} taille=${18} />`}${titre}</button>`)}
  </div>`;
}

/** Deux vues côte à côte, en grand : options = [[id, nom], …] */
export function SegmentsOnglet({ options, valeur, surChoix, nom }) {
  return html`<div role="radiogroup" aria-label=${nom} className=${cx('segments', options.length > 3 && 'segments-serres')}>
    ${options.map(([id, titre]) => html`<button key=${id} type="button" role="radio" aria-checked=${id === valeur} onClick=${() => surChoix(id)} className=${cx('segment', id === valeur && 'segment-actif')}>${titre}</button>`)}
  </div>`;
}

export function Interrupteur({ actif, surChange, titre, detail }) {
  return html`<button type="button" role="switch" aria-checked=${actif} onClick=${() => surChange(!actif)}
    className="flex min-h-14 w-full items-center gap-4 text-left">
    <span className="flex-1">
      <span className="block text-[17px] font-semibold leading-tight">${titre}</span>
      ${detail && html`<span className="mt-1 block text-[15px] leading-snug text-sable">${detail}</span>`}
    </span>
    <span className=${cx('interrupteur', actif && 'interrupteur-actif')} aria-hidden="true"><span /></span>
  </button>`;
}

/** Recherche dans les villes enregistrées dans l'appli (aucune requête Internet) */
export function RechercheVille({ ville, surChoix, max = 6 }) {
  const [texte, setTexte] = useState('');
  const resultats = useMemo(() => chercherVille(texte, max), [texte, max]);
  const visibles = texte.trim() ? resultats : resultats.slice(0, max);
  const est = (v) => ville && ville.nom === v.nom && ville.pays === v.pays && ville.lat === v.lat;
  return html`<div>
    <label className="champ flex items-center gap-3">
      <${IconeLoupe} className="shrink-0 text-or-clair" />
      <span className="sr-only">Chercher une ville</span>
      <input id="ville" type="search" value=${texte} onChange=${(e) => setTexte(e.target.value)} placeholder="Chercher une ville"
        autoComplete="off" autoCorrect="off" spellCheck="false" className="w-full bg-transparent py-4 text-[17px] outline-none placeholder:text-cendre" />
    </label>
    <ul className="mt-3 flex flex-col">
      ${visibles.map((v) => html`<li key=${`${v.nom}${v.pays}${v.lat}`}>
        <button type="button" onClick=${() => surChoix(v)} className=${cx('ligne-ville', est(v) && 'text-or-clair')}>
          <${IconeLieu} taille=${20} className=${est(v) ? 'text-or-clair' : 'text-cendre'} />
          <span className="flex-1 text-[17px] font-semibold">${v.nom}</span>
          <span className="text-[15px] text-sable">${v.pays}</span>
        </button>
      </li>`)}
      ${texte.trim() && visibles.length === 0 && html`<li className="px-1 py-4 text-[16px] leading-snug text-sable">
        Aucune ville à ce nom. Choisis la plus proche : à 20 km, les horaires ne changent que d’une minute.
      </li>`}
    </ul>
  </div>`;
}
