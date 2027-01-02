// Réglages (version courte) et outils de test du prototype.

import { html, useState, useEffect, useRef, useMemo, cx } from '../composants/base.js';
import { Pastilles, RechercheVille } from '../composants/Champs.js';
import { EtapesInstallation } from '../composants/Installer.js';
import { IconeFermer, IconeHorloge, IconeChevron, IconePlus, IconeCloche, IconeSuite } from '../composants/Icones.js';
import { NOM_APPLI, RITES, CHOIX_OBJECTIFS } from '../donnees/textes.js';
import { momentsDeTest } from '../logique/essais.js';
import { simuler, estSimulee, maintenant } from '../logique/horloge.js';
import { heureLocale, instant, hhmm } from '../logique/zmanim.js';
import { jourCivil } from '../logique/journee.js';
import { dateFr } from '../logique/dates.js';
import { useRetour } from '../logique/retour.js';
import { dateVersion, navigateur, peutSInstaller } from '../logique/version.js';

const deux = (n) => String(n).padStart(2, '0');

export function Reglages({ profil, modifier, fermer, recommencer, rappels, ouvrirRappels }) {
  const [changeVille, setChangeVille] = useState(false);
  const [sur, setSur] = useState(false);
  const boite = useRef(null);
  const poser = (champ) => (valeur) => modifier({ ...profil, [champ]: valeur });
  useRetour(true, fermer);

  useEffect(() => {
    boite.current?.focus({ preventScroll: true });
    const echap = (e) => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', echap);
    return () => document.removeEventListener('keydown', echap);
  }, []);

  return html`<div ref=${boite} tabIndex="-1" role="dialog" aria-modal="true" aria-label="Réglages" className="panneau">
    <header className="flex items-center justify-between px-5 pb-2 pt-[max(16px,env(safe-area-inset-top))]">
      <h1 className="titre text-[24px] text-or-clair">RÉGLAGES</h1>
      <button type="button" onClick=${fermer} className="bouton-icone -mr-1.5" aria-label="Fermer les réglages"><${IconeFermer} /></button>
    </header>
    <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(32px,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[480px]">
        ${peutSInstaller() && html`<${Installation} />`}
        <button type="button" onClick=${ouvrirRappels} className="carte mb-2 mt-4 flex min-h-[68px] w-full items-center gap-3.5 px-5 py-2.5 text-left">
          <${IconeCloche} className="shrink-0 text-or-clair" />
          <span className="flex-1"><span className="block text-[18px] font-semibold leading-tight">Rappels</span>
            <span className="mt-0.5 block text-[15px] leading-tight text-sable">${rappels.actifs ? 'Activés' : ({ possible: 'Une notification avant chaque prière', refuse: 'Bloqués par ton téléphone' }[rappels.possible] ?? 'Choisis ceux que tu veux')}</span></span>
          <${IconeSuite} taille=${20} className="shrink-0 text-or-clair" />
        </button>
        <${HorlogeDeTest} lieu=${profil.ville} fermer=${fermer} />

        <${Bloc} titre="Prénom">
          <label className="champ block"><span className="sr-only">Prénom</span>
            <input id="reglage-prenom" value=${profil.prenom} maxLength="24" placeholder="Prénom" onChange=${(e) => poser('prenom')(e.target.value)} className="w-full bg-transparent py-3.5 text-[17px] outline-none placeholder:text-cendre" /></label>
        <//>

        <${Bloc} titre="Ville">
          ${changeVille
            ? html`<${RechercheVille} ville=${profil.ville} surChoix=${(v) => { poser('ville')(v); setChangeVille(false); }} />`
            : html`<div className="flex items-center justify-between gap-3"><p className="text-[18px] font-semibold">${profil.ville.nom} <span className="font-normal text-sable">${profil.ville.pays}</span></p>
                <button type="button" onClick=${() => setChangeVille(true)} className="pastille">Changer</button></div>`}
        <//>

        <${Bloc} titre="Rite">
          <${Pastilles} nom="Rite" options=${RITES.slice(0, 2).map((r) => r.id)} valeur=${profil.rite === 'inconnu' ? 'sepharade' : profil.rite} surChoix=${poser('rite')} format=${(id) => RITES.find((r) => r.id === id).nom} />
        <//>

        <${Bloc} titre="Objectif">
          <${Pastilles} nom="Objectif" options=${CHOIX_OBJECTIFS.map((o) => o.id)} valeur=${profil.objectif} surChoix=${poser('objectif')} format=${(id) => CHOIX_OBJECTIFS.find((o) => o.id === id).nom} />
        <//>

        <${Bloc} titre="Repartir de zéro">
          ${sur
            ? html`<p className="mb-3 text-[16px] leading-snug">Tes réponses, tes prières, tes mitsvot et tes dates seront effacées de ce téléphone.</p>
                <div className="flex gap-3"><button type="button" onClick=${recommencer} className="bouton-ligne flex-1">Tout effacer</button><button type="button" onClick=${() => setSur(false)} className="bouton-ligne flex-1">Garder</button></div>`
            : html`<button type="button" onClick=${() => setSur(true)} className="bouton-ligne w-full">Recommencer depuis le début</button>`}
        <//>

        <p className="mt-6 text-[14px] leading-relaxed text-cendre">La taille du texte et les langues du Siddour se règlent pendant la lecture, avec le bouton « aA ». Le mode clair arrivera plus tard.</p>
        <p className="mt-3 text-[14px] leading-relaxed text-cendre">Horaires : formules de la NOAA. Villes : GeoNames (CC BY 4.0). Téhilim et Tanakh : tanach.us et Bible du Rabbinat (1899). Michna : Torat Emet et Moïse Schwab (1878-1890). Siddour : Edot HaMizrach de Torat Emet et The Metsudah Siddur, 1981 (CC BY). Textes libres de droits ou sous licence libre, publiés par Sefaria. Lectures de la Torah : Hebcal (BSD).</p>
        ${dateVersion && html`<p className="mt-3 text-[14px] text-cendre">Version du ${dateVersion}</p>`}
      </div>
    </div>
  </div>`;
}

/** Version web app ouverte dans le navigateur : comment la mettre sur l'écran d'accueil */
function Installation() {
  const [ouverte, setOuverte] = useState(false);
  return html`<section className=${cx('carte mb-2 mt-4 px-5', ouverte && 'carte-active')}>
    <button type="button" aria-expanded=${ouverte} onClick=${() => setOuverte(!ouverte)} className="flex min-h-[68px] w-full items-center gap-3.5 py-2.5 text-left">
      <${IconePlus} className="shrink-0 text-or-clair" />
      <span className="flex-1"><span className="block text-[18px] font-semibold leading-tight">Installer ${NOM_APPLI}</span>
        <span className="mt-0.5 block text-[15px] leading-tight text-sable">En plein écran, même sans réseau</span></span>
      <${IconeChevron} taille=${22} className=${cx('shrink-0 text-or-clair transition-transform duration-200', ouverte && 'rotate-180')} />
    </button>
    ${ouverte && html`<div className="deplie pb-4"><${EtapesInstallation} />
      ${navigateur().appareil === 'iphone' && html`<p className="mt-2 text-[14px] leading-snug text-cendre">Sur iPhone, l’appli installée a sa propre mémoire : tu répondras de nouveau aux questions du début.</p>`}</div>`}
  </section>`;
}

function Bloc({ titre, children }) {
  return html`<section className="border-t border-or/15 py-6"><h2 className="mb-3.5 text-[15px] font-semibold text-or-clair">${titre}</h2>${children}</section>`;
}

/** Voir l'appli à un autre moment. Ce qui est coché en heure simulée n'est jamais enregistré. */
function HorlogeDeTest({ lieu, fermer }) {
  const moments = useMemo(() => momentsDeTest(lieu), [lieu]);
  const l = heureLocale(maintenant(), lieu.tz);
  const [ouverte, setOuverte] = useState(estSimulee);
  const [valeur, setValeur] = useState(`${l.a}-${deux(l.m)}-${deux(l.j)}T${deux(l.h)}:${deux(l.min)}`);
  const placer = (ms) => { simuler(ms); fermer(); };
  const valider = (e) => {
    e.preventDefault();
    const m = /^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/.exec(valeur);
    if (m) placer(instant({ a: +m[1], m: +m[2], j: +m[3], h: +m[4], min: +m[5] }, lieu.tz));
  };
  return html`<section className=${cx('carte mb-2 mt-4 px-5', ouverte && 'carte-active')}>
    <button type="button" aria-expanded=${ouverte} onClick=${() => setOuverte(!ouverte)} className="flex min-h-[68px] w-full items-center gap-3.5 py-2.5 text-left">
      <${IconeHorloge} className="shrink-0 text-or-clair" />
      <span className="flex-1"><span className="block text-[18px] font-semibold leading-tight">Horloge de test</span>
        <span className="mt-0.5 block text-[15px] leading-tight text-sable">Voir l’appli à un autre moment</span></span>
      <${IconeChevron} taille=${22} className=${cx('shrink-0 text-or-clair transition-transform duration-200', ouverte && 'rotate-180')} />
    </button>
    ${ouverte && html`<div className="deplie pb-5">
      <p className="text-[15px] leading-snug text-sable">Matin, veille de Chabbat, jour de jeûne : choisis une situation. Ce que tu coches pendant un test n’est pas gardé.</p>
      ${estSimulee() && html`<button type="button" onClick=${() => placer(null)} className="bouton-or mt-4">Revenir à maintenant</button>`}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        ${moments.map((m) => html`<button key=${m.nom} type="button" onClick=${() => placer(m.ms)} className="pastille px-2 leading-tight">${m.nom}</button>`)}
      </div>
      <form onSubmit=${valider} className="mt-4 flex gap-2.5">
        <label className="champ min-w-0 flex-1"><span className="sr-only">Date et heure à simuler</span>
          <input id="moment" type="datetime-local" value=${valeur} onChange=${(e) => setValeur(e.target.value)} className="w-full min-w-0 bg-transparent py-3 text-[16px] outline-none" /></label>
        <button type="submit" className="pastille shrink-0">Y aller</button>
      </form>
    </div>`}
  </section>`;
}

/** Bandeau affiché tant que l'heure est simulée */
export function BandeauTest({ lieu, ms }) {
  return html`<div className="flex items-center justify-between gap-3 bg-or px-4 pb-2 pt-[max(8px,env(safe-area-inset-top))] text-[15px] leading-tight text-nuit">
    <span className="min-w-0"><strong className="font-bold">Heure de test</strong><br />${dateFr(jourCivil(ms, lieu))}, ${hhmm(ms, lieu.tz)}</span>
    <button type="button" onClick=${() => simuler(null)} className="min-h-11 shrink-0 rounded-full border border-nuit/50 px-4 font-semibold">Quitter le test</button>
  </div>`;
}
