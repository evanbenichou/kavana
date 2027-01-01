// Convertir une date, et garder les anniversaires hébraïques et les yahrzeits. Tout reste sur le téléphone.

import { html, useState, useMemo } from '../composants/base.js';
import { Feuille } from '../composants/Feuille.js';
import { Interrupteur, Pastilles } from '../composants/Champs.js';
import { IconeFlamme, IconeEtoile } from '../composants/Icones.js';
import {
  jourAbsolu, dateCivile, cle, versHebreu, depuisHebreu, moisDeLAnnee, estJourSaint, dateHebraiqueFr, dateHebraiqueHe, jourSemaine, fetesDuJour, NOMS_MOIS,
} from '../logique/calendrier.js';
import { zmanim, hhmm } from '../logique/zmanim.js';
import { jourCivil, finDuJour } from '../logique/journee.js';
import { prochainesFois, particularite } from '../logique/anniversaires.js';
import { dateFr, majuscule, nomDuType, JOURS } from '../logique/dates.js';

const TYPES = ['anniversaire', 'yahrzeit'];
const [AN_MIN, AN_MAX] = [1900, 2100];

/** Mois à proposer pour une année : Adar I et Adar II les années à treize mois */
const moisPossibles = (annee) => moisDeLAnnee(annee).map(([m]) => m);

export function MesDates({ ms, lieu, rite, dates, changer, ouvrirDate }) {
  const n = jourCivil(ms, lieu);
  const [aGarder, setAGarder] = useState(null); // date hébraïque convertie que l'on veut enregistrer
  const liste = useMemo(() => dates.map((d) => ({ ...d, suite: prochainesFois(d, n, rite, 1)[0] })).sort((a, b) => a.suite.n - b.suite.n), [dates, n, rite]);
  return html`<div>
    ${liste.length > 0 && html`<section className="mt-6"><h2 className="font-titre text-[23px] leading-tight text-or-clair">Tes dates</h2>
      <ul className="carte mt-3 px-4 py-1">${liste.map((d) => html`<li key=${d.id} className="border-b border-ivoire/10 last:border-0"><button type="button" onClick=${() => ouvrirDate(d.id)} className="flex min-h-[70px] w-full items-center gap-3.5 py-2.5 text-left">
        <${d.type === 'yahrzeit' ? IconeFlamme : IconeEtoile} className="shrink-0 text-or-clair" />
        <span className="min-w-0 flex-1"><span className="block truncate text-[17px] font-semibold leading-tight">${d.nom}</span>
          <span className="mt-0.5 block text-[15px] leading-tight text-sable">${nomDuType(d.type, rite)}, ${d.jour} ${NOMS_MOIS[d.mois][0]}</span></span>
        <span className="w-[4.6rem] shrink-0 text-right text-[15px] leading-tight text-sable">${dansJours(d.suite.n - n)}</span></button></li>`)}</ul></section>`}

    <section className="mt-6"><h2 className="font-titre text-[23px] leading-tight text-or-clair">Convertir une date</h2>
      <${Convertisseur} aujourdhui=${n} garder=${setAGarder} /></section>
    ${liste.length === 0 && html`<p className="mt-5 text-[16px] leading-snug text-sable">Un anniversaire, ${rite === 'ashkenaze' ? 'le yahrzeit' : 'l’azkara'} d’un proche : garde une date ici, et l’Accueil te préviendra une semaine avant.</p>`}
    <p className="mt-5 text-[14px] leading-snug text-cendre">Tes dates restent sur ce téléphone.</p>

    ${aGarder && html`<${Garder} hebreu=${aGarder} rite=${rite} fermer=${() => setAGarder(null)} enregistrer=${(d) => { changer([...dates, { id: `d${Date.now().toString(36)}`, ...aGarder, ...d }]); setAGarder(null); }} />`}
  </div>`;
}

const dansJours = (nb) => (nb <= 0 ? 'Aujourd’hui' : (nb === 1 ? 'Demain' : `${nb} jours`));

/* ---------- Convertisseur ---------- */

function Convertisseur({ aujourdhui, garder }) {
  const [sens, setSens] = useState('civil');
  const [civil, setCivil] = useState(cle(aujourdhui));
  const [soir, setSoir] = useState(false);
  const h0 = versHebreu(aujourdhui);
  const [hebreu, setHebreu] = useState({ jour: h0.jour, mois: h0.mois, annee: String(h0.annee) });

  const lu = /^(\d{4})-(\d{2})-(\d{2})$/.exec(civil);
  const annee = Number(hebreu.annee);
  const anneeValable = annee >= AN_MIN + 3760 && annee <= AN_MAX + 3760;
  let n = null;
  let souci = null;
  if (sens === 'civil') {
    if (!lu) souci = 'Choisis une date.';
    else if (+lu[1] < AN_MIN || +lu[1] > AN_MAX) souci = `Choisis une année entre ${AN_MIN} et ${AN_MAX}.`;
    else n = jourAbsolu({ a: +lu[1], m: +lu[2], j: +lu[3] }) + (soir ? 1 : 0);
  } else if (!anneeValable) souci = `Écris l’année hébraïque en quatre chiffres, comme ${h0.annee}.`;
  else {
    // Adar, Adar I ou Adar II : on garde le mois choisi s'il existe cette année-là
    const mois = moisPossibles(annee).includes(hebreu.mois) ? hebreu.mois : (hebreu.mois === 'adar' ? 'adar2' : 'adar');
    const longueur = moisDeLAnnee(annee).find(([m]) => m === mois)[1];
    if (hebreu.jour > longueur) souci = `En ${annee}, ${NOMS_MOIS[mois][0]} n’a que ${longueur} jours.`;
    else n = depuisHebreu(annee, mois, hebreu.jour);
  }
  const possibles = anneeValable ? moisPossibles(annee) : moisPossibles(h0.annee);
  const moisChoisi = possibles.includes(hebreu.mois) ? hebreu.mois : (hebreu.mois === 'adar' ? 'adar2' : 'adar');
  const champ = 'champ block min-w-0 !px-3.5';
  const saisie = 'w-full min-w-0 bg-transparent py-3.5 text-[17px] outline-none';

  return html`<div className="carte mt-3 px-5 pb-5 pt-4">
    <${Pastilles} nom="Date à convertir" options=${['civil', 'hebreu']} valeur=${sens} surChoix=${setSens} format=${(x) => (x === 'civil' ? 'Date civile' : 'Date hébraïque')} />
    ${sens === 'civil' && html`<div className="mt-4">
      <label className=${champ}><span className="sr-only">Date civile</span><input id="date-civile" type="date" value=${civil} min=${`${AN_MIN}-01-01`} max=${`${AN_MAX}-12-31`} onChange=${(e) => setCivil(e.target.value)} className=${saisie} /></label>
      <div className="mt-2"><${Interrupteur} actif=${soir} surChange=${setSoir} titre="Après le coucher du soleil" detail="La date hébraïque change le soir, pas à minuit." /></div></div>`}
    ${sens === 'hebreu' && html`<div className="mt-4 grid grid-cols-[4.6rem_minmax(0,1fr)_5.400rem] gap-2">
      <label className=${champ}><span className="sr-only">Jour</span><select id="jour-hebreu" value=${hebreu.jour} onChange=${(e) => setHebreu({ ...hebreu, jour: Number(e.target.value) })} className=${saisie}>${Array.from({ length: 30 }, (_, i) => html`<option key=${i} value=${i + 1}>${i + 1}</option>`)}</select></label>
      <label className=${champ}><span className="sr-only">Mois</span><select id="mois-hebreu" value=${moisChoisi} onChange=${(e) => setHebreu({ ...hebreu, mois: e.target.value })} className=${saisie}>${possibles.map((m) => html`<option key=${m} value=${m}>${NOMS_MOIS[m][0]}</option>`)}</select></label>
      <label className=${champ}><span className="sr-only">Année</span><input id="annee-hebreu" inputMode="numeric" maxLength="4" value=${hebreu.annee} onChange=${(e) => setHebreu({ ...hebreu, annee: e.target.value.replace(/\D/g, '') })} className=${saisie} /></label></div>`}
    <div className="mt-4 border-t border-or/20 pt-4 text-center" aria-live="polite">
      ${souci && html`<p className="py-3 text-[16px] leading-snug text-sable">${souci}</p>`}
      ${n !== null && html`<div key=${n} className="fondu">
        <p lang="he" dir="rtl" className="font-titre text-[29px] leading-tight text-or-clair">${dateHebraiqueHe(n)}</p>
        <p className="mt-1 font-titre text-[25px] leading-tight">${sens === 'civil' ? dateHebraiqueFr(n) : majuscule(dateFr(n, true))}</p>
        <p className="mt-1 text-[15px] leading-snug text-sable">${sens === 'civil' ? `Un ${JOURS[jourSemaine(soir ? n - 1 : n)]}${soir ? ' soir' : ''}` : `Dès ${JOURS[jourSemaine(n - 1)]} soir`}</p>
        <button type="button" onClick=${() => { const { annee: a, mois, jour } = versHebreu(n); garder({ annee: a, mois, jour, ...(sens === 'civil' ? { origine: { n: soir ? n - 1 : n, soir } } : {}) }); }} className="bouton-ligne mt-4 w-full">Garder cette date</button></div>`}
    </div>
  </div>`;
}

/* ---------- Garder, regarder, supprimer ---------- */

function Garder({ hebreu, rite, fermer, enregistrer }) {
  const [type, setType] = useState('anniversaire');
  const [nom, setNom] = useState('');
  const valider = (e) => { e.preventDefault(); if (nom.trim()) enregistrer({ type, nom: nom.trim() }); };
  return html`<${Feuille} onglet titre=${`${hebreu.jour} ${NOMS_MOIS[hebreu.mois][0]} ${hebreu.annee}`} fermer=${fermer}>
    <form onSubmit=${valider}>
      <${Pastilles} nom="Type de date" options=${TYPES} valeur=${type} surChoix=${setType} format=${(t) => nomDuType(t, rite)} />
      <p className="mt-2.5 text-[15px] leading-snug text-sable">${type === 'yahrzeit' ? `Le jour anniversaire d’un décès, aussi appelé ${rite === 'ashkenaze' ? 'azkara' : 'yahrzeit'}.` : 'L’anniversaire hébraïque de quelqu’un, ou le tien.'}</p>
      <label className="champ mt-4 block"><span className="sr-only">Nom</span><input id="nom-date" value=${nom} maxLength="40" autoComplete="off" enterKeyHint="done" placeholder=${type === 'yahrzeit' ? 'Son nom' : 'Son prénom'} onChange=${(e) => setNom(e.target.value)} className="w-full bg-transparent py-3.5 text-[17px] outline-none placeholder:text-cendre" /></label>
      <button type="submit" disabled=${!nom.trim()} className="bouton-or mt-4">Garder cette date</button>
    </form>
  <//>`;
}

/** Avant le coucher du soleil ; avant les bougies si le jour est saint ; après la nuit si l'on sort de Chabbat ou d'une fête */
function heureDeLaBougie(veille, lieu) {
  const z = zmanim(lieu, dateCivile(veille));
  if (estJourSaint(veille, lieu.israel)) return `à partir de ${hhmm(z.nuit, lieu.tz)}`;
  return `avant ${hhmm(estJourSaint(veille + 1, lieu.israel) ? z.bougies : z.coucher, lieu.tz)}`;
}

/** Une date gardée : quand elle revient, et ce qui se fait ce jour-là. S'ouvre depuis « Mes dates » et depuis la liste. */
export function DetailDate({ date, n, lieu, rite, dates, changer, ouvrirExtrait, ouvrirEtude, fermer }) {
  const renommer = (nom) => changer(dates.map((d) => (d.id === date.id ? { ...d, nom } : d)));
  const supprimer = () => { changer(dates.filter((d) => d.id !== date.id)); fermer(); };
  const [nom, setNom] = useState(date.nom);
  const [sur, setSur] = useState(false);
  const fois = prochainesFois(date, n, rite, 3);
  const yahrzeit = date.type === 'yahrzeit';
  const origine = date.origine ?? { n: depuisHebreu(date.annee, date.mois, date.jour), soir: false };
  const note = particularite(date, rite);
  // Le nom est gardé en fermant, sans bouton de plus
  const quitter = () => { if (nom.trim() && nom.trim() !== date.nom) renommer(nom.trim()); fermer(); };
  return html`<${Feuille} onglet titre=${nomDuType(date.type, rite)} fermer=${quitter}>
    <label className="champ mt-1 block"><span className="sr-only">Nom</span><input id="nom-date" value=${nom} maxLength="40" autoComplete="off" onChange=${(e) => setNom(e.target.value)} className="w-full bg-transparent py-3 font-titre text-[23px] outline-none" /></label>
    <p className="mt-3 text-[17px] leading-snug">${date.jour} ${NOMS_MOIS[date.mois][0]} ${date.annee}<span className="text-sable">, soit le ${dateFr(origine.n, true).replace(/^\S+ /, '')}${origine.soir ? ' au soir' : ''}</span></p>
    <p className="mt-1 text-[17px] leading-snug">${fois[0].n === n ? 'C’est aujourd’hui' : `Dans ${fois[0].n - n} jour${fois[0].n - n > 1 ? 's' : ''}`}<span className="text-sable">, ${dateFr(fois[0].n)}, ${fois[0].ans}${fois[0].ans === 1 ? 're' : 'e'} année</span></p>
    ${yahrzeit ? html`<${Azkara} ...${{ jour: fois[0].n, lieu, rite }} lire=${(suite) => { quitter(); suite(); }} ouvrirExtrait=${ouvrirExtrait} ouvrirEtude=${ouvrirEtude} />`
      : html`<p className="mt-3 text-[16px] leading-snug text-sable">La journée hébraïque commence la veille au soir, au coucher du soleil.</p>`}
    <h3 className="mt-6 font-titre text-[21px] leading-tight text-or-clair">Les prochaines fois</h3>
    <ul className="mt-1.5">${fois.map((f) => html`<li key=${f.n} className="flex items-baseline justify-between gap-3 border-b border-ivoire/10 py-2 text-[17px] last:border-0"><span>${majuscule(dateFr(f.n, true))}</span><span className="shrink-0 text-sable">${f.ans} an${f.ans > 1 ? 's' : ''}</span></li>`)}</ul>
    ${note && html`<p className="mt-2 text-[15px] leading-snug text-cendre">${note}</p>`}
    <div className="mt-5">${sur
      ? html`<p className="mb-3 text-center text-[16px]">Supprimer cette date ?</p><div className="flex gap-3"><button type="button" onClick=${supprimer} className="bouton-ligne flex-1">Supprimer</button><button type="button" onClick=${() => setSur(false)} className="bouton-ligne flex-1">Garder</button></div>`
      : html`<button type="button" onClick=${() => setSur(true)} className="bouton-texte">Supprimer cette date</button>`}</div>
  <//>`;
}

/** Aller sur la tombe : ni Chabbat, ni les fêtes ; et beaucoup évitent les jours de joie et le mois de Nissan */
function cimetiere(n, israel) {
  if (estJourSaint(n, israel)) return ' On ne va pas au cimetière ce jour-là.';
  const joie = versHebreu(n).mois === 'nissan' || fetesDuJour(n, israel).some((f) => ['roch-hodech', 'hol-hamoed', 'hanouka'].includes(f.type) || ['pourim', 'chouchan-pourim'].includes(f.id));
  return joie ? ' Ce jour-là, beaucoup évitent le cimetière : ils y vont un peu avant.' : ' Certains vont sur la tombe.';
}

/** Ce qui se fait pour l'azkara d'un proche, du Chabbat d'avant jusqu'au lendemain soir */
function Azkara({ jour, lieu, rite, lire, ouvrirExtrait, ouvrirEtude }) {
  const veille = jour - 1;
  const chabbat = jour - ((jourSemaine(jour) + 1) % 7 || 7);
  const soir = zmanim(lieu, dateCivile(veille));
  const heure = (ms) => hhmm(ms, lieu.tz);
  const kaddich = rite === 'ashkenaze' ? 'kaddich-yatom' : 'kaddich-chelama';
  const saint = estJourSaint(jour, lieu.israel); // ni cimetière, ni argent ce jour-là
  const etapes = [
    [`Chabbat d’avant, ${dateFr(chabbat).replace(/^\S+ /, '')}`, 'On demande souvent à monter à la Torah. Dans beaucoup de communautés, on dit déjà le Kaddich.'],
    [`${majuscule(dateFr(veille))}, au soir`, `Allume une bougie de 24 heures ${heureDeLaBougie(veille, lieu)}. Kaddich à Arvit, à partir de ${heure(soir.nuit)}.`],
    [majuscule(dateFr(jour)), `Kaddich à Cha’harit, puis à Minha, avant ${heure(finDuJour(lieu, jour))}.${cimetiere(jour, lieu.israel)}`],
    ['Dans la journée', `Étudier une michna, dire des Téhilim${saint ? ' en sa mémoire. La tsédaka se donne la veille.' : ', donner à la tsédaka en sa mémoire.'} En hébreu, « michna » a les mêmes lettres que « néchama », l’âme.`],
  ];
  return html`<section className="mt-6"><h3 className="font-titre text-[21px] leading-tight text-or-clair">Ce qu’on fait ce jour-là</h3>
    <ol className="azkara mt-2">${etapes.map(([quand, quoi]) => html`<li key=${quand}><p className="text-[17px] font-semibold leading-tight">${quand}</p><p className="mt-1 text-[16px] leading-snug text-sable">${quoi}</p></li>`)}</ol>
    <p className="mt-3 text-[15px] leading-snug text-cendre">Le Kaddich se dit avec un minyan, dix hommes. Si tu ne peux pas y être, demande à la synagogue que quelqu’un le dise. Les usages varient : ton rabbin te guidera.</p>
    <div className="mt-4 flex flex-col gap-3">
      <button type="button" onClick=${() => lire(() => ouvrirExtrait({ priere: 'arvit', id: kaddich }))} className="bouton-ligne">Lire le Kaddich</button>
      <button type="button" onClick=${() => lire(() => ouvrirEtude({ page: 'livre', type: 'michna', id: 'berakhot' }))} className="bouton-ligne">Étudier une michna</button>
      <button type="button" onClick=${() => lire(() => ouvrirEtude({ page: 'chapitre', type: 'tanakh', id: 'tehilim', ch: 91 }))} className="bouton-ligne">Lire le psaume 91</button></div>
  </section>`;
}
