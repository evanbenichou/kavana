// Les horaires d'un jour, de l'aube au milieu de la nuit. Toucher une ligne donne son explication.

import { html, useState, cx } from './base.js';
import { IconeChevron } from './Icones.js';
import { dateCivile } from '../logique/calendrier.js';
import { zmanim, hhmm, duree } from '../logique/zmanim.js';
import { fenetres } from '../logique/journee.js';
import { ZMANIM } from '../donnees/textes.js';

/** n : jour affiché ; ms : maintenant, pour griser ce qui est passé (null si ce n'est pas aujourd'hui) */
export function ListeHoraires({ lieu, n, ms = null }) {
  const [ouvert, setOuvert] = useState(null);
  const z = { ...zmanim(lieu, dateCivile(n)), minuit: fenetres(lieu, n).arvit.limite };
  // Très au nord, l'été, certaines heures n'existent pas
  const lignes = ZMANIM.filter(({ id }) => z[id]).sort((a, b) => z[a.id] - z[b.id]);
  const prochain = ms === null ? null : lignes.find(({ id }) => z[id] > ms)?.id;
  const groupes = [...new Set(ZMANIM.map((x) => x.groupe))];
  const ligne = ({ id, nom, texte }) => {
    const passe = ms !== null && z[id] <= ms;
    const actif = ouvert === id;
    return html`<li key=${id} className=${cx('fil-ligne', passe && 'fil-passe', id === prochain && 'fil-prochain')}>
      <button type="button" aria-expanded=${actif} onClick=${() => setOuvert(actif ? null : id)} className="flex min-h-12 w-full items-center gap-3 text-left">
        <span className="w-[3.4rem] text-[18px] font-semibold tabular-nums">${hhmm(z[id], lieu.tz)}</span>
        <span className="fil-point" aria-hidden="true" />
        <span className="flex-1 text-[17px] leading-tight">${nom}${id === prochain && html`<span className="block text-[14px] leading-tight text-or-clair">dans ${duree(z[id] - ms)}</span>`}</span>
        <${IconeChevron} taille=${20} className=${cx('text-cendre transition-transform duration-200', actif && 'rotate-180')} />
      </button>
      ${actif && html`<p className="deplie pb-3 pl-[5.6rem] pr-2 text-[15px] leading-snug text-sable">${texte}${id === 'aube' && z.aubeDeSecours ? ' En ce moment, le soleil ne descend pas assez bas à cette latitude : on compte 72 minutes avant son lever.' : ''}</p>`}
    </li>`;
  };
  return groupes.map((g) => html`<div key=${g} className="mt-4"><h3 className="text-[15px] font-semibold leading-tight text-or-clair">${g}</h3>
    <ol className="fil mt-1">${lignes.filter((x) => x.groupe === g).map(ligne)}</ol></div>`);
}
