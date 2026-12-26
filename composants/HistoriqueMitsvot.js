// Historique des mitsvot, par semaine ou par mois. On montre ce qui a été fait, jamais ce qui manque.

import { html, useState, useMemo, cx } from './base.js';
import { IconeRetour, IconeSuite } from './Icones.js';
import { cle, dateCivile, jourSemaine, jourAbsolu } from '../logique/calendrier.js';
import { parMitsva, possibleLe, joursDuMois, grains, bilan } from '../logique/mitsvot.js';
import { dateFr, majuscule, nbMitsvot, JOURS, MOIS } from '../logique/dates.js';

const INITIALES = ['D', 'L', 'M', 'M', 'J', 'V', 'C'];

export function HistoriqueMitsvot({ aujourdhui, histoire, liste, lieu, rite, montrer }) {
  const [vue, setVue] = useState('semaine');
  const [recul, setRecul] = useState(0); // nombre de semaines ou de mois en arrière
  const changer = (v) => { setVue(v); setRecul(0); };
  // On ne remonte pas avant la première mitsva notée
  const premier = useMemo(() => {
    const cles = Object.keys(histoire).filter((k) => Object.keys(histoire[k]).length).sort();
    if (!cles.length) return aujourdhui;
    const [a, m, j] = cles[0].split('-').map(Number);
    return Math.min(aujourdhui, jourAbsolu({ a, m, j }));
  }, [histoire, aujourdhui]);

  return html`<section className="mt-10">
    <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2.5">
      <h2 className="titre titre-section">HISTORIQUE</h2>
      <div className="flex rounded-full border border-or/25 p-1 text-[15px] font-semibold" role="radiogroup" aria-label="Période">
        ${[['semaine', 'Semaine'], ['mois', 'Mois']].map(([id, nom]) => html`<button key=${id} type="button" role="radio" aria-checked=${vue === id} onClick=${() => changer(id)}
          className=${cx('min-h-9 rounded-full px-3.5', vue === id ? 'bg-or text-nuit' : 'text-sable')}>${nom}</button>`)}
      </div>
    </div>
    <div className="carte mt-4 px-4 pb-5 pt-2">
      ${vue === 'semaine'
        ? html`<${Semaine} ...${{ aujourdhui, premier, recul, setRecul, histoire, liste, lieu, rite }} />`
        : html`<${Mois} ...${{ aujourdhui, premier, recul, setRecul, histoire, liste, lieu, rite, montrer }} />`}
    </div>
  </section>`;
}

function Periode({ titre, recul, setRecul, debut }) {
  return html`<div className="flex items-center justify-between gap-2">
    <button type="button" onClick=${() => setRecul(recul + 1)} disabled=${debut} aria-label="Avant" className="bouton-icone -ml-2 disabled:opacity-25"><${IconeRetour} taille=${22} /></button>
    <p className="text-center text-[17px] font-semibold leading-tight" aria-live="polite">${titre}</p>
    <button type="button" onClick=${() => setRecul(recul - 1)} disabled=${recul === 0} aria-label="Après" className="bouton-icone -mr-2 disabled:opacity-25"><${IconeSuite} taille=${22} /></button>
  </div>`;
}

/* ---------- Semaine : une ligne par mitsva, un grain par jour ---------- */

function Semaine({ aujourdhui, premier, recul, setRecul, histoire, liste, lieu, rite }) {
  const dimanche = aujourdhui - jourSemaine(aujourdhui) - 7 * recul;
  const jours = Array.from({ length: 7 }, (_, i) => dimanche + i);
  const lignes = parMitsva(histoire, jours, liste);
  const court = (n) => dateFr(n).replace(/^\S+ /, '');
  const titre = recul === 0 ? 'Cette semaine' : (recul === 1 ? 'La semaine dernière' : `Du ${court(dimanche)} au ${court(dimanche + 6)}`);
  return html`<div>
    <${Periode} titre=${titre} recul=${recul} setRecul=${setRecul} debut=${dimanche <= premier} />
    <div className="grille-7 mt-1 text-[14px] font-semibold text-sable" aria-hidden="true">${INITIALES.map((l, i) => html`<span key=${i} className=${cx(jours[i] === aujourdhui && 'text-or-clair')}>${l}</span>`)}</div>
    <ul>${lignes.map((l) => html`<li key=${l.id} className="border-b border-ivoire/10 py-3 last:border-0" aria-label=${`${l.nom} : ${l.fois ? l.jours.map((n) => JOURS[jourSemaine(n)]).join(', ') : 'rien de noté'}`}>
      <div className="flex items-baseline justify-between gap-3"><span className="text-[16px] font-semibold leading-tight">${l.nom}</span>
        <span className=${cx('shrink-0 text-[15px]', l.fois ? 'font-semibold text-or-clair' : 'text-cendre')}>${l.fois ? `${l.fois} fois` : ''}</span></div>
      <div className="grille-7 mt-2" aria-hidden="true">${jours.map((n) => html`<${Grain} key=${n} fait=${l.jours.includes(n)} absent=${!possibleLe(l.id, n, lieu, rite)} futur=${n > aujourdhui} />`)}</div>
    </li>`)}</ul>
  </div>`;
}

/** Un grain de grenade : doré s'il est fait, en creux sinon ; un simple trait les jours où la mitsva ne se fait pas */
function Grain({ fait, absent, futur }) {
  if (absent && !fait) return html`<span><span className="block h-[2px] w-2.5 rounded bg-ivoire/20" /></span>`;
  return html`<span><svg width="20" height="24" viewBox="-6 -8.400 12 16.200"><path d="M0 -7.4C2.6 -4.6 4.7 -1.2 4.7 2.1C4.7 5 2.7 6.7 0 6.7C-2.7 6.7 -4.7 5 -4.7 2.1C-4.7 -1.2 -2.6 -4.6 0 -7.4Z"
    fill=${fait ? '#DDB843' : 'none'} stroke="#C9A227" strokeOpacity=${fait ? 1 : (futur ? 0.18 : 0.42)} strokeWidth=".9" />
    ${fait && html`<path d="M-1.9 -1.7C-3 .3 -3 2.4 -2 3.9" fill="none" stroke="#FFF6DA" strokeOpacity=".8" strokeWidth="1.100" strokeLinecap="round" />`}</svg></span>`;
}

/* ---------- Mois : le calendrier se dore, puis le compte de chaque mitsva ---------- */

function Mois({ aujourdhui, premier, recul, setRecul, histoire, liste, lieu, rite, montrer }) {
  const ici = dateCivile(aujourdhui);
  const total = ici.a * 12 + ici.m - 1 - recul;
  const a = Math.floor(total / 12);
  const m = (total % 12) + 1;
  const jours = joursDuMois(a, m);
  const vides = jourSemaine(jours[0]);
  const lignes = parMitsva(histoire, jours, liste).filter((l) => l.fois).sort((x, y) => y.fois - x.fois);
  const nb = grains(histoire, jours);
  const actifs = jours.filter((n) => Object.keys(histoire[cle(n)] ?? {}).length).length;
  const max = Math.max(7, ...lignes.map((l) => l.fois)); // une barre ne paraît pleine qu'à partir d'une semaine
  return html`<div>
    <${Periode} titre=${`${majuscule(MOIS[m - 1])} ${a}`} recul=${recul} setRecul=${setRecul} debut=${jours[0] <= premier} />
    <div className="grille-7 mt-1 text-[14px] font-semibold text-sable" aria-hidden="true">${INITIALES.map((l, i) => html`<span key=${i}>${l}</span>`)}</div>
    <div className="grille-7 mt-1 gap-y-1">${Array.from({ length: vides }, (_, i) => html`<span key=${`v${i}`} />`)}
      ${jours.map((n) => {
        const du = histoire[cle(n)] ?? {};
        const { faites, total: t } = bilan(n, du, liste, lieu, rite);
        const nbDuJour = Object.keys(du).length;
        const part = nbDuJour === 0 ? 0 : Math.max(0.25, Math.min(1, t ? faites / t : 1));
        return html`<button key=${n} type="button" disabled=${n > aujourdhui} onClick=${() => montrer(n)} className=${cx('case-mois', part === 1 && 'text-nuit', n === aujourdhui && 'case-mois-ici')} style=${part ? { background: `rgb(201 162 39 / ${part === 1 ? 1 : (0.08 + part * 0.58).toFixed(2)})` } : undefined}><span aria-hidden="true">${dateCivile(n).j}</span><span className="sr-only">${dateFr(n)} : ${nbMitsvot(nbDuJour)}</span></button>`;
      })}</div>
    <p className="mt-4 border-t border-or/15 pt-4 text-[17px] leading-snug">${nb === 0 ? 'Rien de noté ce mois-ci.' : html`<strong className="text-or-clair">${nbMitsvot(nb)}</strong>`}${nb > 0 && ` en ${actifs} jour${actifs > 1 ? 's' : ''}`}</p>
    ${lignes.length > 0 && html`<ul className="mt-2">${lignes.map((l) => html`<li key=${l.id} className="py-1.5">
      <div className="flex items-baseline justify-between gap-3 text-[16px]"><span>${l.nom}</span><span className="shrink-0 text-sable">${l.fois} jour${l.fois > 1 ? 's' : ''}</span></div>
      <div className="mt-1 h-[5px] rounded-full bg-ivoire/10" aria-hidden="true"><div className="h-full rounded-full bg-or" style=${{ width: `${(l.fois / max) * 100}%` }} /></div></li>`)}</ul>`}
  </div>`;
}
