// Onglet Mitsvot : les sept derniers jours, la grenade du mois, la liste à cocher et l'historique.

import { html, Fragment, useState, useMemo, useRef, useEffect, cx } from '../composants/base.js';
import { Grenade, PetiteGrenade, PLEINE } from '../composants/Grenade.js';
import { Etoile } from '../composants/Etoile.js';
import { Particules } from '../composants/Particules.js';
import { Feuille } from '../composants/Feuille.js';
import { HistoriqueMitsvot } from '../composants/HistoriqueMitsvot.js';
import { IconeCoche, IconeSuite, IconeListe, IconeEtoile } from '../composants/Icones.js';
import { ChoixMitsvot } from './ChoixMitsvot.js';
import { MOMENTS } from '../donnees/mitsvot.js';
import { FETES } from '../donnees/fetes.js';
import { cle, dateCivile, jourSemaine, estJourSaint } from '../logique/calendrier.js';
import { hhmm } from '../logique/zmanim.js';
import { jourCivil, jourDePriere, blocSaint } from '../logique/journee.js';
import { mitsvotDuJour, mitsvotDuCalendrier, bilan, joursDuMois, grains } from '../logique/mitsvot.js';
import { riteDuTexte } from '../logique/lecture.js';
import { dateFr, majuscule, nbMitsvot, JOURS, MOIS } from '../logique/dates.js';
import { useHorloge, maintenant } from '../logique/horloge.js';
import { parachaAPreparer, jourDeLaParacha } from '../logique/etude.js';

export function Mitsvot({ profil, histoire, liste, changerListe, cocher, ouvrirExtrait, ouvrirFete, allerAuSiddour, ouvrirEtude, ouvrirParcours }) {
  const ms = useHorloge();
  const lieu = profil.ville;
  const rite = riteDuTexte(profil);
  const minute = Math.floor(ms / 60000);
  const aujourdhui = jourDePriere(ms, lieu);
  const [choisi, setChoisi] = useState(null); // jour passé que l'on regarde ; null : aujourd'hui
  const [choix, setChoix] = useState(false); // la liste est en train d'être modifiée
  const [fiche, setFiche] = useState(null);
  const haut = useRef(null);
  useEffect(() => { setChoisi(null); }, [aujourdhui]);
  const bloc = useMemo(() => blocSaint(ms, lieu), [minute, lieu]);

  if (bloc.enCours) return html`<${Repos} bloc=${bloc} lieu=${lieu} />`;
  if (!liste) return html`<${ChoixMitsvot} profil=${profil} liste=${null} valider=${changerListe} />`;

  const n = choisi ?? aujourdhui;
  const du = histoire[cle(n)] ?? {};
  const deplacer = (jour) => { setChoisi(jour === aujourdhui ? null : jour); };
  const montrer = (jour) => { deplacer(jour); haut.current?.scrollIntoView({ block: 'start' }); };

  return html`<div ref=${haut} className="ecran-siddour relative mx-auto w-full max-w-[480px] px-4 pb-10">
    <header className="flex items-start justify-between gap-3">
      <div><h1 className="titre text-[30px] text-or-clair">MITSVOT</h1>
        <p className="mt-1 text-[16px] leading-snug text-sable">${majuscule(dateFr(n))}${choisi === null && jourCivil(ms, lieu) !== aujourdhui && ', jusqu’à l’aube'}</p></div>
      <div className="-mr-1 flex flex-none gap-1">
        <button type="button" onClick=${ouvrirParcours} className="flex min-h-12 min-w-[60px] flex-col items-center justify-center gap-0.5 text-or-clair"><${IconeEtoile} /><span className="text-[13px] font-semibold leading-none">Parcours</span></button>
        <button type="button" onClick=${() => setChoix(true)} className="flex min-h-12 min-w-14 flex-col items-center justify-center gap-0.5 text-or-clair"><${IconeListe} /><span className="text-[13px] font-semibold leading-none">Ma liste</span></button></div>
    </header>

    <${Bande} ...${{ aujourdhui, n, histoire, liste, lieu, rite, choisir: deplacer }} />
    <${Jour} key=${n} ...${{ n, ms: choisi === null ? ms : null, minute, du, histoire, liste, lieu, rite, cocher, setFiche, modifier: () => setChoix(true), revenir: choisi === null ? null : () => deplacer(aujourdhui) }} />
    <${HistoriqueMitsvot} ...${{ aujourdhui, histoire, liste, lieu, rite, montrer }} />
    <p className="mt-9 px-2 text-center font-titre text-[21px] leading-[1.35] text-or-clair text-balance">« Même les plus vides sont pleins de mitsvot, comme une grenade. »</p>
    <p className="mt-1.5 text-center text-[15px] text-sable">Talmud, Bérakhot 57a</p>

    ${fiche && html`<${FicheMitsva} m=${fiche} fermer=${() => setFiche(null)} ouvrirExtrait=${ouvrirExtrait} ouvrirFete=${ouvrirFete} allerAuSiddour=${allerAuSiddour} ouvrirEtude=${ouvrirEtude} profil=${profil}
      retirer=${liste.suivies.includes(fiche.id) && (() => { changerListe({ ...liste, suivies: liste.suivies.filter((x) => x !== fiche.id) }); setFiche(null); })} />`}
    ${choix && html`<${ChoixMitsvot} profil=${profil} liste=${liste} valider=${(l) => { changerListe(l); setChoix(false); }} fermer=${() => setChoix(false)} />`}
  </div>`;
}

/* ---------- Les sept derniers jours ---------- */

const INITIALES = ['D', 'L', 'M', 'M', 'J', 'V', 'C'];
const TOUR = 2 * Math.PI * 17;

function Bande({ aujourdhui, n, histoire, liste, lieu, rite, choisir }) {
  const jours = Array.from({ length: 7 }, (_, i) => aujourdhui - 6 + i);
  return html`<ol className="bande">${jours.map((j) => {
    const { faites, total } = bilan(j, histoire[cle(j)] ?? {}, liste, lieu, rite);
    const plein = total > 0 && faites >= total;
    const nom = j === aujourdhui ? 'Aujourd’hui' : majuscule(dateFr(j));
    return html`<li key=${j}><button type="button" onClick=${() => choisir(j)} aria-current=${j === n ? 'date' : undefined} className=${cx('bande-jour', j === n && 'bande-actif')}>
      <span className="sr-only">${nom} : ${faites} sur ${total}</span>
      <span aria-hidden="true" className=${cx('text-[14px] font-semibold leading-none', estJourSaint(j, lieu.israel) ? 'text-or-clair' : 'text-sable')}>${INITIALES[jourSemaine(j)]}</span>
      <span aria-hidden="true" className="bande-rond">
        <svg viewBox="0 0 42 42" className="absolute inset-0">
          <circle cx="21" cy="21" r="17" fill=${plein ? '#C9A227' : 'none'} stroke="#C9A227" strokeOpacity=${plein ? 1 : 0.28} strokeWidth="2.6" />
          ${!plein && faites > 0 && html`<circle cx="21" cy="21" r="17" fill="none" stroke="#EBD08A" strokeWidth="3" strokeLinecap="round" strokeDasharray=${`${(TOUR * faites) / total} ${TOUR}`} transform="rotate(-90 21 21)" className="bande-arc" />`}
        </svg>
        <span className=${cx('absolute inset-0 grid place-items-center text-[16px] font-semibold tabular-nums', plein && 'text-nuit')}>${dateCivile(j).j}</span>
      </span></button></li>`;
  })}</ol>`;
}

/* ---------- La journée ---------- */

function Jour({ n, ms, minute, du, histoire, liste, lieu, rite, cocher, setFiche, modifier, revenir }) {
  const jour = useMemo(() => ({ suivies: mitsvotDuJour(n, ms, liste, lieu, rite), calendrier: mitsvotDuCalendrier(n, lieu) }), [n, minute, liste, lieu, rite]);
  const { faites, total } = bilan(n, du, liste, lieu, rite);
  const { a, m } = dateCivile(n);
  const duMois = useMemo(() => grains(histoire, joursDuMois(a, m)), [histoire, a, m]);
  const rang = Math.max(0, Math.ceil(duMois / PLEINE) - 1); // grenades déjà pleines avant celle-ci
  const nouveau = useAugmente(duMois);
  const complet = total > 0 && faites >= total;
  const fete = useAugmente(complet ? 1 : 0, 2600);
  const mois = MOIS[m - 1];
  const ici = ms !== null;
  // Au-delà de six, de petits titres aident à s'y retrouver
  const groupes = jour.suivies.length > 6
    ? [...MOMENTS.map(([id, titre]) => ({ titre, l: jour.suivies.filter((x) => x.moment === id) })), { titre: 'Les tiennes', l: jour.suivies.filter((x) => x.perso) }].filter((g) => g.l.length)
    : [{ l: [...MOMENTS.flatMap(([id]) => jour.suivies.filter((x) => x.moment === id)), ...jour.suivies.filter((x) => x.perso)] }];
  const ligne = (x) => html`<${Ligne} key=${x.id} m=${x} faite=${Boolean(du[x.id])} cocher=${() => cocher(n, x.id, !ici)} ouvrir=${() => setFiche(x)} />`;

  return html`<${Fragment}>
    <section className="carte relative mt-4 flex items-center gap-4 py-4 pl-4 pr-5" aria-label="Où tu en es">
      ${fete && html`<${Particules} mode="eclat" nombre=${70} className="z-10" />`}
      <${Grenade} taille=${128} allumes=${duMois - rang * PLEINE} nouveau=${nouveau} fete=${fete} className="-my-1 shrink-0" />
      <div className="min-w-0 flex-1">
        ${faites === 0
          ? html`<p className="font-titre text-[25px] leading-[1.15]">${ici ? (total ? `${majuscule(nbMitsvot(total))} t’attend${total > 1 ? 'ent' : ''}` : 'Belle journée') : 'Rien de noté ce jour-là'}</p>`
          : html`<p className="font-titre text-[36px] leading-none">${faites} <span className="text-[25px] text-sable">sur ${total}</span></p>
            <p className="mt-1 text-[16px] leading-snug">${complet ? (ici ? 'Ta liste est faite, kol hakavod !' : 'Liste faite ce jour-là') : (ici ? 'aujourd’hui' : 'ce jour-là')}</p>`}
        <p className="mt-2.5 border-t border-or/20 pt-2.5 text-[15px] leading-snug text-sable">${duMois === 0 ? 'Chaque mitsva allume un grain de ta grenade.' : `${duMois} grain${duMois > 1 ? 's' : ''} en ${mois}`}</p>
        ${rang > 0 && html`<p className="mt-1.5 flex items-center gap-1" aria-label=${`${rang} grenade${rang > 1 ? 's' : ''} pleine${rang > 1 ? 's' : ''}`}>${Array.from({ length: Math.min(rang, 6) }, (_, i) => html`<${PetiteGrenade} key=${i} />`)}</p>`}
      </div>
    </section>

    ${revenir && html`<button type="button" onClick=${revenir} className="bouton-texte">Revenir à aujourd’hui</button>`}

    ${jour.calendrier.length > 0 && html`<section className="carte carte-active mt-4 pb-1 pl-4 pr-2 pt-4"><h2 className="pl-1 font-titre text-[23px] leading-tight text-or-clair">${ici ? 'Aujourd’hui en plus' : 'Ce jour-là en plus'}</h2>
      <ul>${jour.calendrier.map(ligne)}</ul></section>`}

    ${groupes.map((g, i) => html`<section key=${g.titre ?? i} className="mt-4">
      ${g.titre && html`<h2 className="mb-2 mt-7 font-titre text-[23px] leading-tight text-or-clair">${g.titre}</h2>`}
      ${g.l.length > 0 && html`<ul className="carte py-1 pl-4 pr-2">${g.l.map(ligne)}</ul>`}</section>`)}
    ${jour.suivies.length === 0 && html`<p className="mt-6 text-center text-[17px] leading-snug text-sable">${liste.suivies.length ? 'Rien de ta liste ne se fait ce jour-là.' : 'Ta liste est vide pour l’instant.'}</p>`}
    <button type="button" onClick=${modifier} className="bouton-ligne mt-4 w-full">Ajouter ou retirer une mitsva</button>
  <//>`;
}

/** Vrai un court instant quand ce nombre vient d'augmenter, pour animer ce qui s'allume */
function useAugmente(valeur, duree = 900) {
  const avant = useRef(valeur);
  const [vrai, setVrai] = useState(false);
  useEffect(() => {
    const plus = valeur > avant.current;
    avant.current = valeur;
    if (!plus) { setVrai(false); return undefined; }
    setVrai(true);
    const t = setTimeout(() => setVrai(false), duree);
    return () => clearTimeout(t);
  }, [valeur]);
  return vrai;
}

function Ligne({ m, faite, cocher, ouvrir }) {
  return html`<li className="mitsva">
    <button type="button" aria-pressed=${faite} onClick=${cocher} className=${cx('mitsva-coche', faite && 'faite-oui')}>
      <span className="faite-rond" aria-hidden="true">${faite && html`<${IconeCoche} taille=${20} className="coche" />`}</span>
      <span className="min-w-0 flex-1"><span className="block text-[18px] font-semibold leading-tight">${m.nom}</span>
        ${m.detail && html`<span className="mt-0.5 block text-[15px] leading-tight text-sable">${m.detail}</span>`}</span>
    </button>
    <button type="button" onClick=${ouvrir} aria-label=${`En savoir plus : ${m.nom}`} className="bouton-icone text-cendre"><${IconeSuite} taille=${22} /></button>
  </li>`;
}

/* ---------- Explication d'une mitsva ---------- */

function FicheMitsva({ m, fermer, profil, ouvrirExtrait, ouvrirFete, allerAuSiddour, ouvrirEtude, retirer }) {
  const [sur, setSur] = useState(false);
  const fete = m.fiche && FETES[m.fiche];
  const lire = () => {
    fermer();
    const n = jourDePriere(maintenant(), profil.ville);
    if (m.lien.vue) allerAuSiddour(m.lien.vue);
    else if (m.lien.etude === 'paracha') ouvrirEtude({ page: 'paracha', ...parachaAPreparer(jourDeLaParacha(maintenant(), profil.ville), profil.ville.israel) });
    else if (m.lien.etude) ouvrirEtude({ page: m.lien.etude, n });
    else ouvrirExtrait({ priere: m.lien.priere, id: m.lien.id, ...(m.lien.bloc && { bloc: m.lien.bloc }) });
  };
  return html`<${Feuille} onglet titre=${m.nom} fermer=${fermer}>
    ${m.he && html`<p lang="he" dir="rtl" className="mt-1 text-center font-titre text-[34px] leading-tight text-or-clair">${m.he}</p>`}
    <p className="mt-3 text-[17px] leading-relaxed">${m.texte ?? 'Une habitude que tu as ajoutée à ta liste.'}</p>
    <div className="mt-5 flex flex-col gap-3">
      ${m.lien && html`<button type="button" onClick=${lire} className="bouton-or">${m.lien.titre}</button>`}
      ${fete && html`<button type="button" onClick=${() => { fermer(); ouvrirFete(m.fiche); }} className="bouton-ligne">En savoir plus sur ${fete.nom}</button>`}
      ${retirer && (sur
        ? html`<p className="mt-1 text-center text-[16px] leading-snug text-sable">Ce que tu as déjà coché reste dans ton historique.</p>
            <button type="button" onClick=${retirer} className="bouton-ligne">Retirer de ma liste</button>`
        : html`<button type="button" onClick=${() => setSur(true)} className="bouton-texte">Retirer de ma liste</button>`)}
    </div>
  <//>`;
}

/* ---------- Chabbat et fêtes ---------- */

function Repos({ bloc, lieu }) {
  const kippour = bloc.ids.includes('kippour');
  return html`<div className="mx-auto flex max-w-[480px] flex-1 flex-col items-center justify-center px-8 py-14 text-center">
    <div className="lueur"><${Etoile} taille=${168} pleine /></div>
    <h1 className="mt-9 font-titre text-[36px] leading-tight text-or-clair">${bloc.souhait}</h1>
    <p className="mt-2 max-w-[20rem] text-[18px] leading-snug">Rien à cocher ${kippour ? 'pendant Kippour' : (bloc.fete ? 'pendant la fête' : 'pendant Chabbat')}.</p>
    <p className="mt-2 max-w-[20rem] text-balance text-[16px] leading-snug text-sable">Tu pourras tout noter après la havdala, ${JOURS[jourSemaine(bloc.dernier)]} à ${hhmm(bloc.fin, lieu.tz)}.</p>
  </div>`;
}
