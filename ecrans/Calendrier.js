// Onglet Calendrier : le mois, la liste de ce qui vient (fêtes, jeûnes, hilloulot, dates), et les dates à retenir.

import { html, useState, useMemo, useRef, cx } from '../composants/base.js';
import { SegmentsOnglet } from '../composants/Champs.js';
import { Feuille } from '../composants/Feuille.js';
import { ListeHoraires } from '../composants/ListeHoraires.js';
import { IconeRetour, IconeSuite, IconeChevron, IconeBougies, IconeFlamme, IconeCroissant, IconeCoche } from '../composants/Icones.js';
import { MesDates, DetailDate } from './MesDates.js';
import { FETES } from '../donnees/fetes.js';
import {
  dateCivile, jourSemaine, versHebreu, fetesDuJour, journeesDIsrael, estJourSaint, omer, enLettres, NOMS_MOIS,
  dateHebraiqueFr, dateHebraiqueHe, parachaDeLaSemaine, chabbatParticulier,
} from '../logique/calendrier.js';
import { hhmm } from '../logique/zmanim.js';
import { jourCivil, blocSaint } from '../logique/journee.js';
import { joursDuMois } from '../logique/mitsvot.js';
import { prochaines, ficheDe, soirDe, horairesDuJour, dansCombien, premierSoir, commenceLeSoir, dureeLongue } from '../logique/fetes.js';
import { datesDuJour } from '../logique/anniversaires.js';
import { aVenir, hilloulotDuJour, FILTRES } from '../logique/liste.js';
import { lireFiltres, ecrireFiltres } from '../logique/stockage.js';
import { dateFr, majuscule, jourRelatif, titreDeDate, JOURS, MOIS } from '../logique/dates.js';
import { useHorloge } from '../logique/horloge.js';

export function Calendrier({ profil, dates, changerDates, vue, changerVue, ouvrirFete, ouvrirExtrait, ouvrirEtude }) {
  const ms = useHorloge();
  const [dateOuverte, setDateOuverte] = useState(null); // une des dates de la personne, regardée de près
  const [hilloula, setHilloula] = useState(null);
  const commun = { ms, lieu: profil.ville, rite: profil.rite, dates, ouvrirFete, ouvrirHilloula: setHilloula, ouvrirDate: setDateOuverte };
  const date = dates.find((d) => d.id === dateOuverte);
  const n = jourCivil(ms, profil.ville);
  return html`<div className="ecran-siddour mx-auto w-full max-w-[480px] px-4 pb-10">
    <h1 className="titre text-[30px] text-or-clair">CALENDRIER</h1>
    <${SegmentsOnglet} nom="Partie du calendrier" options=${[['mois', 'Mois'], ['fetes', 'Liste'], ['dates', 'Mes dates']]} valeur=${vue} surChoix=${changerVue} />
    <div key=${vue} className="fondu">
      ${vue === 'mois' && html`<${Mois} ...${commun} />`}
      ${vue === 'fetes' && html`<${Fetes} ...${commun} />`}
      ${vue === 'dates' && html`<${MesDates} ...${commun} changer=${changerDates} />`}
    </div>
    ${hilloula && html`<${FicheHilloula} h=${hilloula} n=${n} fermer=${() => setHilloula(null)} />`}
    ${date && html`<${DetailDate} ...${{ date, n, lieu: profil.ville, rite: profil.rite, dates, changer: changerDates, ouvrirExtrait, ouvrirEtude }} fermer=${() => setDateOuverte(null)} />`}
  </div>`;
}

/* ---------- Le mois ---------- */

const INITIALES = ['D', 'L', 'M', 'M', 'J', 'V', 'C'];

/** Ce qu'il y a ce jour-là, pour les petits signes de la grille */
function signes(n, israel, dates, rite) {
  const fetes = fetesDuJour(n, israel);
  return {
    fete: fetes.some((f) => f.type === 'yomtov'),
    jour: fetes.some((f) => !['yomtov', 'roch-hodech', 'jeune'].includes(f.type)) || journeesDIsrael(n).length > 0,
    jeune: fetes.some((f) => f.type === 'jeune' || f.id === 'kippour'),
    lune: fetes.some((f) => f.type === 'roch-hodech'),
    perso: datesDuJour(dates, n, rite).length > 0,
  };
}

const NOMS_SIGNES = { fete: 'Jour sans travail', jour: 'Fête ou date', jeune: 'Jeûne', lune: 'Roch ’Hodech', perso: 'Ta date' };

function Signe({ type }) {
  if (type === 'lune') return html`<${IconeCroissant} taille=${11} className="text-or-clair" />`;
  if (type === 'perso') return html`<${IconeFlamme} taille=${11} className="text-or-clair" />`;
  return html`<span className=${`signe signe-${type}`} />`;
}

function Mois({ ms, lieu, rite, dates, ouvrirFete, ouvrirHilloula, ouvrirDate }) {
  const { israel } = lieu;
  const aujourdhui = jourCivil(ms, lieu);
  const ici = dateCivile(aujourdhui);
  const [vu, setVu] = useState(ici.a * 12 + ici.m - 1); // mois affiché, compté depuis l'an 0
  const [choisi, setChoisi] = useState(aujourdhui);
  const a = Math.floor(vu / 12);
  const m = (vu % 12) + 1;
  const jours = useMemo(() => joursDuMois(a, m).map((n) => ({ n, ...signes(n, israel, dates, rite) })), [vu, israel, dates, rite]);
  const auMois = vu === ici.a * 12 + ici.m - 1;
  const carte = useRef(null);
  const toucher = (n) => {
    setChoisi(n);
    // Sur un petit écran, la carte du jour est sous la grille : on la fait venir
    setTimeout(() => carte.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30);
  };

  const aller = (cible) => {
    setVu(cible);
    // Le jour détaillé reste dans le mois affiché : aujourd'hui, ou le premier du mois
    const premier = joursDuMois(Math.floor(cible / 12), (cible % 12) + 1)[0];
    setChoisi(cible === ici.a * 12 + ici.m - 1 ? aujourdhui : premier);
  };
  // Glisser le doigt de côté change de mois
  const doigt = useRef(null);
  const poser = (e) => { const t = e.touches[0]; doigt.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null; };
  const lever = (e) => {
    if (!doigt.current) return;
    const dx = e.changedTouches[0].clientX - doigt.current.x;
    const dy = e.changedTouches[0].clientY - doigt.current.y;
    doigt.current = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) aller(vu + (dx < 0 ? 1 : -1));
  };

  const debut = versHebreu(jours[0].n);
  const fin = versHebreu(jours[jours.length - 1].n);
  const hebreux = debut.annee === fin.annee
    ? `${NOMS_MOIS[debut.mois][0]}${debut.mois === fin.mois ? '' : ` et ${NOMS_MOIS[fin.mois][0]}`} ${fin.annee}`
    : `${NOMS_MOIS[debut.mois][0]} ${debut.annee} et ${NOMS_MOIS[fin.mois][0]} ${fin.annee}`;
  const presents = Object.keys(NOMS_SIGNES).filter((s) => jours.some((j) => j[s]));

  return html`<div>
    <div className="mt-4 flex items-center justify-between gap-2">
      <button type="button" onClick=${() => aller(vu - 1)} aria-label="Mois précédent" className="bouton-icone -ml-2"><${IconeRetour} /></button>
      <div className="text-center" aria-live="polite"><h2 className="font-titre text-[27px] leading-tight">${majuscule(MOIS[m - 1])} ${a}</h2><p className="text-[15px] leading-tight text-sable">${hebreux}</p></div>
      <button type="button" onClick=${() => aller(vu + 1)} aria-label="Mois suivant" className="bouton-icone -mr-2"><${IconeSuite} /></button>
    </div>
    <div className="mt-3 touch-pan-y" onTouchStart=${poser} onTouchEnd=${lever} onTouchCancel=${() => { doigt.current = null; }}>
      <div className="grille-7 text-[14px] font-semibold text-sable" aria-hidden="true">${INITIALES.map((l, i) => html`<span key=${i} className=${cx(i === 6 && 'text-or-clair')}>${l}</span>`)}</div>
      <div key=${vu} className="grille-7 fondu mt-1.5 gap-1">${Array.from({ length: jourSemaine(jours[0].n) }, (_, i) => html`<span key=${`v${i}`} />`)}
        ${jours.map(({ n, ...s }) => html`<button key=${n} type="button" onClick=${() => toucher(n)} aria-pressed=${n === choisi} aria-current=${n === aujourdhui ? 'date' : undefined}
          className=${cx('case-jour', estJourSaint(n, israel) && 'case-saint', s.fete && 'case-fete', n === choisi && 'case-choisie')}>
          <span className="sr-only">${dateFr(n)}, ${dateHebraiqueFr(n)}${presents.filter((x) => s[x]).map((x) => `, ${NOMS_SIGNES[x]}`).join('')}</span>
          <span aria-hidden="true" className=${cx('case-numero', n === aujourdhui && 'case-ici')}>${dateCivile(n).j}</span>
          <span aria-hidden="true" lang="he" className="case-he">${enLettres(versHebreu(n).jour).replace(/[׳״]/g, '')}</span>
          <span className="case-signes" aria-hidden="true">${['jeune', 'jour', 'lune', 'perso'].filter((x) => s[x]).map((x) => html`<${Signe} key=${x} type=${x} />`)}</span>
        </button>`)}</div>
    </div>
    <div className="mt-3 flex min-h-6 flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[14px] text-sable">
      ${presents.map((s) => html`<span key=${s} className="flex items-center gap-1.5"><${Signe} type=${s} />${NOMS_SIGNES[s]}</span>`)}</div>
    ${!auMois && html`<button type="button" onClick=${() => aller(ici.a * 12 + ici.m - 1)} className="bouton-texte">Revenir à aujourd’hui</button>`}

    <div ref=${carte} className="scroll-mb-3"><${JourDuCalendrier} key=${choisi} ...${{ n: choisi, ms, aujourdhui, lieu, rite, dates, ouvrirFete, ouvrirHilloula, ouvrirDate }} /></div>
    <${Chabbatot} ...${{ a, m, lieu, toucher }} />
  </div>`;
}

/** Tout ce qu'il faut savoir sur le jour touché */
function JourDuCalendrier({ n, ms, aujourdhui, lieu, rite, dates, ouvrirFete, ouvrirHilloula, ouvrirDate }) {
  const [horaires, setHoraires] = useState(false);
  const { israel } = lieu;
  const fetes = [...fetesDuJour(n, israel), ...journeesDIsrael(n)];
  const paracha = parachaDeLaSemaine(n, israel);
  const special = chabbatParticulier(n, israel);
  const compte = omer(n);
  const chabbat = jourSemaine(n) === 6;
  const lignes = useMemo(() => horairesDuJour(n, lieu), [n, lieu]);
  const relatif = n - aujourdhui >= -1 && n - aujourdhui <= 1 ? { '-1': 'Hier', 0: 'Aujourd’hui', 1: 'Demain' }[n - aujourdhui] : null;
  return html`<section className="carte carte-active fondu mt-4 px-5 py-5" aria-live="polite">
    <div className="flex items-start justify-between gap-3">
      <div><h2 className="font-titre text-[25px] leading-[1.15]">${majuscule(dateFr(n))}</h2>
        <p className="mt-1 text-[16px] leading-snug text-sable">${relatif && html`<span className="font-semibold text-or-clair">${relatif}, </span>`}${dateHebraiqueFr(n)}</p></div>
      <p lang="he" dir="rtl" className="shrink-0 pt-0.5 font-titre text-[21px] leading-tight text-or-clair">${dateHebraiqueHe(n).split(' ').slice(0, -1).join(' ')}</p>
    </div>
    ${[...datesDuJour(dates, n, rite).map((d) => ({ cle: d.id, titre: titreDeDate(d, rite), suite: d.ans > 0 ? `, ${d.ans} an${d.ans > 1 ? 's' : ''}` : '', ouvrir: () => ouvrirDate(d.id) })),
      ...hilloulotDuJour(n).map((h) => ({ cle: h.nom, titre: h.nom, suite: ', hilloula', ouvrir: () => ouvrirHilloula(h) }))].map((x) => html`<button key=${x.cle} type="button" onClick=${x.ouvrir} className="ligne-fete mt-2 !gap-2.5">
      <${IconeFlamme} taille=${20} className="shrink-0 text-or-clair" /><span className="flex-1 text-[17px] font-semibold leading-tight">${x.titre}<span className="font-normal text-sable">${x.suite}</span></span><${IconeSuite} taille=${20} className="shrink-0 text-or-clair" /></button>`)}
    ${(fetes.length > 0 || chabbat) && html`<ul className="mt-3">${chabbat && html`<li key="chabbat"><button type="button" onClick=${() => ouvrirFete('chabbat', n)} className="ligne-fete">
      <span className="flex-1 text-[18px] font-semibold leading-tight">${paracha.fete ? 'Chabbat' : `Chabbat ${paracha.texte}`}</span><${IconeSuite} taille=${20} className="shrink-0 text-or-clair" /></button></li>`}${fetes.map((f) => html`<li key=${f.id + f.nom}><button type="button" onClick=${() => ouvrirFete(ficheDe(f), n)} className="ligne-fete">
      <span className="flex-1 text-[18px] font-semibold leading-tight">${f.nom}${f.type === 'hanouka' && html`<span className="font-normal text-sable">, ${f.rang}${f.rang === 1 ? 'er' : 'e'} jour</span>`}</span><${IconeSuite} taille=${20} className="shrink-0 text-or-clair" /></button></li>`)}</ul>`}
    ${(lignes.length > 0 || compte > 0) && html`<dl className="mt-3 text-[17px]">${lignes.map((l) => html`<div key=${l.quoi} className="flex items-baseline justify-between gap-3 py-1"><dt className="leading-snug">${l.quoi}</dt><dd className="shrink-0 font-semibold tabular-nums text-or-clair">${l.heure}</dd></div>`)}
      ${compte > 0 && html`<div className="flex items-baseline justify-between gap-3 py-1"><dt>Omer</dt><dd className="shrink-0 text-or-clair">${compte}${compte === 1 ? 'er' : 'e'} jour</dd></div>`}</dl>`}
    ${(!chabbat || special || paracha.fete) && html`<p className="mt-3 text-[16px] leading-snug text-sable">${chabbat
      ? [special, paracha.fete && 'On lit le passage de la fête.'].filter(Boolean).join('. ')
      : (paracha.fete ? 'Ce Chabbat, on lit le passage de la fête.' : `Paracha de la semaine : ${paracha.texte}`)}</p>`}
    <button type="button" aria-expanded=${horaires} onClick=${() => setHoraires(!horaires)} className="mt-2 flex min-h-12 w-full items-center justify-between text-left text-[16px] font-semibold text-or-clair">Tous les horaires de ce jour<${IconeChevron} taille=${20} className=${cx('transition-transform duration-200', horaires && 'rotate-180')} /></button>
    ${horaires && html`<div className="deplie -mt-3"><${ListeHoraires} rite=${rite} lieu=${lieu} n=${n} ms=${n === aujourdhui ? ms : null} /></div>`}
  </section>`;
}

const quantieme = (n) => { const { j } = dateCivile(n); return j === 1 ? '1er' : j; };

/** Les Chabbatot du mois, avec leurs heures : ce que l'on affiche d'habitude sur le frigo */
function Chabbatot({ a, m, lieu, toucher }) {
  const liste = joursDuMois(a, m).filter((n) => jourSemaine(n) === 6);
  return html`<section className="mt-10"><h2 className="titre titre-section">CHABBAT EN ${MOIS[m - 1].toUpperCase()}</h2>
    <div className="carte mt-4 px-5 pb-2 pt-4">
      <div className="grille-chabbat text-[14px] font-semibold leading-none text-sable" aria-hidden="true"><span>${lieu.nom}</span><span>Bougies</span><span>Havdala</span></div>
      <ul className="mt-1">${liste.map((n) => {
        const p = parachaDeLaSemaine(n, lieu.israel);
        const entree = soirDe(n - 1, lieu);
        const sortie = soirDe(n, lieu);
        return html`<li key=${n} className="border-b border-ivoire/10 last:border-0"><button type="button" onClick=${() => toucher(n)} className="grille-chabbat min-h-[62px] w-full py-2">
          <span className="min-w-0"><span className="block text-[17px] font-semibold leading-tight">${p.texte}</span><span className="mt-0.5 block text-[15px] leading-tight text-sable">Ven. ${quantieme(n - 1)}${dateCivile(n - 1).m === m ? '' : ` ${MOIS[dateCivile(n - 1).m - 1]}`} et sam. ${quantieme(n)}</span></span>
          <span className="tabular-nums"><span className="sr-only">Bougies </span>${entree.heure}</span>
          <span className="tabular-nums text-or-clair"><span className="sr-only">Havdala </span>${/avdala|Sortie/.test(sortie.quoi) ? sortie.heure : 'fête'}</span></button></li>`;
      })}</ul></div>
  </section>`;
}

/* ---------- La liste de ce qui vient ---------- */

function Fetes({ ms, lieu, rite, dates, ouvrirFete, ouvrirHilloula, ouvrirDate }) {
  const n = jourCivil(ms, lieu);
  const minute = Math.floor(ms / 60000);
  const liste = useMemo(() => prochaines(n, lieu.israel).filter((e) => FETES[e.fiche]), [n, lieu.israel]);
  const bloc = useMemo(() => blocSaint(ms, lieu), [minute, lieu]);
  const [filtres, setFiltres] = useState(() => lireFiltres() ?? FILTRES.filter((f) => f.depart).map((f) => f.id));
  const basculer = (id) => { const suite = filtres.includes(id) ? filtres.filter((x) => x !== id) : [...filtres, id]; setFiltres(suite); ecrireFiltres(suite); };
  const tout = useMemo(() => aVenir(n, lieu, dates, rite), [n, lieu, dates, rite]);
  const mois = useMemo(() => {
    const l = [];
    for (const e of tout) {
      if (!e.types.some((x) => filtres.includes(x))) continue;
      const { a, m } = dateCivile(e.n);
      const g = l[l.length - 1];
      if (g && g.a === a && g.m === m) g.lignes.push(e); else l.push({ a, m, lignes: [e] });
    }
    return l;
  }, [tout, filtres]);
  const ouvrir = (e) => { if (e.hilloula) ouvrirHilloula(e.hilloula); else if (e.date) ouvrirDate(e.date); else ouvrirFete(e.fiche, e.fiche === 'roch-hodech' ? e.n : undefined); };
  // La prochaine grande fête qui n'a pas encore commencé
  const grande = liste.find((e) => FETES[e.fiche].grande && dansCombien(e, ms, lieu) !== 'En ce moment');
  const jours = grande ? premierSoir(grande) - n : 0;
  const p = parachaDeLaSemaine(bloc.premier, lieu.israel);
  return html`<div>
    <button type="button" onClick=${() => ouvrirFete(bloc.fete ? ficheDe({ id: bloc.ids[0] }) : 'chabbat', bloc.premier)} className="carte carte-active mt-5 flex w-full items-center gap-4 px-5 py-4 text-left">
      <${IconeBougies} taille=${50} className="shrink-0" />
      <span className="min-w-0 flex-1"><span className="block font-titre text-[25px] leading-[1.1]">${bloc.fete ? bloc.nom : `Chabbat ${p.texte}`}</span>
        <span className="mt-1 block text-[16px] leading-snug">${bloc.enCours
          ? html`Havdala ${JOURS[jourSemaine(bloc.dernier)]} à <strong className="text-or-clair">${hhmm(bloc.fin, lieu.tz)}</strong>`
          : html`Bougies ${jourRelatif(bloc.premier - 1, n).toLowerCase()} à <strong className="text-or-clair">${hhmm(bloc.entree, lieu.tz)}</strong>`}</span>
        <span className="block text-[15px] leading-snug text-sable">${bloc.enCours ? `Encore ${dureeLongue(bloc.fin - ms)}` : `Dans ${dureeLongue(bloc.entree - ms)}`}</span></span>
      <${IconeSuite} taille=${22} className="shrink-0 text-or-clair" /></button>

    ${grande && html`<button type="button" onClick=${() => ouvrirFete(grande.fiche)} className="carte mt-3 block w-full px-5 pb-5 pt-5 text-center">
      <span className="block text-[15px] text-sable">La prochaine grande fête</span>
      <span lang="he" dir="rtl" className="fete-he mt-1 block">${FETES[grande.fiche].he}</span>
      <span className="mt-1 block font-titre text-[27px] leading-tight">${FETES[grande.fiche].nom}</span>
      <span className="mt-1 block text-[17px] leading-snug text-or-clair">${jours <= 0 ? 'Ce soir' : (jours === 1 ? 'Demain soir' : `Dans ${jours} jours`)}</span>
      <span className="block text-[15px] leading-snug text-sable">${majuscule(dateFr(premierSoir(grande), true))}${commenceLeSoir(grande.fiche) ? ' au soir' : ''}</span></button>`}

    <h2 className="titre titre-section mt-10">À VENIR</h2>
    <div role="group" aria-label="Ce que tu veux voir" className="mt-4 flex flex-wrap gap-2">${FILTRES.map((f) => { const actif = filtres.includes(f.id); return html`<button key=${f.id} type="button" aria-pressed=${actif} onClick=${() => basculer(f.id)} className=${cx('filtre', actif && 'filtre-actif')}>${actif && html`<${IconeCoche} taille=${15} className="-ml-0.5 shrink-0" />`}${f.nom}</button>`; })}</div>
    ${mois.map(({ a, m, lignes }) => html`<section key=${`${a}-${m}`} className="mt-6"><h3 className="font-titre text-[23px] leading-tight text-or-clair">${majuscule(MOIS[m - 1])}${a !== dateCivile(n).a ? ` ${a}` : ''}</h3>
      <ul className="carte mt-2.5 py-1 pl-4 pr-4">${lignes.map((e) => html`<li key=${e.cle} className="border-b border-ivoire/10 last:border-0"><button type="button" onClick=${() => ouvrir(e)} className="flex min-h-[70px] w-full items-center gap-4 py-2.5 text-left">
        <span className="w-11 shrink-0 text-center"><span className="block font-titre text-[27px] leading-none text-or-clair">${dateCivile(e.n).j}</span><span className="block text-[13px] leading-tight text-sable">${abrege(m)}</span></span>
        <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-tight">${e.nom ?? FETES[e.fiche].nom}</span><span className="mt-0.5 block text-[15px] leading-tight text-sable">${e.sous ?? sousTitre(e.evenement)}</span></span>
        <span className="w-[4.4rem] shrink-0 text-right text-[15px] leading-tight text-sable">${(e.evenement && FETES[e.fiche] ? dansCombien(e.evenement, ms, lieu) : quandVient(e.n - n)).replace(/^Dans /, '')}</span></button></li>`)}</ul></section>`)}
    ${!mois.length && html`<p className="mt-6 text-center text-[17px] leading-snug text-sable">${filtres.length ? 'Rien à venir pour ce choix.' : 'Touche ce que tu veux voir.'}</p>`}
  </div>`;
}

const quandVient = (jours) => (jours <= 0 ? 'Aujourd’hui' : (jours === 1 ? 'Dès ce soir' : `Dans ${jours} jours`));

/** Qui était ce Sage, et comment marquer sa hilloula */
function FicheHilloula({ h, n, fermer }) {
  return html`<${Feuille} onglet titre="Hilloula" fermer=${fermer}>
    <p className="font-titre text-[28px] leading-tight">${h.nom}</p>
    <p className="mt-1 text-[16px] leading-snug text-or-clair">${dateHebraiqueFr(h.n).replace(/ \d+$/, '')}<span className="text-sable">, ${dateFr(h.n)}, dès ${JOURS[jourSemaine(h.n - 1)]} soir</span></p>
    <p className="mt-3 text-[17px] leading-relaxed">${h.texte}</p>
    <p className="mt-3 text-[16px] leading-snug text-sable">La hilloula est le jour anniversaire de sa disparition. Beaucoup allument une bougie la veille au soir, étudient et donnent à la tsédaka.</p>
    ${h.n - n > 1 && html`<p className="mt-3 text-[16px] text-sable">Dans ${h.n - n} jours.</p>`}
  <//>`;
}

const ABREGES = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const abrege = (m) => ABREGES[m - 1];

/** « Jeûne », « Dès vendredi soir », « Du mercredi soir au 29 avril » */
function sousTitre(e) {
  const veille = JOURS[jourSemaine(e.debut - 1)];
  if (!commenceLeSoir(e.fiche)) return `Jeûne, ${JOURS[jourSemaine(e.debut)]}`;
  if (e.fiche === '9-av') return `Jeûne, dès ${veille} soir`;
  if (e.debut === e.fin) return `${majuscule(JOURS[jourSemaine(e.debut)])}, dès ${veille} soir`;
  return `Du ${veille} soir au ${dateFr(e.fin).replace(/^\S+ /, '')}`;
}
