// Deux parties de l'onglet Siddour : les Téhilim, et l'étude (paracha, Tanakh, Michna).

import { html, useState, useEffect } from '../composants/base.js';
import { IconeSuite } from '../composants/Icones.js';
import { GrilleTehilim } from './PagesEtude.js';
import { TANAKH, TEHILIM_CONNUS, PARACHIOT_HE } from '../donnees/etude.js';
import { livre as trouver, tehilimDuJour, nomDesTehilim, motsDesTehilim, parachaAPreparer, quandEstLue, jourDeLaParacha, jourDeDeuil, attendreMinuit, nomParacha, chargerParachiot } from '../logique/etude.js';
import { cle, dateHebraiqueFr } from '../logique/calendrier.js';
import { jourDePriere, jourHebraique } from '../logique/journee.js';
import { minutes, enMinutes } from '../logique/lecture.js';
import { hhmm } from '../logique/zmanim.js';

/** « environ 10 min » pour les Téhilim du jour, selon la vitesse de lecture */
export const dureeTehilim = (plages, niveau) => `environ ${enMinutes(minutes(motsDesTehilim(plages), niveau))}`;
const sansAnnee = (t) => t.replace(/ \d+$/, '');

/** Ticha Béav : ce qui s'étudie ce jour-là */
const Deuil = ({ ms, lieu }) => (jourDeDeuil(jourHebraique(ms, lieu), lieu.israel) ? html`<p className="passage-du !mb-0 !mt-5">Pendant Ticha Béav, on étudie seulement les textes du deuil, comme Ékha ou Iyov, dans les Ketouvim.</p>` : null);

/** Le soir, l'usage d'attendre le milieu de la nuit. On le dit, sans empêcher de lire. */
const LeSoir = ({ ms, lieu, children }) => { const t = attendreMinuit(ms, lieu); return t && !jourDeDeuil(jourHebraique(ms, lieu), lieu.israel) ? html`<p className="passage-du !mb-0 !mt-5">${children(hhmm(t, lieu.tz))}</p>` : null; };

export function Tehilim({ profil, ms, mitsvot, place, ouvrirEtude }) {
  const n = jourDePriere(ms, profil.ville);
  const plages = tehilimDuJour(n);
  const ici = place.tehilim;
  const ouvrir = (ch, depart = 0) => ouvrirEtude({ page: 'chapitre', type: 'tanakh', id: 'tehilim', ch, depart });
  return html`<div className="fondu">
    <${Deuil} ms=${ms} lieu=${profil.ville} />
    <${LeSoir} ms=${ms} lieu=${profil.ville}>${(h) => `Le soir, l’usage est souvent d’attendre ${h}, le milieu de la nuit, pour lire des Téhilim. Si c’est ton seul moment, ou pour un malade, lis-les maintenant.`}<//>
    <section className="carte carte-active mt-5 px-5 py-5">
      <h2 className="font-titre text-[26px] leading-tight">Téhilim du jour</h2>
      <p className="mt-1 text-[17px] leading-snug">${nomDesTehilim(plages)}<span className="text-sable">, ${dureeTehilim(plages, profil.niveau)}</span></p>
      <p className="text-[15px] leading-snug text-sable">Pour le ${sansAnnee(dateHebraiqueFr(n))}. Un peu chaque jour, tout le livre en un mois.</p>
      <button type="button" onClick=${() => ouvrirEtude({ page: 'tehilim-jour', n })} className="bouton-or mt-4">${mitsvot[cle(n)]?.tehilim ? 'Relire les Téhilim du jour' : 'Lire les Téhilim du jour'}</button>
      ${ici?.ch && html`<button type="button" onClick=${() => ouvrir(ici.ch, ici.bloc)} className="bouton-ligne mt-3 w-full">Reprendre au psaume ${ici.ch}</button>`}
    </section>

    <h2 className="mt-7 font-titre text-[23px] leading-tight text-or-clair">Souvent demandés</h2>
    <ul className="connus">${TEHILIM_CONNUS.map(([ch, quand]) => html`<li key=${ch}><button type="button" onClick=${() => ouvrir(ch)} className="connu">
      <span className="font-titre text-[27px] leading-none text-or-clair">${ch}</span><span className="text-[15px] leading-tight">${quand}</span></button></li>`)}</ul>

    <h2 className="mb-3 mt-7 font-titre text-[23px] leading-tight text-or-clair">Les 150 psaumes</h2>
    <${GrilleTehilim} choisi=${ici?.ch} surChoix=${(ch) => ouvrir(ch, ch === ici?.ch ? ici.bloc : 0)} />
  </div>`;
}

export function Etude({ profil, ms, place, ouvrirEtude }) {
  const n = jourDeLaParacha(ms, profil.ville);
  const { chabbat, nums } = parachaAPreparer(n, profil.ville.israel);
  const [resume, setResume] = useState('');
  useEffect(() => { let actif = true; chargerParachiot().then(({ RECITS }) => actif && setResume(nums.map((i) => RECITS[i].resume).join(' ')), () => {}); return () => { actif = false; }; }, [nums.join()]);
  const ici = place.livre;
  const l = ici && trouver(ici.type, ici.id);
  const lignes = [...TANAKH.map((g) => ({ cle: g.id, nom: g.nom, he: g.he, quoi: g.quoi, page: { page: 'groupe', id: g.id } })),
    { cle: 'michna', nom: 'Michna', he: 'משנה', quoi: 'Les six ordres, dont les Pirké Avot', page: { page: 'michna' } },
    { cle: 'avot', nom: 'Pirké Avot', he: 'פרקי אבות', quoi: 'Les conseils des Sages, en six chapitres', page: { page: 'livre', type: 'michna', id: 'avot' } },
    { cle: 'parachiot', nom: 'Toutes les parachiot', he: 'פרשיות', quoi: 'La Torah racontée en 54 histoires', page: { page: 'parachiot' } }];
  return html`<div className="fondu">
    <${Deuil} ms=${ms} lieu=${profil.ville} />
    <${LeSoir} ms=${ms} lieu=${profil.ville}>${(h) => `Le soir, beaucoup étudient plutôt la Michna, et lisent le Tanakh de jour ou après ${h}, le milieu de la nuit.`}<//>
    <section className="carte carte-active mt-5 px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-[15px] leading-tight text-sable">Paracha de la semaine</p>
          <h2 className="mt-0.5 font-titre text-[28px] leading-[1.1]">${nums.map(nomParacha).join('-')}</h2></div>
        <span lang="he" dir="rtl" className="shrink-0 font-titre text-[25px] leading-tight text-or-clair">${nums.map((i) => PARACHIOT_HE[i]).join(' · ')}</span></div>
      <p className="mt-1.5 min-h-[2.75em] text-[16px] leading-snug text-sable">${resume}</p>
      <button type="button" onClick=${() => ouvrirEtude({ page: 'paracha', nums, chabbat })} className="bouton-or mt-3">Lire l’histoire</button>
      <p className="mt-3 text-center text-[15px] leading-snug text-sable">${quandEstLue({ chabbat, nums })}. Le texte complet est à la fin de l’histoire.</p>
    </section>
    ${l && html`<button type="button" onClick=${() => ouvrirEtude({ page: 'chapitre', type: ici.type, id: ici.id, ch: ici.ch, depart: ici.bloc })} className="bouton-ligne mt-4 w-full">Reprendre ${l.nom}, chapitre ${ici.ch}</button>`}
    <ul className="carte mt-5 px-5 py-1">${lignes.map((x) => html`<li key=${x.cle}><button type="button" onClick=${() => ouvrirEtude(x.page)} className="berakha">
      <span className="min-w-0 flex-1"><span className="block font-titre text-[23px] leading-tight">${x.nom}</span><span className="mt-0.5 block text-[15px] leading-tight text-sable">${x.quoi}</span></span>
      <span lang="he" dir="rtl" className="berakha-he">${x.he}</span><${IconeSuite} taille=${20} className="shrink-0 text-or-clair" /></button></li>`)}</ul>
    <p className="mt-5 text-[15px] leading-snug text-cendre">Le Tanakh et la Michna sont en hébreu et en français. La phonétique existe pour les prières et les Téhilim.</p>
  </div>`;
}
