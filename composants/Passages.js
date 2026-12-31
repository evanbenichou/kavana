// Affiche les passages d'une section : hébreu, phonétique et français, consignes, bénédictions numérotées, ajouts du jour.

import { html, Fragment, useMemo, memo, cx } from './base.js';
import { geometrie } from './Etoile.js';
import { IconeDebout, IconeAssis } from './Icones.js';
import { enLettres } from '../logique/calendrier.js';

// Ajouts liés à la saison (discrets) et au jour (mis en valeur)
const SAISONS = { hiver: 'Version d’hiver', ete: 'Version d’été', pluie: 'Version d’hiver', sansPluie: 'Version d’été' };
const nomAjout = (ajout, noms) => ({ techouva: 'Entre Roch Hachana et Kippour', jeune: 'Si tu jeûnes', neufAv: 'Ticha Béav' }[ajout] ?? noms[ajout]);

/** Numéro de bénédiction au cœur d'une étoile */
function EtoileNumero({ n }) {
  const g = useMemo(() => geometrie(50, 47), []);
  return html`<svg width="54" height="54" viewBox="0 0 100 100" className="mx-auto" aria-hidden="true">
    ${g.triangles.map((t, i) => html`<polygon key=${i} points=${t} fill="none" stroke="#C9A227" strokeWidth="2.2" strokeLinejoin="round" />`)}
    <text x="50" y="60.5" textAnchor="middle" className="etoile-numero">${n}</text>
  </svg>`;
}

// Debout ou assis : comme la voix, toujours affiché
const POSES = { debout: 'Debout', assis: 'Assis', asseoir: 'Tu peux t’asseoir', libre: 'Debout ou assis' };
const DESSINS = { debout: IconeDebout, assis: IconeAssis, asseoir: IconeAssis };
const Pose = ({ b }) => html`<p data-b=${b.i} className=${cx('pose', b.pose === 'debout' && 'pose-debout')}>
  ${DESSINS[b.pose] && html`<${DESSINS[b.pose]} taille=${24} />`}${POSES[b.pose]}</p>`;

function Aide({ b, r }) {
  if (b.pose) return html`<${Pose} b=${b} />`;
  if (b.benediction) {
    return html`<div data-b=${b.i} className="benediction" role=${r.explications ? undefined : 'separator'} aria-label=${r.explications ? undefined : `Bénédiction ${b.benediction}`}>
      <${EtoileNumero} n=${b.benediction} />
      ${r.explications && html`<h2 className="mt-2 font-titre text-[25px] leading-tight text-ivoire">${b.titre}</h2><p className="text-[16px] text-sable">${b.nom}</p>`}
    </div>`;
  }
  if (b.titre) return html`<h2 data-b=${b.i} className="sous-titre">${b.titre}</h2>`;
  return r.explications ? html`<p data-b=${b.i} className="consigne">${b.consigne}</p>` : null;
}

const Repons = ({ b }) => (b.rep ? html`<p className="repons"><span className="text-sable">On répond</span> ${b.rep}</p>` : null);
// La voix, comme dans un siddour imprimé : toujours affichée, même sans les explications.
const VOIX = { haute: 'À voix haute', basse: 'À voix basse', normale: 'À voix normale', amida: 'À voix basse, juste assez pour t’entendre' };
const Voix = ({ b, avant }) => (b.voix && b.voix !== avant?.voix ? html`<p className=${cx('voix', b.voix === 'haute' && 'voix-haute')}>${VOIX[b.voix]}</p>` : null);
const Role = ({ b, avant }) => (b.role && b.role !== avant?.role ? html`<p className="role">${b.role === 'Tous' ? 'Tous ensemble' : b.role}</p>` : null);

/** Une phrase, avec ses trois lignes empilées */
function Phrase({ b, avant, r }) {
  const premier = r.hebreu ? 'he' : (r.phonetique ? 'ph' : 'fr');
  return html`<div data-b=${b.i} className=${cx('phrase', b.cloture && 'cloture', b.voix === 'basse' && 'murmure')}>
    <${Voix} b=${b} avant=${avant} />
    <${Role} b=${b} avant=${avant} />
    ${b.numero && html`<p className="numero">${b.numero}</p>`}
    ${b.note && r.explications && html`<p className="note">${b.note}</p>`}
    ${r.hebreu && html`<p lang="he" dir="rtl" className="ligne-he">${b.he}</p>`}
    ${r.phonetique && html`<p className=${cx('ligne-ph', premier === 'ph' && 'ligne-premiere')}>${b.ph}</p>`}
    ${r.francais && b.fr && html`<p className=${cx('ligne-fr', premier === 'fr' && 'ligne-premiere')}>${b.fr}</p>`}
    <${Repons} b=${b} />
  </div>`;
}

/** Hébreu seul : les phrases s'enchaînent en paragraphes, comme dans un siddour imprimé */
function Paragraphe({ blocs, avant }) {
  return html`<${Fragment}>
    <${Voix} b=${blocs[0]} avant=${avant} />
    <${Role} b=${blocs[0]} avant=${avant} />
    <p lang="he" dir="rtl" className=${cx('ligne-he flux', blocs[0].voix === 'basse' && 'murmure')}>${blocs.map((b) => html`<span key=${b.i} data-b=${b.i} className=${b.cloture ? 'cloture' : undefined}>${b.numero && html`<span className="numero-flux">${enLettres(b.numero).replace(/[׳״]/g, '')}</span>`}${b.he} </span>`)}</p>
    <${Repons} b=${blocs[blocs.length - 1]} />
  <//>`;
}

/** Suite de passages, sans se soucier des ajouts */
function Suite({ blocs, r }) {
  if (!(r.hebreu && !r.phonetique && !r.francais)) {
    return blocs.map((b, k) => (b.he ? html`<${Phrase} key=${b.i} b=${b} avant=${blocs[k - 1]} r=${r} />` : html`<${Aide} key=${b.i} b=${b} r=${r} />`));
  }
  const groupes = [];
  for (const b of blocs) {
    const g = groupes[groupes.length - 1];
    if (!b.he) groupes.push([b]);
    else if (g && g[0].he && b.role === g[0].role && b.voix === g[0].voix && !g[g.length - 1].rep) g.push(b);
    else groupes.push([b]);
  }
  return groupes.map((g, k) => (g[0].he ? html`<${Paragraphe} key=${g[0].i} blocs=${g} avant=${groupes[k - 1]?.at(-1)} />` : html`<${Aide} key=${g[0].i} b=${g[0]} r=${r} />`));
}

/** r : réglages de lecture ; noms : titres des ajouts du jour, { yaale: « Roch ’Hodech Chevat », miracles: « ’Hanouka »… } */
export const Passages = memo(({ blocs, r, noms }) => {
  const groupes = useMemo(() => {
    const l = [];
    for (const b of blocs) {
      const g = l[l.length - 1];
      const ajout = b.ajout === 'hanouka' || b.ajout === 'pourim' ? 'miracles' : b.ajout; // une seule carte pour Al hanissim
      if (g && g.ajout === ajout) g.blocs.push(b); else l.push({ ajout, blocs: [b] });
    }
    return l;
  }, [blocs]);
  return groupes.map((g) => {
    const suite = html`<${Suite} key=${g.blocs[0].i} blocs=${g.blocs} r=${r} />`;
    if (!g.ajout) return suite;
    if (SAISONS[g.ajout]) return html`<div key=${g.blocs[0].i}>${r.explications && html`<p className="saison">${SAISONS[g.ajout]}</p>`}${suite}</div>`;
    return html`<div key=${g.blocs[0].i} className="ajout"><p className="ajout-nom">${nomAjout(g.ajout, noms)}</p>${suite}</div>`;
  });
});
