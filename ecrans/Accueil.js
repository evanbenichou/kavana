// Écran d'accueil : le cadran du jour, les trois prières, Chabbat et jeûnes, la paracha, les Téhilim, la semaine, les horaires, la phrase du jour.

import { html, Fragment, useState, useMemo, useEffect, useRef, cx } from '../composants/base.js';
import { Cadran, LIBELLES } from '../composants/Cadran.js';
import { Chiffres } from '../composants/Chiffres.js';
import { Etoile, pointesAllumees } from '../composants/Etoile.js';
import { Particules } from '../composants/Particules.js';
import { ListeHoraires } from '../composants/ListeHoraires.js';
import { BoutonFaite } from '../composants/BoutonFaite.js';
import { IconeReglages, IconeCoche, IconeBougies, IconeSuite, IconeFlamme, IconeEtoile, IconePartager, IconeLivre, IconeCloche } from '../composants/Icones.js';
import { useHorloge } from '../logique/horloge.js';
import {
  dateCivile, jourSemaine, cle, fetesDuJour, journeesDIsrael, omer, parachaDeLaSemaine, dateHebraiqueFr, dateHebraiqueHe, estJourSaint,
} from '../logique/calendrier.js';
import { zmanim, instant, hhmm, duree, heureLocale, HEURE } from '../logique/zmanim.js';
import {
  PRIERES, NOMS, NOMS_HE, OBJECTIFS, jourCivil, jourDePriere, jourHebraique, fenetres, statut, peutSeNoter, lendemain, blocSaint, blocTermine,
  prieresDuBloc, sortieDeChabbat, jeuneProche, priereEnAvant, serie, semaine, avecTefilines,
  ceQuiCommence, havdalaReportee,
} from '../logique/journee.js';
import { ficheDe } from '../logique/fetes.js';
import { tefilinesLe, momentDesTefilines, annonceSansTefilines } from '../logique/mitsvot.js';
import { prochainesFois } from '../logique/anniversaires.js';
import { lectureDuJour, lectureEnCours, riteDuTexte } from '../logique/lecture.js';
import { dateFr, majuscule, jourRelatif, titreDeDate, JOURS } from '../logique/dates.js';
import { versetDuJour } from '../donnees/versets.js';
import { parachaAPreparer, nomParacha, tehilimDuJour, nomDesTehilim, jourDeDeuil } from '../logique/etude.js';
import { dureeTehilim } from './Etude.js';
import { partager } from '../logique/partage.js';
import { FETES } from '../donnees/fetes.js';

const ordinal = (n) => (n === 1 ? '1er' : `${n}e`);
const estKippour = (bloc) => bloc.ids.includes('kippour');
/** « pendant Chabbat », « pendant la fête », « pendant Kippour » */
const pendant = (bloc) => `pendant ${estKippour(bloc) ? 'Kippour' : (bloc.fete ? 'la fête' : 'Chabbat')}`;

export function Accueil({ profil, suivi, mitsvot, dates, lecture, cocher, cocherMitsva, ouvrirSiddour, ouvrirExtrait, ouvrirReglages, ouvrirFete, ouvrirDates, ouvrirEtude, ouvrirParcours, annoncer, proposerRappels, ouvrirRappels, plusTard }) {
  const ms = useHorloge();
  const lieu = profil.ville;
  const tefilines = profil.objectif === 'tefilines';
  const suiviObjectif = useMemo(() => (tefilines ? avecTefilines(suivi, mitsvot) : suivi), [tefilines, suivi, mitsvot]);
  const minute = Math.floor(ms / 60000);

  // Tous les horaires sont arrondis à la minute : inutile de refaire ces calculs chaque seconde
  const jour = useMemo(() => {
    const n = jourDePriere(ms, lieu);
    const civil = jourCivil(ms, lieu);
    const hebreu = jourHebraique(ms, lieu);
    const f = fenetres(lieu, n);
    const coche = suivi[cle(n)] ?? {};
    const saint = estJourSaint(n, lieu.israel);
    const veille = !saint && estJourSaint(n + 1, lieu.israel);
    const statuts = {};
    for (const p of PRIERES) {
      // Un jour saint, rien à cocher sur le moment ; la veille au soir, Arvit se note après la havdala
      const repos = saint && p !== 'arvit';
      const reportee = p === 'arvit' && estJourSaint(n + 1, lieu.israel);
      if (!coche[p] && repos) statuts[p] = 'repos';
      else if (!coche[p] && reportee) statuts[p] = 'reportee';
      else statuts[p] = statut(f[p], ms, Boolean(coche[p]));
    }
    return {
      n, civil, hebreu, f, coche, saint, veille, statuts,
      bloc: blocSaint(ms, lieu), termine: blocTermine(ms, lieu), jeune: jeuneProche(ms, lieu),
      minuit: instant(dateCivile(n), lieu.tz), z: zmanim(lieu, dateCivile(n)),
    };
  }, [minute, lieu, suivi]);

  const toutesFaites = PRIERES.every((p) => jour.statuts[p] === 'faite');
  const fete = useCelebration(toutesFaites, jour.n);
  const { bloc, termine } = jour;
  const deuil = jourDeDeuil(jour.hebreu, lieu.israel); // Ticha Béav : ni Téhilim, ni paracha
  const apresLeJeune = havdalaReportee(jour.n - 1, lieu.israel) && ms >= jour.z.finJeune; // Ticha Béav un dimanche : la havdala se dit ce soir

  return html`<div className="relative mx-auto w-full max-w-[480px] px-4 pb-10 pt-[max(18px,var(--haut))]">
    <div className="premier-ecran"><${EnTete} ...${{ profil, jour, ms, ouvrirReglages, ouvrirFete }} />

    <section className="relative mt-3" aria-label="Prochaine prière">
      ${fete && html`<${Particules} mode="eclat" nombre=${90} className="z-10" />`}
      <${Cadran} minuit=${jour.minuit} lever=${jour.z.lever} coucher=${jour.z.coucher} fenetres=${jour.f} statuts=${jour.statuts} ms=${ms} plein=${bloc.enCours}>
        <${CentreDuCadran} jour=${jour} ms=${ms} lieu=${lieu} suivi=${suivi} />
      <//>
      <${Actions} jour=${jour} ms=${ms} lieu=${lieu} suivi=${suivi} toutesFaites=${toutesFaites} prenom=${profil.prenom} lecture=${lecture}
        cocher=${cocher} ouvrirSiddour=${ouvrirSiddour} />
    </section></div>

    ${proposerRappels && html`<${CarteRappels} ouvrir=${ouvrirRappels} plusTard=${plusTard} />`}
    ${(termine || apresLeJeune) && html`<${CarteHavdala} bloc=${termine} israel=${lieu.israel} ouvrir=${() => ouvrirExtrait({ priere: 'berakhot', id: 'havdala' })} />`}
    ${!bloc.enCours && jour.civil === bloc.premier - 1 && html`<${CarteBloc} ...${{ bloc, ms, lieu, rite: riteDuTexte(profil), ouvrirFete, ouvrirEtude }} ouvrir=${() => ouvrirExtrait({ priere: 'berakhot', id: 'bougies' })} />`}
    ${jour.jeune && html`<${CarteJeune} jeune=${jour.jeune} ms=${ms} lieu=${lieu} civil=${jour.civil} ouvrirFete=${ouvrirFete} />`}
    <${CartesDates} ...${{ dates, hebreu: jour.hebreu, rite: profil.rite, ouvrir: ouvrirDates }} />
    ${termine && html`<${CarteRattrapage} bloc=${termine} suivi=${suivi} cocher=${cocher} />`}

    ${bloc.enCours
      ? html`<${PrieresDuBloc} bloc=${bloc} lieu=${lieu} />`
      : html`<${PrieresDuJour} jour=${jour} ms=${ms} lieu=${lieu} cocher=${cocher}
          tefilines=${tefilines && tefilinesLe(jour.n, lieu, riteDuTexte(profil)) !== 'non' && html`<${Tefilines} n=${jour.n} ms=${ms} lieu=${lieu} rite=${riteDuTexte(profil)} heure=${mitsvot[cle(jour.n)]?.tefilines} cocher=${() => cocherMitsva(jour.n, 'tefilines')} />`}
          repos=${tefilines && !jour.saint && tefilinesLe(jour.n, lieu, riteDuTexte(profil)) === 'non'} />`}

    ${!bloc.enCours && html`<section className="mt-9"><h2 className="titre titre-section">${jour.civil === bloc.premier - 1 ? 'AUJOURD’HUI' : 'CETTE SEMAINE'}</h2>
      ${jour.civil !== bloc.premier - 1 && html`<${CarteSemaine} ...${{ bloc, lieu, rite: riteDuTexte(profil), civil: jour.civil, deuil, ouvrirFete, ouvrirEtude }} />`}
      ${!deuil && html`<${CarteTehilim} ...${{ n: jour.n, niveau: profil.niveau, lus: Boolean(mitsvot[cle(jour.n)]?.tehilim), ouvrirEtude }} />`}</section>`}
    <${Semaine} profil=${profil} suivi=${suiviObjectif} n=${jour.n} ouvrirParcours=${ouvrirParcours} />
    <${Horaires} lieu=${lieu} rite=${riteDuTexte(profil)} ms=${ms} civil=${jour.civil} />
    <${Verset} n=${jour.n} annoncer=${annoncer} />
    <p className="mt-8 text-center text-[14px] leading-snug text-cendre">Horaires calculés sur ton téléphone pour ${lieu.nom}.<br />À confirmer avec ton rabbin ou ta communauté.</p>
  </div>`;
}

/** Éclat de poussière d'or, une seule fois, quand la troisième prière du jour est cochée */
function useCelebration(toutesFaites, n) {
  const avant = useRef({ toutesFaites, n });
  const [active, setActive] = useState(false);
  useEffect(() => {
    const vient = toutesFaites && !avant.current.toutesFaites && avant.current.n === n;
    avant.current = { toutesFaites, n };
    if (!vient) return undefined;
    setActive(true);
    const t = setTimeout(() => setActive(false), 3200);
    return () => clearTimeout(t);
  }, [toutesFaites, n]);
  return active;
}

/* ---------- En-tête ---------- */

function EnTete({ profil, jour, ms, ouvrirReglages, ouvrirFete }) {
  const lieu = profil.ville;
  const { h } = heureLocale(ms, lieu.tz);
  let salut = h >= 18 || h < 4 || ms >= jour.z.coucher ? 'Bonsoir' : 'Bonjour';
  const ticha = jourDeDeuil(jour.hebreu, lieu.israel); // ce jour-là, on ne se salue pas
  if (jour.bloc.enCours) salut = jour.bloc.souhait;
  else if (ticha) salut = 'Ticha Béav';
  else if (jour.termine && sortieDeChabbat(jour.termine)) salut = 'Chavoua Tov';
  const paracha = parachaDeLaSemaine(jour.termine ? jour.civil + 1 : jour.civil, lieu.israel);
  const jours = [...fetesDuJour(jour.hebreu, lieu.israel).filter((f) => f.type !== 'jeune'), ...journeesDIsrael(jour.hebreu)];
  const compte = omer(jour.hebreu);

  return html`<header>
    <div className="flex items-start justify-between gap-3">
      <h1 className="font-titre text-[34px] leading-[1.1] text-ivoire">${salut}${profil.prenom && !(ticha && !jour.bloc.enCours) && html` ${profil.prenom}`}</h1>
      <button type="button" onClick=${ouvrirReglages} className="-mr-1 -mt-1 flex min-h-12 min-w-14 flex-none flex-col items-center justify-center gap-0.5 text-or-clair" aria-label="Réglages"><${IconeReglages} /><span className="text-[13px] font-semibold leading-none">Réglages</span></button>
    </div>
    <div className="mt-1.5 flex items-end justify-between gap-4 text-[16px] leading-snug">
      <p><span className="font-semibold">${majuscule(dateFr(jour.civil))}</span><br /><span className="text-sable">${dateHebraiqueFr(jour.hebreu)}</span></p>
      <p className="text-right"><span lang="he" dir="rtl" className="font-titre text-[23px] leading-none text-or-clair">${dateHebraiqueHe(jour.hebreu)}</span><br />
        <span className="text-sable">${paracha.fete ? `Chabbat ${paracha.texte}` : `Paracha ${paracha.texte}`}</span></p>
    </div>
    ${(jours.length > 0 || compte > 0) && html`<ul className="mt-3 flex flex-wrap gap-2">
      ${jours.map((f, i) => html`<li key=${i}><button type="button" onClick=${() => ouvrirFete(ficheDe(f), jour.hebreu)} className="etiquette">${f.nom}${f.type === 'hanouka' && `, ${ordinal(f.rang)} jour`}<${IconeSuite} taille=${15} /></button></li>`)}
      ${compte > 0 && html`<li><button type="button" onClick=${() => ouvrirFete('omer', jour.hebreu)} className="etiquette">Omer, ${ordinal(compte)} jour<${IconeSuite} taille=${15} /></button></li>`}
    </ul>`}
  </header>`;
}

/* ---------- Centre du cadran et boutons ---------- */

function situation({ jour, ms, lieu, suivi }) {
  if (jour.bloc.enCours) return { type: 'saint' };
  const avant = priereEnAvant(ms, lieu, suivi);
  // La veille de Chabbat ou d'une fête, une fois Minha derrière soi, le prochain rendez-vous est l'allumage
  if (avant.statut === 'a-venir' && avant.debut >= jour.bloc.entree) return { type: 'veille' };
  return { type: 'priere', ...avant };
}

function CentreDuCadran({ jour, ms, lieu, suivi }) {
  const s = situation({ jour, ms, lieu, suivi });
  if (s.type === 'saint') {
    const { bloc } = jour;
    return html`<p className="titre-centre text-sable">HAVDALA</p>
      <p className="heure-centre">${hhmm(bloc.fin, lieu.tz)}</p>
      <p className="legende-centre">${JOURS[jourSemaine(bloc.dernier)]}</p>`;
  }
  if (s.type === 'veille') {
    return html`<p className="titre-centre text-or-clair">BOUGIES</p>
      <${Chiffres} ms=${jour.bloc.entree - ms} className="mt-0.5" />
      <p className="legende-centre legende-longue">avant l’allumage</p>`;
  }
  const fin = s.statut === 'encore-possible' ? s.tardive : s.limite;
  return html`<p className="titre-centre text-or-clair">${NOMS[s.priere].toUpperCase()}</p>
    <${Chiffres} ms=${(s.statut === 'a-venir' ? s.debut : fin) - ms} className="mt-0.5" />
    <p className="legende-centre">${s.statut === 'a-venir' ? 'avant le début' : (s.priere === 'minha' && s.statut === 'en-cours' && s.tardive ? `avant ${ceQuiCommence(s.n)}` : 'avant la fin')}</p>`;
}

function Actions({ jour, ms, lieu, suivi, lecture, toutesFaites, prenom, cocher, ouvrirSiddour }) {
  const s = situation({ jour, ms, lieu, suivi });
  const { bloc } = jour;
  if (s.type === 'saint') {
    return html`<p className="mx-auto mt-1 max-w-[20rem] text-balance text-center text-[17px] leading-snug text-ivoire">
      Rien à cocher ${pendant(bloc)} : ton étoile est déjà pleine.</p>`;
  }
  if (s.type === 'veille') return null;
  const avantLeSoleil = s.statut === 'en-cours' && ms < s.debut;
  const heures = avantLeSoleil
    ? html`Le mieux : à partir de <strong>${hhmm(s.debut, lieu.tz)}</strong>. Si tu ne peux pas attendre, c’est déjà possible.`
    : s.statut === 'encore-possible'
    ? html`Heure limite passée à ${hhmm(s.limite, lieu.tz)}, encore possible jusqu’à <strong>${hhmm(s.tardive, lieu.tz)}</strong>`
    : html`${{ demain: 'Demain, de', 'ce matin': 'Ce matin, de' }[lendemain(s.n, ms, lieu)] ?? 'De'} <strong>${hhmm(s.debut, lieu.tz)}</strong> à <strong>${hhmm(s.limite, lieu.tz)}</strong>`;
  const ouverte = s.statut !== 'a-venir';
  const aReprendre = lectureEnCours(lectureDuJour(lecture, s.n, s.priere));
  return html`<${Fragment}>
    ${toutesFaites && html`<p className="mb-1 text-center font-titre text-[23px] leading-tight text-or-clair">Tes trois prières sont faites.<br />Kol hakavod${prenom && ` ${prenom}`} !</p>`}
    <p className="mt-1 text-balance text-center text-[17px] leading-snug text-ivoire">${heures}</p>
    <div className="actions">
      <button type="button" onClick=${() => ouvrirSiddour(s.priere)} className=${ouverte ? 'bouton-or flex-[1.35]' : 'bouton-ligne flex-1'}>${aReprendre ? `Reprendre ${NOMS[s.priere]}` : (ouverte ? 'Prier maintenant' : `Ouvrir ${NOMS[s.priere]}`)}</button>
      ${ouverte && html`<button type="button" onClick=${() => cocher(s.n, s.priere)} className="bouton-ligne flex-1">Je l’ai faite</button>`}
    </div>
  <//>`;
}

/* ---------- Les trois prières ---------- */

/** tefilines : leur carte, si c'est l'objectif ; repos : à ’Hol Hamoed, on dit pourquoi elle a disparu */
function PrieresDuJour({ jour, ms, lieu, cocher, tefilines, repos }) {
  const liste = jour.saint ? ['arvit'] : PRIERES;
  return html`<section className="mt-9">
    <h2 className="titre titre-section">${jour.saint ? 'CE SOIR' : 'TES PRIÈRES DU JOUR'}</h2>
    <div className="mt-4 flex flex-col gap-3">
      ${tefilines}
      ${repos && html`<p className="carte px-5 py-4 text-[16px] leading-snug">Pas de téfilines pendant ’Hol Hamoed.</p>`}
      ${liste.map((p) => {
        const s = jour.statuts[p];
        const f = jour.f[p];
        const active = s === 'en-cours' || s === 'encore-possible';
        let detail = LIBELLES[s];
        if (s === 'a-venir') detail = `Commence dans ${duree(f.debut - ms)}`;
        if (s === 'en-cours') detail = `Encore ${duree(f.limite - ms)}`;
        if (s === 'encore-possible') detail = `Encore possible jusqu’à ${hhmm(f.tardive, lieu.tz)}`;
        if (s === 'passee') detail = 'Passée, tu peux encore la noter';
        if (s === 'reportee') detail = 'À noter après la havdala';
        if (s === 'faite') detail = 'Faite';
        const moment = jour.coche[p];
        return html`<article key=${p} className=${cx('carte flex items-center gap-3 py-4 pl-5 pr-3.5', active && 'carte-active')}>
          <div className="flex-1">
            <h3 className="flex items-baseline gap-2.5"><span className="font-titre text-[25px] leading-none">${NOMS[p]}</span>
              <span lang="he" dir="rtl" className="font-titre text-[20px] leading-none text-or">${NOMS_HE[p]}</span></h3>
            <p className="mt-1.5 text-[16px] tabular-nums">${hhmm(f.debut, lieu.tz)} à ${hhmm(f.limite, lieu.tz)}</p>
            ${s !== 'faite' && html`<p className=${cx('text-[15px] leading-snug', active ? 'font-semibold text-or-clair' : 'text-sable')}>${detail}</p>`}
            ${p === 'minha' && s !== 'faite' && f.tardive && html`<p className="mt-0.5 text-[15px] leading-snug text-sable">${ceQuiCommence(jour.n) === 'Kippour' ? 'À la synagogue, souvent en début d’après-midi, avant le dernier repas' : `À la synagogue, souvent après les bougies, avant ${hhmm(f.tardive, lieu.tz)}`}</p>`}
          </div>
          ${s !== 'reportee' && html`<${BoutonFaite} nom=${NOMS[p]} faite=${s === 'faite'} partielle=${jour.coche.partielles?.includes(p)} desactive=${s === 'a-venir' && !peutSeNoter(f, ms)} surClic=${() => cocher(jour.n, p)}
            heure=${peutSeNoter(f, moment) && moment < (f.tardive ?? f.limite) ? `à ${hhmm(moment, lieu.tz)}` : ''} />`}
        </article>`;
      })}
    </div>
  </section>`;
}

/** Pour ceux dont l'objectif est de mettre les téfilines : à cocher ici, sans passer par l'onglet Mitsvot */
function Tefilines({ n, ms, lieu, rite, heure, cocher }) {
  const faite = Boolean(heure);
  const { texte, possible } = momentDesTefilines(n, ms, lieu, rite);
  return html`<article className=${cx('carte flex items-center gap-3 py-4 pl-5 pr-3.5', !faite && possible && 'carte-active')}>
    <div className="flex-1"><h3 className="flex items-baseline gap-2.5"><span className="font-titre text-[25px] leading-none">Téfilines</span>
        <span lang="he" dir="rtl" className="font-titre text-[20px] leading-none text-or">תפילין</span></h3>
      <p className="mt-1.5 text-[15px] leading-snug text-sable">${faite ? 'Pour aujourd’hui' : (texte ?? 'Tu les as mises ? Note-le ici.')}</p></div>
    <${BoutonFaite} nom="Téfilines" faite=${faite} libelle=${['Mises', 'Je les ai mises']} dire="J’ai mis les téfilines" heure=${heure > 1 ? `à ${hhmm(heure, lieu.tz)}` : ''} surClic=${cocher} />
  </article>`;
}

/* ---------- Dates à retenir ---------- */

/** Anniversaires hébraïques et yahrzeits, une semaine avant */
function CartesDates({ dates, hebreu, rite, ouvrir }) {
  const proches = useMemo(() => dates.map((d) => ({ ...d, suite: prochainesFois(d, hebreu, rite, 1)[0] })).filter((d) => d.suite.n - hebreu <= 7).sort((a, b) => a.suite.n - b.suite.n), [dates, hebreu, rite]);
  if (!proches.length) return null;
  const quand = ({ n }) => {
    if (n === hebreu) return 'C’est aujourd’hui, jusqu’au coucher du soleil.';
    if (n === hebreu + 1) return 'Dès ce soir, au coucher du soleil.';
    return `${majuscule(dateFr(n))}, dès ${JOURS[jourSemaine(n - 1)]} soir.`;
  };
  return html`<ul className="mt-6 flex flex-col gap-3">${proches.map((d) => html`<li key=${d.id}><button type="button" onClick=${ouvrir} className="carte flex w-full items-center gap-4 px-5 py-4 text-left">
    <${d.type === 'yahrzeit' ? IconeFlamme : IconeEtoile} taille=${30} className="shrink-0 text-or-clair" />
    <span className="min-w-0 flex-1"><span className="block font-titre text-[23px] leading-tight">${titreDeDate(d, rite)}</span>
      <span className="mt-0.5 block text-[16px] leading-snug text-sable">${quand(d.suite)}</span></span></button></li>`)}</ul>`;
}

/** Une seule fois : proposer les rappels à qui ne les a pas encore activés */
function CarteRappels({ ouvrir, plusTard }) {
  return html`<section className="carte carte-active mt-6 px-5 pb-2 pt-5">
    <div className="flex items-center gap-4"><${IconeCloche} taille=${34} className="shrink-0 text-or-clair" />
      <div className="flex-1"><h2 className="font-titre text-[26px] leading-[1.1]">Tes rappels sont prêts</h2>
        <p className="mt-1 text-[16px] leading-snug text-sable">Une notification avant la prière, même quand l’appli est fermée.</p></div></div>
    <button type="button" onClick=${ouvrir} className="bouton-or mt-4">Choisir mes rappels</button>
    <button type="button" onClick=${plusTard} className="bouton-texte">Plus tard</button>
  </section>`;
}

/* ---------- Chabbat, fêtes et jeûnes ---------- */

/** À la sortie de Chabbat ou d'une fête : la première chose à faire avant de reprendre la semaine */
function CarteHavdala({ bloc, israel, ouvrir }) {
  // Les épices et la bougie sont pour la sortie de Chabbat. Après Kippour, on garde la flamme ; après une fête, seulement le vin.
  let phrase = 'Un verre de vin pour séparer la fête des jours ordinaires.';
  if (!bloc) phrase = 'Le jeûne est fini. Un verre de vin, sans épices et sans flamme : elle avait attendu depuis Chabbat.';
  else if (havdalaReportee(bloc.dernier, israel)) phrase = 'Ticha Béav commence : ce soir, dis seulement la bénédiction de la flamme. Le vin attend la fin du jeûne, dimanche soir.';
  else if (estKippour(bloc)) phrase = 'Un verre de vin et une flamme allumée avant Kippour.';
  else if (sortieDeChabbat(bloc)) phrase = 'Un verre de vin, des épices, une bougie : la semaine commence.';
  return html`<section className="carte carte-active mt-6 px-5 py-5">
    <h2 className="font-titre text-[26px] leading-[1.1]">Havdala</h2>
    <p className="mt-1.5 text-[16px] leading-snug text-sable">${phrase}</p>
    <button type="button" onClick=${ouvrir} className="bouton-ligne mt-4 w-full">Ouvrir le texte de la Havdala</button>
  </section>`;
}

function CarteBloc({ bloc, ms, lieu, rite, ouvrir, ouvrirFete, ouvrirEtude }) {
  const p = parachaDeLaSemaine(bloc.premier, lieu.israel);
  const titre = bloc.fete ? bloc.nom : `Chabbat ${p.texte}`;
  return html`<section className="carte carte-active mt-6 px-5 py-5">
    <div className="flex items-center gap-4">
      <${IconeBougies} taille=${52} />
      <div className="flex-1"><h2 className="font-titre text-[26px] leading-[1.1]">${titre}</h2>
        <p className="mt-0.5 text-[16px] text-or-clair">Allumage dans ${duree(bloc.entree - ms)}</p></div>
    </div>
    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-or/20 pt-4">
      <div><dt className="text-[15px] text-sable">Bougies ce soir</dt><dd className="font-titre text-[32px] leading-tight">${hhmm(bloc.entree, lieu.tz)}</dd></div>
      <div><dt className="text-[15px] text-sable">${havdalaReportee(bloc.dernier, lieu.israel) ? 'Sortie' : 'Havdala'} ${JOURS[jourSemaine(bloc.dernier)]}</dt><dd className="font-titre text-[32px] leading-tight">${hhmm(bloc.fin, lieu.tz)}</dd></div>
    </dl>
    <p className="mt-3 text-[16px] leading-snug">${annonceSansTefilines(bloc, lieu, rite)}</p>
    <button type="button" onClick=${ouvrir} className="bouton-ligne mt-4 w-full">La bénédiction des bougies</button>
    ${!bloc.fete && !p.fete && html`<button type="button" onClick=${() => ouvrirEtude({ page: 'paracha', ...parachaAPreparer(bloc.premier, lieu.israel) })} className="bouton-ligne mt-3 w-full">La paracha racontée</button>`}
    ${bloc.fete && html`<button type="button" onClick=${() => ouvrirFete(ficheDe({ id: bloc.ids[0] }), bloc.premier)} className="bouton-texte">Tout savoir sur ${FETES[ficheDe({ id: bloc.ids[0] })].nom}</button>`}
  </section>`;
}

/** Toute la semaine : les heures du prochain Chabbat, ou de la fête, et la paracha à lire */
function CarteSemaine({ bloc, lieu, rite, civil, deuil, ouvrirFete, ouvrirEtude }) {
  const p = parachaDeLaSemaine(bloc.premier, lieu.israel);
  const veille = bloc.premier - 1;
  const lire = parachaAPreparer(bloc.premier, lieu.israel);
  return html`<article className="carte mt-4 px-5 py-5">
    <div className="flex items-center gap-4"><${IconeBougies} taille=${46} className="shrink-0" />
      <div className="min-w-0 flex-1"><h3 className="font-titre text-[25px] leading-[1.1]">${bloc.fete ? bloc.nom : `Chabbat ${p.texte}`}</h3>
        <p className="mt-0.5 text-[16px] leading-snug text-sable">${jourRelatif(veille, civil)} soir</p></div></div>
    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-or/20 pt-3.5">
      <div><dt className="text-[15px] leading-tight text-sable">Bougies ${JOURS[jourSemaine(veille)]}</dt><dd className="font-titre text-[30px] leading-tight">${hhmm(bloc.entree, lieu.tz)}</dd></div>
      <div><dt className="text-[15px] leading-tight text-sable">${havdalaReportee(bloc.dernier, lieu.israel) ? 'Sortie' : 'Havdala'} ${JOURS[jourSemaine(bloc.dernier)]}</dt><dd className="font-titre text-[30px] leading-tight">${hhmm(bloc.fin, lieu.tz)}</dd></div></dl>
    ${bloc.fete && html`<p className="mt-3 text-[16px] leading-snug">${annonceSansTefilines(bloc, lieu, rite)}</p>`}
    ${bloc.fete
      ? html`<button type="button" onClick=${() => ouvrirFete(ficheDe({ id: bloc.ids[0] }), bloc.premier)} className="bouton-ligne mt-4 w-full">Tout savoir sur ${FETES[ficheDe({ id: bloc.ids[0] })].nom}</button>`
      : !deuil && html`<button type="button" onClick=${() => ouvrirEtude({ page: 'paracha', ...lire })} className="bouton-ligne mt-4 w-full">${lire.nums.map(nomParacha).join('-')}, la paracha racontée</button>`}
  </article>`;
}

/** Les psaumes du jour, à lire en entier ou un peu */
function CarteTehilim({ n, niveau, lus, ouvrirEtude }) {
  const plages = tehilimDuJour(n);
  return html`<button type="button" onClick=${() => ouvrirEtude({ page: 'tehilim-jour', n })} className="carte mt-3 flex w-full items-center gap-4 px-5 py-4 text-left">
    <${IconeLivre} taille=${34} className="shrink-0 text-or-clair" />
    <span className="min-w-0 flex-1"><span className="block font-titre text-[23px] leading-tight">Téhilim du jour</span>
      <span className="mt-0.5 block text-[16px] leading-snug text-sable">${lus ? html`<span className="font-semibold text-or-clair">Lus aujourd’hui</span>` : `${nomDesTehilim(plages)}, ${dureeTehilim(plages, niveau)}`}</span></span>
    <${IconeSuite} taille=${22} className="shrink-0 text-or-clair" /></button>`;
}

function PrieresDuBloc({ bloc, lieu }) {
  const p = parachaDeLaSemaine(bloc.premier, lieu.israel);
  return html`<section className="carte carte-active mt-7 px-5 py-5">
    <div className="flex items-center gap-4"><${IconeBougies} taille=${48} />
      <h2 className="flex-1 font-titre text-[26px] leading-[1.1]">${bloc.fete ? bloc.nom : `Chabbat ${p.texte}`}</h2></div>
    <dl className="mt-4 border-t border-or/20 pt-2">
      ${prieresDuBloc(bloc).map(({ n, priere }) => {
        const f = fenetres(lieu, n)[priere];
        return html`<div key=${`${n}${priere}`} className="flex items-baseline justify-between gap-3 py-1.5 text-[17px]">
          <dt>${NOMS[priere]} <span className="text-sable">${JOURS[jourSemaine(n)]}</span></dt>
          <dd className="tabular-nums text-or-clair">${hhmm(f.debut, lieu.tz)} à ${hhmm(f.limite, lieu.tz)}</dd>
        </div>`;
      })}
    </dl>
    <p className="mt-3 text-[16px] leading-snug">${bloc.fete ? 'Pas de téfilines pendant la fête.' : 'Pas de téfilines à Chabbat.'}</p>
    <p className="mt-1 text-[15px] leading-snug text-sable">Après la havdala, tu pourras noter les prières que tu as faites.</p>
  </section>`;
}

function CarteRattrapage({ bloc, suivi, cocher }) {
  // Minha de la veille se dit souvent juste après l'allumage : on la note ici, sauf si elle l'a déjà été sur le moment
  const veille = { n: bloc.premier - 1, priere: 'minha' };
  const liste = [...(suivi[cle(veille.n)]?.minha > 1 ? [] : [veille]), ...prieresDuBloc(bloc)];
  return html`<section className="carte mt-6 px-5 py-5">
    <h2 className="font-titre text-[25px] leading-tight">Et ${pendant(bloc)} ?</h2>
    <p className="mt-1 text-[16px] leading-snug text-sable">Note ce que tu as prié. ${bloc.fete ? 'Une fête' : 'Chabbat'} ne casse jamais ta série.</p>
    <ul className="mt-3 flex flex-col">
      ${liste.map(({ n, priere }) => {
        const faite = Boolean(suivi[cle(n)]?.[priere]);
        return html`<li key=${`${n}${priere}`}><button type="button" aria-pressed=${faite} onClick=${() => cocher(n, priere, true)} className=${cx('rattrapage', faite && 'faite-oui')}>
          <span className="faite-rond" aria-hidden="true">${faite && html`<${IconeCoche} taille=${20} className="coche" />`}</span>
          <span className="flex-1 text-left text-[17px]">${NOMS[priere]} <span className="text-sable">${JOURS[jourSemaine(n)]}</span></span>
        </button></li>`;
      })}
    </ul>
  </section>`;
}

function CarteJeune({ jeune, ms, lieu, civil, ouvrirFete }) {
  const jourDebut = jourCivil(jeune.debut, lieu);
  const jourFin = jourCivil(jeune.fin, lieu);
  const heures = [hhmm(jeune.debut, lieu.tz), hhmm(jeune.fin, lieu.tz)];
  return html`<section className="carte mt-6 px-5 py-5">
    <h2 className="font-titre text-[25px] leading-tight">${jeune.nom}</h2>
    <p className="mt-1 text-[17px] leading-snug">${jeune.enCours
      ? html`Il se termine à <strong className="text-or-clair">${hhmm(jeune.fin, lieu.tz)}</strong>, dans ${duree(jeune.fin - ms)}.`
      : (jourDebut === jourFin
        ? html`${jourRelatif(jourDebut, civil)}, de <strong className="text-or-clair">${heures[0]}</strong> à <strong className="text-or-clair">${heures[1]}</strong>.`
        : html`Il commence à <strong className="text-or-clair">${heures[0]}</strong> et se termine ${jourRelatif(jourFin, civil).toLowerCase()} à <strong className="text-or-clair">${heures[1]}</strong>.`)}</p>
    <p className="mt-2 text-[15px] leading-snug text-sable">Si le jeûne est un risque pour ta santé, demande à un médecin et à un rabbin.</p>
    <button type="button" onClick=${() => ouvrirFete(jeune.id, jeune.jour)} className="bouton-ligne mt-4 w-full">Pourquoi ce jeûne ?</button>
  </section>`;
}

/* ---------- Semaine ---------- */

const INITIALES = ['D', 'L', 'M', 'M', 'J', 'V', 'C'];

function Semaine({ profil, suivi, n, ouvrirParcours }) {
  const { israel } = profil.ville;
  const jours = semaine(n, suivi, profil.objectif, israel);
  const suite = serie(n, suivi, profil.objectif, israel);
  const total = jours.reduce((t, j) => t + j.prieres, 0);
  return html`<section className="mt-10">
    <h2 className="titre titre-section">TA SEMAINE</h2>
    <div className="carte mt-4 px-4 pb-5 pt-5">
      <ol className="grid grid-cols-7">
        ${jours.map((j, i) => html`<li key=${j.n} className="flex flex-col items-center gap-1.5" aria-label=${`${JOURS[i]} : ${j.saint && !j.prieres ? 'jour de repos' : `${j.prieres} prière${j.prieres > 1 ? 's' : ''}`}`}>
          <${Etoile} taille=${36} allumees=${pointesAllumees(suivi[cle(j.n)])} pleine=${(j.saint && !j.futur) || j.prieres === 3} attenuee=${(j.saint && j.prieres < 3) || j.futur} />
          <span className=${cx('text-[14px]', j.aujourdhui ? 'font-bold text-or-clair' : 'text-sable')}>${INITIALES[i]}</span>
        </li>`)}
      </ol>
      <div className="mt-4 border-t border-or/15 px-1 pt-4">
        <p className="font-titre text-[27px] leading-tight">${suite > 1 ? `${suite} jours de suite` : (suite === 1 ? 'Premier jour de ta série' : 'Ta série commence ici')}</p>
        <p className="mt-1 text-[16px] leading-snug text-sable">Objectif : ${OBJECTIFS[profil.objectif].toLowerCase().replace('minha', 'Minha')}${profil.objectif === 'tefilines' ? ', sauf Chabbat et fêtes' : ''}</p>
        <p className="mt-0.5 text-[16px] leading-snug text-sable">${total === 0 ? 'Aucune prière notée depuis dimanche.' : `${total} prière${total > 1 ? 's' : ''} notée${total > 1 ? 's' : ''} depuis dimanche.`}</p>
        <button type="button" onClick=${ouvrirParcours} className="-mb-2 mt-2 flex min-h-12 w-full items-center justify-between text-left text-[16px] font-semibold text-or-clair">Ton parcours et tes étapes<${IconeSuite} taille=${20} /></button>
      </div>
    </div>
  </section>`;
}

/* ---------- Horaires ---------- */

function Horaires({ lieu, rite, ms, civil }) {
  const passes = ms >= zmanim(lieu, dateCivile(civil)).nuit; // le soir, on montre d'office ceux de demain
  const [choix, setChoix] = useState(null);
  const demain = choix ?? passes;
  const z = zmanim(lieu, dateCivile(civil + (demain ? 1 : 0)));
  return html`<section className="mt-10">
    <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2.5">
      <h2 className="titre titre-section">HORAIRES</h2>
      <div className="flex rounded-full border border-or/25 p-1 text-[15px] font-semibold" role="radiogroup" aria-label="Jour affiché">
        ${[[false, 'Aujourd’hui'], [true, 'Demain']].map(([v, nom]) => html`<button key=${nom} type="button" role="radio" aria-checked=${demain === v} onClick=${() => setChoix(v)}
          className=${cx('min-h-9 rounded-full px-3.5', demain === v ? 'bg-or text-nuit' : 'text-sable')}>${nom}</button>`)}
      </div>
    </div>
    <${ListeHoraires} complet rite=${rite} lieu=${lieu} n=${civil + (demain ? 1 : 0)} ms=${demain ? null : ms} />
    <p className="mt-3 text-[15px] leading-snug text-sable">Une heure solaire dure ${Math.round((z.heureSolaire / HEURE) * 60)} minutes ${demain ? 'demain' : 'aujourd’hui'} : c’est un douzième du temps entre le lever et le coucher du soleil.</p>
  </section>`;
}

/* ---------- Phrase du jour ---------- */

function Verset({ n, annoncer }) {
  const v = versetDuJour(n);
  const envoyer = async () => { if (await partager(`« ${v.fr} »\n${v.source}`) === 'copie') annoncer('Phrase copiée, colle-la où tu veux'); };
  return html`<section className="mt-10">
    <h2 className="titre titre-section">PHRASE DU JOUR</h2>
    <figure className="carte mt-4 px-6 pb-4 pt-7 text-center">
      <blockquote>
        <p lang="he" dir="rtl" className="text-balance font-hebreu text-[25px] leading-[1.65] text-or-clair">${v.he}</p>
        <p className="mt-3 text-balance text-[18px] leading-[1.5]">${v.fr}</p>
      </blockquote>
      <figcaption className="mt-3 text-[15px] text-sable">${v.source}</figcaption>
      <button type="button" onClick=${envoyer} className="mx-auto mt-2 flex min-h-12 items-center gap-2 px-4 text-[16px] font-semibold text-or-clair"><${IconePartager} taille=${20} />Partager</button>
    </figure>
  </section>`;
}
