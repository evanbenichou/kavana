// Les horaires d'un jour, de l'aube au milieu de la nuit. Toucher une ligne donne son explication.

import { html, useState, useMemo, cx } from './base.js';
import { IconeChevron } from './Icones.js';
import { dateCivile } from '../logique/calendrier.js';
import { zmanim, hhmm, duree } from '../logique/zmanim.js';
import { fenetres } from '../logique/journee.js';
import { horairesDuJour } from '../logique/fetes.js';
import { tefilinesLe } from '../logique/mitsvot.js';
import { majuscule } from '../logique/dates.js';
import { ZMANIM, TALLIT_SEUL, EN_PLUS } from '../donnees/textes.js';

/** Bougies, havdala, jeûne, ’hamets, Méguila, ’hanoukia : rangés parmi les heures du soleil */
const enPlus = (n, lieu, z) => horairesDuJour(n, lieu).filter((l) => l.t).map(({ quoi, t, heure, note }) => {
  const [texte, nom] = EN_PLUS[quoi] ?? [];
  return { id: quoi, t, jour: true, nom: nom ?? quoi, groupe: t < z.midi ? 'Matin' : (t < z.coucher ? 'Après-midi' : 'Soir et nuit'),
    texte: note ?? texte ?? (/^\d/.test(heure) ? `De ${heure}.` : `${majuscule(heure)}.`) };
});

/** n : jour affiché ; ms : maintenant, pour griser ce qui est passé (null si ce n'est pas aujourd'hui) ; complet : avec ce qui s'ajoute ce jour-là */
export function ListeHoraires({ lieu, rite, n, ms = null, complet = false }) {
  const [ouvert, setOuvert] = useState(null);
  const z = { ...zmanim(lieu, dateCivile(n)), minuit: fenetres(lieu, n).arvit.limite };
  const plus = useMemo(() => (complet ? enPlus(n, lieu, z) : []), [n, lieu, complet]);
  const sansTefilines = tefilinesLe(n, lieu, rite) === 'non';
  // Très au nord, l'été, certaines heures n'existent pas
  const lignes = [...ZMANIM.filter(({ id }) => z[id]).map((x) => ({ ...x, ...(x.id === 'tefilines' && sansTefilines ? TALLIT_SEUL : {}), t: z[x.id] })), ...plus].sort((a, b) => a.t - b.t);
  const prochain = ms === null ? null : lignes.find(({ t }) => t > ms)?.id;
  const groupes = [...new Set(ZMANIM.map((x) => x.groupe))];
  const ligne = ({ id, nom, texte, t, jour }) => {
    const passe = ms !== null && t <= ms;
    const actif = ouvert === id;
    return html`<li key=${id} className=${cx('fil-ligne', passe && 'fil-passe', id === prochain && 'fil-prochain')}>
      <button type="button" aria-expanded=${actif} onClick=${() => setOuvert(actif ? null : id)} className="flex min-h-12 w-full items-center gap-3 text-left">
        <span className="w-[3.4rem] text-[18px] font-semibold tabular-nums">${hhmm(t, lieu.tz)}</span>
        <span className="fil-point" aria-hidden="true" />
        <span className=${cx('flex-1 text-[17px] leading-tight', jour && 'font-semibold', jour && !passe && 'text-or-clair')}>${nom}${id === prochain && html`<span className="block text-[14px] font-normal leading-tight text-or-clair">dans ${duree(t - ms)}</span>`}</span>
        <${IconeChevron} taille=${20} className=${cx('text-cendre transition-transform duration-200', actif && 'rotate-180')} />
      </button>
      ${actif && html`<p className="deplie pb-3 pl-[5.6rem] pr-2 text-[15px] leading-snug text-sable">${texte}${id === 'aube' && z.aubeDeSecours ? ' En ce moment, le soleil ne descend pas assez bas à cette latitude : on compte 72 minutes avant son lever.' : ''}</p>`}
    </li>`;
  };
  return groupes.map((g) => html`<div key=${g} className="mt-4"><h3 className="text-[15px] font-semibold leading-tight text-or-clair">${g}</h3>
    <ol className="fil mt-1">${lignes.filter((x) => x.groupe === g).map(ligne)}</ol></div>`);
}
