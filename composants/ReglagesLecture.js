// Réglages de lecture (langues, taille, interligne, minyan, aides) et page « À propos des textes ».

import { html, useState, cx } from './base.js';
import { Pastilles, Interrupteur } from './Champs.js';
import { IconeCoche } from './Icones.js';
import { A_PROPOS_DES_TEXTES, LIRE_LA_PHONETIQUE } from '../donnees/textes.js';

const LANGUES = [['hebreu', 'Hébreu'], ['phonetique', 'Phonétique'], ['francais', 'Français']];
const TAILLES = [-2, 5]; // du plus petit au plus grand
const INTERLIGNES = ['Serré', 'Normal', 'Aéré'];

/** Trois langues à combiner. La dernière allumée ne peut pas s'éteindre. */
function Langues({ r, regler, sans }) {
  const liste = LANGUES.filter(([k]) => k !== sans);
  const seule = liste.filter(([k]) => r[k]).length === 1;
  return html`<div role="group" aria-label="Langues affichées" className=${cx('grid gap-2', sans ? 'grid-cols-2' : 'grid-cols-3')}>
    ${liste.map(([k, nom]) => html`<button key=${k} type="button" aria-pressed=${r[k]} onClick=${() => { if (!(seule && r[k])) regler({ [k]: !r[k] }); }}
      className=${cx('pastille flex items-center justify-center gap-1 px-1', r[k] && 'pastille-active')}>${r[k] && html`<${IconeCoche} taille=${16} className="-ml-1 shrink-0" />`}${nom}</button>`)}
  </div>`;
}

const Minyan = ({ r, regler }) => html`<${Pastilles} nom="Je prie" options=${[false, true]} valeur=${r.minyan} surChoix=${(minyan) => regler({ minyan })} format=${(x) => (x ? 'Avec un minyan' : 'Sans minyan')} />`;

/** court : version de la page de garde ; extrait : un seul passage, sans minyan ni minuteur ; sans : ce que ce texte n'a pas (« phonetique », ou « francais » quand il n'a que l'hébreu : rien à choisir) ; livre : texte d'étude, sans explications */
export function ReglagesLecture({ r, regler, court = false, extrait = false, sans = null, livre = false }) {
  const [aide, setAide] = useState(false);
  if (court) {
    return html`<div className="mt-3 flex flex-col gap-3"><${Langues} r=${r} regler=${regler} /><${Minyan} r=${r} regler=${regler} />
      <p className="text-[15px] leading-snug text-cendre">${r.minyan ? 'Le Kaddich, Barékhou et la Kédoucha sont affichés.' : 'Le Kaddich, Barékhou et la Kédoucha se disent à dix : ils sont cachés.'}</p></div>`;
  }
  const changer = (d) => regler({ taille: Math.min(TAILLES[1], Math.max(TAILLES[0], r.taille + d)) });
  return html`<div className="flex flex-col gap-5 pt-2">
    ${sans !== 'francais' && html`<${Langues} r=${r} regler=${regler} sans=${sans} />`}
    <div className="flex items-center gap-3">
      <span className="flex-1 text-[17px] font-semibold">Taille du texte</span>
      <button type="button" onClick=${() => changer(-1)} disabled=${r.taille === TAILLES[0]} className="pastille w-16 text-[17px] disabled:opacity-35" aria-label="Texte plus petit">A</button>
      <button type="button" onClick=${() => changer(1)} disabled=${r.taille === TAILLES[1]} className="pastille w-16 text-[25px] leading-none disabled:opacity-35" aria-label="Texte plus grand">A</button>
    </div>
    <div><p className="mb-2 text-[17px] font-semibold">Interligne</p>
      <${Pastilles} nom="Interligne" options=${[0, 1, 2]} valeur=${r.interligne} surChoix=${(interligne) => regler({ interligne })} format=${(i) => INTERLIGNES[i]} /></div>
    ${!extrait && html`<div><p className="mb-2 text-[17px] font-semibold">Je prie</p><${Minyan} r=${r} regler=${regler} /></div>`}
    ${!livre && html`<${Interrupteur} actif=${r.explications} surChange=${(explications) => regler({ explications })} titre="Explications" detail="Les titres des bénédictions et les gestes à faire." />`}
    ${!extrait && html`<div><p className="mb-2 text-[17px] font-semibold">Minuteur de l’Amida</p>
      <${Pastilles} nom="Minuteur" options=${[0, 5, 7, 10]} valeur=${r.minuteur} surChoix=${(minuteur) => regler({ minuteur })} format=${(m) => (m ? `${m} min` : 'Sans')} /></div>`}
    ${!sans && html`<div className="border-t border-or/15 pt-2">
      <button type="button" aria-expanded=${aide} onClick=${() => setAide(!aide)} className="min-h-12 w-full text-left text-[17px] font-semibold text-or-clair">Comment lire la phonétique ?</button>
      ${aide && html`<${Prononciation} />`}
    </div>`}
  </div>`;
}

function Prononciation() {
  return html`<dl className="deplie pb-2">${LIRE_LA_PHONETIQUE.map(([signe, son]) => html`<div key=${signe} className="flex gap-3 py-1 text-[16px] leading-snug">
    <dt className="w-16 shrink-0 font-semibold text-or-clair">${signe}</dt><dd className="text-sable">${son}</dd></div>`)}</dl>`;
}

export function APropos({ rite }) {
  const t = A_PROPOS_DES_TEXTES;
  return html`<div className="flex flex-col gap-5 pt-1 text-[16px] leading-snug text-sable">
    <div className="flex flex-col gap-2">${[...t.sources[rite], t.psaumes].map((x) => html`<p key=${x}>${x}</p>`)}</div>
    <div className="flex flex-col gap-2"><h3 className="text-[17px] font-semibold text-ivoire">Étude et aliments</h3>${t.etude.map((x) => html`<p key=${x}>${x}</p>`)}</div>
    <div className="flex flex-col gap-2"><h3 className="text-[17px] font-semibold text-ivoire">Ce qui est provisoire</h3>${t.provisoire.map((x) => html`<p key=${x}>${x}</p>`)}</div>
    <div><h3 className="text-[17px] font-semibold text-ivoire">Ce qui manque encore</h3>
      <ul className="mt-1">${t.manque.map((x) => html`<li key=${x} className="particularite">${x}</li>`)}</ul></div>
    <div><h3 className="text-[17px] font-semibold text-ivoire">Lire la phonétique</h3><${Prononciation} /></div>
  </div>`;
}
