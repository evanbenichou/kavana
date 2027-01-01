// Recherche plein écran : prières, Bérakhot, aliments, psaumes, livres et parachiot.

import { html, useState, useEffect, useMemo, useRef, useDeferredValue } from '../composants/base.js';
import { IconeLoupe, IconeFermer } from '../composants/Icones.js';
import { IDEES_RECHERCHE } from '../donnees/textes.js';
import { NOMS } from '../logique/journee.js';
import { preparerRecherche, chercher, motsCherches, plier, racine } from '../logique/recherche.js';
import { chercherAliment } from '../logique/aliments.js';
import { chercherEtude } from '../logique/chercher-etude.js';
import { LigneAliment, FicheAliment } from './Aliments.js';
import { chargerTexte } from '../logique/lecture.js';
import { useRetour } from '../logique/retour.js';

const enListe = (lieux) => {
  const noms = [...new Set(lieux.map((l) => (l.priere === 'berakhot' ? 'Bérakhot' : NOMS[l.priere])))];
  return noms.length > 1 ? `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}` : noms[0];
};

/** priere : prière du moment, choisie en premier quand un passage existe dans plusieurs offices. pessah : la matsa prend la place du pain. */
export function Recherche({ rite, priere, pessah, ouvrirExtrait, ouvrirEtude, fermer }) {
  const [saisie, setSaisie] = useState('');
  const demande = useDeferredValue(saisie); // la frappe reste fluide, les résultats suivent
  const [index, setIndex] = useState(null);
  const [erreur, setErreur] = useState(false);
  const champ = useRef(null);
  const [aliment, setAliment] = useState(null);
  const [textes, setTextes] = useState(null); // les Bérakhot, pour la fiche d'un aliment
  useEffect(() => { let actif = true; chargerTexte('berakhot', rite).then((x) => actif && setTextes(x), () => {}); return () => { actif = false; }; }, [rite]);
  useRetour(true, fermer);
  useEffect(() => { champ.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    let actif = true;
    preparerRecherche(rite).then((i) => actif && setIndex(i), () => actif && setErreur(true));
    return () => { actif = false; };
  }, [rite]);

  const ouvrir = (lieux) => {
    document.activeElement?.blur?.(); // range le clavier
    const l = lieux.find((x) => x.priere === priere) ?? lieux[0];
    ouvrirExtrait({ priere: l.priere, id: l.id, bloc: l.bloc });
  };

  const vide = demande.trim().length < 2;
  const trouve = useMemo(() => (index && !vide ? chercher(index, demande) : null), [index, demande]);
  const mots = useMemo(() => motsCherches(demande), [demande]);
  const aliments = useMemo(() => (vide ? [] : chercherAliment(demande, 4)), [demande]);
  const etude = useMemo(() => (vide ? [] : chercherEtude(demande, 6)), [demande]);
  const resultats = useMemo(() => trouve?.passages.map((p) => html`<li key=${p.nu}><button type="button" onClick=${() => ouvrir(p.lieux)} className="carte block w-full px-4 py-3.5 text-left">
    <${Apercu} p=${p} mots=${mots} demande=${demande} />
    <span className="mt-2 block text-[14px] leading-tight text-sable">${p.lieux[0].titre}${p.lieux[0].priere !== 'berakhot' || p.lieux.length > 1 ? `, ${enListe(p.lieux)}` : ''}</span></button></li>`), [trouve]);
  const rien = trouve && !trouve.titres.length && !trouve.passages.length && !aliments.length && !etude.length;

  return html`<div className="lecteur flex flex-col" role="dialog" aria-modal="true" aria-label="Recherche"
    onKeyDown=${(e) => { if (e.key === 'Escape') fermer(); }}>
    <header className="mx-auto flex w-full max-w-[512px] items-center gap-1.5 px-4 pb-3 pt-[calc(max(4px,var(--haut))+10px)]">
      <label className="champ flex min-w-0 flex-1 items-center gap-3"><${IconeLoupe} className="shrink-0 text-or-clair" /><span className="sr-only">Chercher dans Kavana</span>
        <input ref=${champ} id="recherche" type="search" enterKeyHint="search" value=${saisie} onChange=${(e) => setSaisie(e.target.value)} placeholder="Une prière, un aliment…"
          autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck="false" className="w-full min-w-0 bg-transparent py-3.5 text-[17px] outline-none placeholder:text-cendre" />
      </label>
      <button type="button" onClick=${fermer} className="bouton-icone" aria-label="Fermer la recherche"><${IconeFermer} /></button>
    </header>
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(28px,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[480px]">
        ${erreur && html`<p className="mt-6 text-[17px] leading-snug text-sable">Les textes n’ont pas pu se charger. Vérifie ta connexion, puis rouvre la recherche.</p>`}
        ${vide && !erreur && html`<p className="mt-3 text-[16px] leading-snug text-sable">Une prière, un aliment, un psaume, un livre, une paracha. En français, en phonétique ou en hébreu : les accents ne comptent pas.</p>
          <div className="mt-4 flex flex-wrap gap-2.5">${IDEES_RECHERCHE.map((x) => html`<button key=${x} type="button" onClick=${() => setSaisie(x)} className="pastille">${x}</button>`)}</div>`}
        ${!vide && !index && !erreur && html`<p className="mt-6 text-[17px] text-sable" role="status">Chargement des textes…</p>`}
        ${rien && html`<p className="mt-6 text-[17px] leading-snug">Rien pour « ${demande.trim()} ».</p>
          <p className="mt-1 text-[16px] leading-snug text-sable">Essaie un mot plus court, ou une autre façon de l’écrire.</p>`}
        ${etude.length > 0 && html`<section className="mt-3"><h2 className="font-titre text-[23px] leading-tight text-or-clair">Téhilim et étude</h2>
          <ul className="mt-1">${etude.map((x) => html`<li key=${x.cle}><button type="button" onClick=${() => { document.activeElement?.blur?.(); ouvrirEtude(x.page); }} className="berakha">
            <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-tight">${x.nom}</span><span className="mt-0.5 block text-[15px] leading-tight text-sable">${x.quoi}</span></span>
            <span lang="he" dir="rtl" className="berakha-he">${x.he}</span></button></li>`)}</ul></section>`}
        ${aliments.length > 0 && html`<section className="mt-6 first:mt-3"><h2 className="font-titre text-[23px] leading-tight text-or-clair">Quelle bérakha ?</h2>
          <ul className="mt-1">${aliments.map((a) => html`<${LigneAliment} key=${a.nom} a=${a} rite=${rite} pessah=${pessah} surClic=${() => { document.activeElement?.blur?.(); setAliment(a); }} />`)}</ul></section>`}
        ${trouve?.titres.length > 0 && html`<section className="mt-6 first:mt-3"><h2 className="font-titre text-[23px] leading-tight text-or-clair">Prières et bénédictions</h2>
          <ul className="mt-1">${trouve.titres.slice(0, 12).map((t) => html`<li key=${`${t.priere}/${t.id}`}><button type="button" onClick=${() => ouvrir(t.lieux ?? [t])} className="berakha">
            <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-tight">${t.titre}</span>
              <span className="mt-0.5 block text-[15px] leading-tight text-sable">${t.priere === 'berakhot' ? t.nom : enListe(t.lieux ?? [t])}</span></span>
            <span lang="he" dir="rtl" className="berakha-he">${t.he}</span></button></li>`)}</ul></section>`}
        ${trouve?.passages.length > 0 && html`<section className="mt-8"><h2 className="font-titre text-[23px] leading-tight text-or-clair">Dans les textes</h2>
          <ul className="mt-2 flex flex-col gap-2.5">${resultats}</ul>
          ${trouve.reste > 0 && html`<p className="mt-4 text-center text-[16px] text-sable">Et ${trouve.reste} autre${trouve.reste > 1 ? 's' : ''} passage${trouve.reste > 1 ? 's' : ''}. Ajoute un mot pour préciser.</p>`}</section>`}
      </div>
    </div>
    ${aliment && html`<${FicheAliment} a=${aliment} rite=${rite} pessah=${pessah} textes=${textes} ouvrirExtrait=${ouvrirExtrait} fermer=${() => setAliment(null)} />`}
  </div>`;
}

const consonnes = (t) => t.normalize('NFD').replace(/[^\u05D0-\u05EA]/g, '');

/** Le passage trouvé, avec les mots cherchés en or. Un long passage est coupé autour du premier mot trouvé. */
function Apercu({ p, mots, demande }) {
  const he = consonnes(demande);
  const correspond = he ? (x) => consonnes(x).includes(he) : (x) => plier(x).trim().split(' ').some((y) => mots.some((m) => y.startsWith(racine(m)) || (m.length > 3 && y.includes(m))));
  // Seul le mot passe en or, pas la ponctuation qui le suit
  const mot = (x, i) => {
    if (!correspond(x)) return html`<span key=${i}>${x} </span>`;
    const [, avant, coeur, apres] = x.match(/^([^\p{L}]*)(.*?)([^\p{L}\p{M}]*)$/su);
    return html`<span key=${i}>${avant}<span className="trouve">${coeur}</span>${apres} </span>`;
  };
  const ligne = (texte, max) => {
    const l = texte.split(' ');
    const premier = Math.max(0, l.findIndex(correspond));
    const debut = l.length <= max ? 0 : Math.max(0, Math.min(premier - 4, l.length - max));
    return html`${debut > 0 && '… '}${l.slice(debut, debut + max).map(mot)}${debut + max < l.length && '…'}`;
  };
  if (he) return html`<span lang="he" dir="rtl" className="block font-hebreu text-[21px] leading-[1.6]">${ligne(p.he, 16)}</span><span className="mt-1 block text-[15px] leading-snug text-sable">${ligne(p.fr, 18)}</span>`;
  return html`<span className="block text-[16px] leading-snug">${ligne(p.fr, 24)}</span><span className="mt-1 block text-[15px] leading-snug text-or/80">${ligne(p.ph, 14)}</span>`;
}
