// Quelle bérakha pour cet aliment ? Une recherche, une réponse avant et après, et la liste complète.

import { html, useState, useMemo, useDeferredValue } from '../composants/base.js';
import { Feuille } from '../composants/Feuille.js';
import { IconeLoupe, IconeSuite } from '../composants/Icones.js';
import { chercherAliment, reponse, TOUS, AVANT, APRES } from '../logique/aliments.js';
import { jeuneProche, jourHebraique, estPessah } from '../logique/journee.js';
import { finDuHamets } from '../logique/fetes.js';
import { hhmm } from '../logique/zmanim.js';
import { ALIMENTS } from '../donnees/aliments.js';

const EXEMPLES = ['Avocat', 'Riz', 'Pizza', 'Banane', 'Houmous', 'Chocolat'];
const EXEMPLES_PESSAH = ['Matsa', 'Avocat', 'Banane', 'Pomme de terre', 'Œuf', 'Poisson'];
export const enBref = (a, rite, pessah) => { const r = reponse(a, rite, pessah); return `${AVANT[r.avant]}${r.apres ? `, puis ${APRES[r.apres].nom}` : ''}`; };

/** Ce qui change aujourd'hui avant même de chercher : un jeûne, la veille de Pessa'h, Pessa'h. null les autres jours. */
function avisDuJour(ms, lieu, rite) {
  const jeune = jeuneProche(ms, lieu);
  const jour = jourHebraique(ms, lieu);
  if (jeune?.enCours) return `${jeune.nom} : on ne mange pas et on ne boit pas avant ${hhmm(jeune.fin, lieu.tz)}.`;
  if (estPessah(jour, lieu.israel)) return `Pessa’h : pas de ’hamets. Ni pain, ni pâtes, ni gâteau, ni bière, sauf ce qui est cacher pour Pessa’h. ${rite === 'ashkenaze' ? 'Les Ashkénazes ne mangent pas non plus de riz, de maïs ni de légumes secs.' : 'Pour le riz et les légumes secs, suis l’usage de ta famille.'}`;
  if (!estPessah(jour + 1, lieu.israel)) return null;
  const { manger } = finDuHamets(jour, lieu);
  return ms < manger ? `Veille de Pessa’h : dernière bouchée de ’hamets avant ${hhmm(manger, lieu.tz)}. Pas de matsa avant le Séder.` : 'Veille de Pessa’h : plus de ’hamets, et pas de matsa avant le Séder.';
}

/** lieu et ms : un jour de jeûne ou à Pessa'h, la réponse change */
export function Aliments({ rite, textes, lieu, ms, ouvrirExtrait, demandeDepart = '' }) {
  const [saisie, setSaisie] = useState(demandeDepart);
  const demande = useDeferredValue(saisie);
  const [choisi, setChoisi] = useState(null);
  const [tout, setTout] = useState(false);
  const trouves = useMemo(() => chercherAliment(demande), [demande]);
  const vide = demande.trim().length < 2;
  const pessah = estPessah(jourHebraique(ms, lieu), lieu.israel);
  const avis = avisDuJour(ms, lieu, rite);
  const prendre = (nom) => { document.activeElement?.blur?.(); setChoisi(TOUS.find((a) => a.nom === nom)); };
  // Le clavier cache le bas de l'écran : la carte remonte en haut, pour garder les réponses sous les yeux
  const remonter = (e) => { const carte = e.currentTarget.closest('section'); setTimeout(() => carte.scrollIntoView({ block: 'start', behavior: 'smooth' }), 280); };
  return html`<section className="carte carte-active mt-5 scroll-mt-3 px-5 pb-4 pt-5">
    <h2 className="font-titre text-[26px] leading-tight">Tu manges quoi ?</h2>
    <p className="mt-0.5 text-[16px] leading-snug text-sable">Écris un aliment, tu auras sa bénédiction, avant et après.</p>
    ${avis && html`<p className="passage-du !mb-0 !mt-3 !max-w-none">${avis}</p>`}
    <label className="champ mt-3.5 flex items-center gap-3"><${IconeLoupe} className="shrink-0 text-or-clair" /><span className="sr-only">Chercher un aliment</span>
      <input id="aliment" type="search" enterKeyHint="search" value=${saisie} onFocus=${remonter} onChange=${(e) => setSaisie(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && trouves[0]) prendre(trouves[0].nom); }} placeholder="Avocat, pizza, riz…"
        autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck="false" className="w-full min-w-0 bg-transparent py-3.5 text-[17px] outline-none placeholder:text-cendre" /></label>
    ${vide && html`<div className="mt-3.5 flex flex-wrap gap-2">${(pessah ? EXEMPLES_PESSAH : EXEMPLES).map((x) => html`<button key=${x} type="button" onClick=${() => prendre(x)} className="pastille">${x}</button>`)}</div>`}
    ${!vide && html`<ul className="mt-1.5" aria-live="polite">${trouves.map((a) => html`<${LigneAliment} key=${a.nom} a=${a} rite=${rite} pessah=${pessah} surClic=${() => prendre(a.nom)} />`)}
      ${!trouves.length && html`<li className="py-3"><p className="text-[17px] leading-snug">Pas dans la liste.</p><${Guide} /></li>`}</ul>`}
    <button type="button" onClick=${() => setTout(true)} className="bouton-texte !mt-1.5">Voir les ${TOUS.length} aliments</button>
    ${tout && html`<${Feuille} onglet haute titre="Tous les aliments" fermer=${() => setTout(false)}><${Liste} rite=${rite} pessah=${pessah} prendre=${(nom) => { setTout(false); prendre(nom); }} /><//>`}
    ${choisi && html`<${FicheAliment} a=${choisi} rite=${rite} pessah=${pessah} textes=${textes} ouvrirExtrait=${ouvrirExtrait} fermer=${() => setChoisi(null)} />`}
  </section>`;
}

export function LigneAliment({ a, rite, pessah, surClic }) {
  return html`<li><button type="button" onClick=${surClic} className="berakha !min-h-[58px]">
    <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-tight">${a.nom}</span><span className="mt-0.5 block text-[15px] leading-tight text-sable">${enBref(a, rite, pessah)}</span></span>
    <${IconeSuite} taille=${20} className="shrink-0 text-or-clair" /></button></li>`;
}

function Liste({ rite, pessah, prendre }) {
  return ALIMENTS.map((g) => html`<section key=${g.nom} className="mt-4 first:mt-0"><h3 className="sticky top-0 z-10 bg-[#17140E] py-2 font-titre text-[21px] leading-tight text-or-clair">${g.nom}</h3>
    <ul>${g.liste.map(([nom]) => html`<${LigneAliment} key=${nom} a=${TOUS.find((x) => x.nom === nom)} rite=${rite} pessah=${pessah} surClic=${() => prendre(nom)} />`)}</ul></section>`);
}

/** Pour trouver seul la bénédiction d'un aliment qui n'est pas dans la liste */
const Guide = () => html`<ol className="mt-2 text-[16px] leading-snug text-sable">
  ${[['C’est du pain ?', 'Hamotsi'], ['C’est fait avec du blé, de l’orge, de l’avoine, du seigle, de l’épeautre ou du riz ?', 'Mézonot'], ['C’est le fruit d’un arbre ?', 'Haéts'], ['Ça pousse de la terre ?', 'Haadama'], ['Tout le reste', 'Chéhakol']].map(([q, r]) => html`<li key=${r} className="flex items-baseline justify-between gap-3 border-b border-ivoire/10 py-1.5 last:border-0"><span>${q}</span><strong className="shrink-0 text-or-clair">${r}</strong></li>`)}</ol>
  <p className="mt-2 text-[15px] leading-snug text-cendre">Si tu n’arrives pas à savoir, Chéhakol est valable pour tout. Puis demande à ton rabbin pour la prochaine fois.</p>`;

export function FicheAliment({ a, rite, pessah, textes, ouvrirExtrait, fermer }) {
  const r = reponse(a, rite, pessah);
  const avant = textes?.sections.find((s) => s.id === r.avant);
  const apres = r.apres && APRES[r.apres];
  const court = r.apres === 'bn' && textes?.sections.find((s) => s.id === 'bore-nefachot');
  const boisson = a.categorie === 'Boissons';
  const lire = (id, choix) => { fermer(); ouvrirExtrait({ priere: 'berakhot', id, ...(choix ? { choix } : {}) }); };
  return html`<${Feuille} onglet haute titre=${a.nom} fermer=${fermer}>
    <${Bloc} quand=${boisson ? 'Avant de boire' : 'Avant de manger'} nom=${AVANT[r.avant]} he=${avant?.he}>
      ${r.avant === 'pain' && html`<p className="mb-2 text-[15px] leading-snug text-sable">D’abord, lave-toi les mains avec la bénédiction.</p>`}
      ${avant && html`<${Texte} s=${avant} />`}<//>
    <${Bloc} quand=${boisson ? 'Après avoir bu' : 'Après avoir mangé'} nom=${apres ? apres.nom : 'Rien à dire'}>
      ${court && html`<${Texte} s=${court} />`}
      ${apres && !court && html`<button type="button" onClick=${() => lire(apres.id, apres.choix)} className="bouton-ligne mt-1 w-full">Ouvrir ${apres.nom}</button>`}
      ${apres && html`<p className="mt-2.5 text-[15px] leading-snug text-cendre">${boisson || r.apres === 'av' ? 'Si tu as bu au moins 8,6 cl, presque d’un trait.' : 'Si tu as mangé au moins un kazayit, environ 27 g, en quelques minutes.'}</p>`}<//>
    ${r.note && html`<p className="mt-4 text-[16px] leading-snug">${r.note}</p>`}
    ${r.partage && html`<div className="passage-du !mt-4 !max-w-none !text-left"><p className="font-semibold">Les avis sont partagés</p><p className="mt-0.5 text-ivoire">${r.partage}</p></div>`}
    ${r.autre && html`<p className="mt-4 text-[16px] leading-snug text-sable">${r.autre.chez} : <span className="text-ivoire">${AVANT[r.autre.avant]}${r.autre.apres ? `, puis ${APRES[r.autre.apres].nom}` : ''}</span>.${r.autre.note ? ` ${r.autre.note}` : ''}</p>`}
    <p className="mt-4 text-[14px] leading-snug text-cendre">À table, après Hamotsi, le pain couvre presque tout le repas. Cette liste doit encore être relue par un rabbin.</p>
  <//>`;
}

function Bloc({ quand, nom, he, children }) {
  return html`<section className="carte mt-3 px-5 py-4"><p className="text-[15px] leading-tight text-sable">${quand}</p>
    <div className="mb-2 mt-0.5 flex items-baseline justify-between gap-3"><h3 className="font-titre text-[27px] leading-tight text-or-clair">${nom}</h3>${he && html`<span lang="he" dir="rtl" className="font-titre text-[20px] text-or">${he}</span>`}</div>
    ${children}</section>`;
}

/** Le texte de la bénédiction, d'un seul tenant */
function Texte({ s }) {
  const l = s.blocs.filter((b) => b.he && !b.si);
  return html`<p lang="he" dir="rtl" className="font-hebreu text-[23px] leading-[1.55]">${l.map((b) => b.he).join(' ')}</p>
    <p className="mt-1.5 text-[17px] font-medium leading-snug text-or-clair">${l.map((b) => b.ph).join(' ')}</p>
    <p className="mt-1.5 text-[16px] leading-snug text-sable">${l.map((b) => b.fr).join(' ')}</p>`;
}
