// Ton parcours : le niveau, les grains, la série et les étapes. Pour soi, sans classement.

import { html, useMemo, cx } from '../composants/base.js';
import { Cadre } from './PagesEtude.js';
import { Grenade, PLEINE } from '../composants/Grenade.js';
import { Etoile } from '../composants/Etoile.js';
import { parcours, NIVEAUX } from '../logique/parcours.js';
import { jourDePriere } from '../logique/journee.js';
import { maintenant } from '../logique/horloge.js';
import { useRetour } from '../logique/retour.js';

const Nombre = ({ v, quoi }) => html`<div className="carte px-4 py-4 text-center"><dd className="font-titre text-[34px] leading-none">${v}</dd><dt className="mt-1.5 text-[15px] leading-tight text-sable">${quoi}</dt></div>`;

export function Parcours({ profil, suivi, mitsvot, fermer }) {
  useRetour(true, fermer);
  const aujourdhui = jourDePriere(maintenant(), profil.ville);
  const p = useMemo(() => parcours({ aujourdhui, suivi, mitsvot, objectif: profil.objectif, israel: profil.ville.israel, pleine: PLEINE }), [aujourdhui, suivi, mitsvot]);
  const s = (n) => (n > 1 ? 's' : '');
  const atteintes = p.etapes.filter((e) => e.atteinte).length;
  return html`<${Cadre} titre="Ton parcours" reculer=${fermer}>
    <section className="carte carte-active flex flex-col items-center px-6 pb-6 pt-5 text-center">
      <${Grenade} taille=${172} allumes=${Math.round(p.avance * PLEINE)} />
      <p className="mt-2 text-[15px] text-sable">Niveau ${NIVEAUX.indexOf(p.niveau) + 1} sur ${NIVEAUX.length}</p>
      <h1 className="titre text-[32px] text-or-clair">${p.niveau.nom.toUpperCase()}</h1>
      <p className="mt-1 text-balance text-[17px] leading-snug">${p.niveau.phrase}</p>
      ${p.suite && html`<div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-ivoire/15" role="progressbar" aria-label="Avancée vers le niveau suivant" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(p.avance * 100)}><span className="block h-full rounded-full bg-or" style=${{ width: `${Math.max(2, p.avance * 100)}%` }} /></div>
        <p className="mt-2 text-[16px] leading-snug text-sable">Encore ${p.suite.des - p.grains} grain${s(p.suite.des - p.grains)} pour « ${p.suite.nom} »</p>`}
    </section>
    <p className="mt-4 px-2 text-center text-[16px] leading-snug text-sable">Une prière ou une mitsva notée, c’est un grain.${p.grains > 0 && html` Tu en as <strong className="text-ivoire">${p.grains}</strong>.`}</p>
    <dl className="mt-5 grid grid-cols-2 gap-3"><${Nombre} v=${p.prieres} quoi=${`prière${s(p.prieres)} notée${s(p.prieres)}`} /><${Nombre} v=${p.notees} quoi=${p.notees > 1 ? 'mitsvot notées' : 'mitsva notée'} /><${Nombre} v=${p.enCours} quoi=${`jour${s(p.enCours)} de suite`} /><${Nombre} v=${p.meilleure} quoi="ta meilleure série" /></dl>
    <h2 className="titre titre-section mt-9">TES ÉTAPES</h2>
    <p className="mt-1 text-[16px] text-sable">${atteintes} sur ${p.etapes.length}</p>
    <ul className="carte mt-3 px-5 py-1">${p.etapes.map((e) => html`<li key=${e.nom} className="flex min-h-[72px] items-center gap-4 border-b border-ivoire/10 py-2.5 last:border-0">
      <span className=${cx('shrink-0', !e.atteinte && 'opacity-40')} aria-hidden="true"><${Etoile} taille=${40} pleine=${e.atteinte} /></span>
      <span className="min-w-0 flex-1"><span className=${cx('block text-[17px] font-semibold leading-tight', !e.atteinte && 'text-sable')}>${e.nom}<span className="sr-only">${e.atteinte ? ', atteinte' : ''}</span></span><span className="mt-0.5 block text-[15px] leading-tight text-sable">${e.detail}</span></span>
      ${!e.atteinte && e.but > 1 && html`<span className="shrink-0 text-[15px] tabular-nums text-sable">${e.fait}/${e.but}</span>`}</li>`)}</ul>
    <p className="mt-5 px-2 text-center text-[15px] leading-snug text-cendre">Personne d’autre ne voit ton parcours. Il reste sur ce téléphone.</p>
  <//>`;
}
