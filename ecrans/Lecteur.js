// Lecteur du Siddour, en plein écran : une page de garde, une page par section, une page de fin.

import { html, useState, useEffect, useMemo, useRef, useCallback, cx } from '../composants/base.js';
import { PageTexte, tailles } from '../composants/PageTexte.js';
import { Feuille } from '../composants/Feuille.js';
import { ReglagesLecture, APropos } from '../composants/ReglagesLecture.js';
import { Etoile, pointesAllumees } from '../composants/Etoile.js';
import { Particules } from '../composants/Particules.js';
import { BoutonFaite } from '../composants/BoutonFaite.js';
import { Direction, FeuilleBoussole } from '../composants/Boussole.js';
import { AvisOmer } from '../composants/AvisOmer.js';
import { IconeFermer, IconeTexte, IconeCoche, IconeChevron, IconeFavori } from '../composants/Icones.js';
import { NOMS, NOMS_HE, PRIERES, jourDePriere, lendemain, fenetres, statut, peutSeNoter } from '../logique/journee.js';
import { contexteOffice, autreOffice, jourDeLOffice, particularites, manquesDuJour } from '../logique/office.js';
import {
  chargerTexte, riteDuTexte, jourDuTexte, preparer, minutes, enMinutes, enPhrase, lectureDuJour, lectureEnCours, ESSENTIEL, essentielDit,
} from '../logique/lecture.js';
import { cle, dateHebraiqueFr } from '../logique/calendrier.js';
import { hhmm, duree, MINUTE } from '../logique/zmanim.js';
import { tefilinesLe } from '../logique/mitsvot.js';
import { maintenant, useHorloge } from '../logique/horloge.js';
import { dateFr, majuscule } from '../logique/dates.js';
import { useRetour } from '../logique/retour.js';
import { garderEcranAllume } from '../logique/ecran.js';

const DROIT = { chema: 'droit au Chéma', amida: 'droit à l’Amida' };
const DIT = { chaharit: 'le Chéma et l’Amida', minha: 'l’Amida', arvit: 'le Chéma et l’Amida' };

const total = (sections, niveau) => sections.filter((x) => !x.facultatif).reduce((t, x) => t + minutes(x.mots, niveau), 0);

export function Lecteur({ profil, priere, jour, reprendre, suivi, reglages: r, regler, lecture, garder, noter, favoris, basculer, mitsvot, liste, cocherMitsva, fermer }) {
  const lieu = profil.ville;
  const rite = riteDuTexte(profil);
  const [n] = useState(() => jour ?? jourDePriere(maintenant(), lieu));
  const f = fenetres(lieu, n)[priere];
  const autre = autreOffice(priere, n, lieu.israel);
  // On ne note pas une prière avant son heure, ni un jour qui a un autre office
  const peutNoter = !autre && peutSeNoter(f, maintenant());
  // Lue en avance, elle garde sa place à part : quand l'heure vient, rien n'est encore dit et on repart du début
  const avance = !autre && !peutNoter;
  const [enAvance] = useState(avance);
  const valable = (p) => (p && (!p.avance || enAvance) ? p : null);
  const place = valable(lectureDuJour(lecture, n, priere));
  const ranger = useCallback((changer) => garder(n, priere, (p) => {
    const suite = changer(valable(p));
    return suite && { ...suite, avance: avance || undefined };
  }), [n, priere, garder, avance]);
  const [texte, setTexte] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [essai, setEssai] = useState(0);
  const [page, setPage] = useState(() => (reprendre && place && !place.finie ? place.section : 'garde'));
  const [depart, setDepart] = useState(() => (reprendre && place && !place.finie ? place.bloc : null));
  const [feuille, setFeuille] = useState(null); // 'reglages' | 'sommaire' | 'pause' | 'textes' | 'boussole'
  const [entete, setEntete] = useState(true);
  const barre = useRef(null);

  useEffect(() => {
    let actif = true;
    setErreur(false);
    chargerTexte(priere, rite).then((t) => actif && setTexte(t), () => actif && setErreur(true));
    return () => { actif = false; };
  }, [priere, rite, essai]);

  const nTexte = jourDuTexte(priere, n, lieu.israel);
  const contexte = useMemo(() => contexteOffice(priere, nTexte, lieu, { rite, minyan: r.minyan, jourReel: n }), [priere, nTexte, n, lieu, rite, r.minyan]);
  const sections = useMemo(() => (texte ? preparer(texte, contexte, r.court) : []), [texte, contexte, r.court]);
  const faites = place?.faites ?? [];
  // Si la section ouverte n'est plus à dire (passage de « minyan » à « seul », version courte), on prend la suivante
  const ordre = texte ? texte.sections.map((s) => s.id) : [];
  const section = page === 'garde' || page === 'fin' ? undefined
    : sections.find((s) => s.id === page) ?? sections.find((s) => ordre.indexOf(s.id) > ordre.indexOf(page));
  const index = sections.indexOf(section);
  const idSection = section?.id;

  const dejaNotee = Boolean(suivi[cle(n)]?.[priere]);
  const complete = essentielDit(priere, faites);

  // L'écran reste allumé pendant qu'on lit, ou qu'on cherche Jérusalem
  const allume = Boolean(section) || feuille === 'boussole';
  useEffect(() => (allume ? garderEcranAllume() : undefined), [allume]);

  const ouverte = useRef(0); // moment où la page affichée est arrivée
  const ouvrir = (id, bloc = null) => { ouverte.current = Date.now(); setFeuille(null); setEntete(true); setDepart(bloc); setPage(id); };
  const garderPlace = useCallback((bloc) => ranger((p) => ({ faites: [], ...p, section: idSection, bloc, finie: false })), [idSection, ranger]);
  const cocher = (id) => ranger((p) => {
    const avant = p?.faites ?? [];
    return { section: idSection, bloc: 0, ...p, faites: avant.includes(id) ? avant.filter((x) => x !== id) : [...avant, id] };
  });

  /** Fin d'une section : on la coche et on passe à la suivante */
  const continuer = () => {
    if (Date.now() - ouverte.current < 500) return; // un double appui ne valide pas aussi l'étape suivante
    const suite = sections[index + 1];
    const dites = [...new Set([...faites, idSection])];
    ranger((p) => ({ ...p, section: suite?.id ?? idSection, bloc: 0, finie: !suite, faites: dites }));
    if (suite) ouvrir(suite.id); else terminer(essentielDit(priere, dites));
  };
  const terminer = (entiere) => {
    if (peutNoter && !dejaNotee) noter(n, priere, !entiere);
    ranger((p) => ({ ...p, finie: true }));
    ouvrir('fin');
  };
  const commencee = page !== 'garde' && page !== 'fin' && lectureEnCours(place);
  const quitter = () => { if (commencee && !dejaNotee && peutNoter) setFeuille('pause'); else fermer(); };
  useRetour(true, () => fermer(commencee));

  // À la fin de Cha'harit, on aide à enlever les téfilines et à les noter : si on les suit, ou si on vient de lire leur page
  const porteTefilines = priere === 'chaharit' && !autre && !contexte.neufAv && tefilinesLe(n, lieu, rite) !== 'non'
    && (faites.includes('tallit') || profil.objectif === 'tefilines' || Boolean(liste?.suivies.includes('tefilines')));

  const favori = favoris.includes(`${priere}/${idSection}`);
  const suivante = sections[index + 1];
  return html`<div className="lecteur" style=${tailles(r)} role="dialog" aria-modal="true" aria-label=${NOMS[priere]}>
    ${erreur && html`<div className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="font-titre text-[25px] leading-tight">Le texte de ${NOMS[priere]} n’a pas pu se charger.</p>
      <p className="mt-2 text-[17px] leading-snug text-sable">Vérifie ta connexion, puis réessaie.</p>
      <button type="button" onClick=${() => setEssai(essai + 1)} className="bouton-ligne mt-6 px-8">Réessayer</button>
      <button type="button" onClick=${fermer} className="bouton-texte">Fermer</button></div>`}
    ${!erreur && !texte && html`<p className="flex h-full items-center justify-center text-[17px] text-sable" role="status">Ouverture du Siddour…</p>`}

    ${texte && page === 'garde' && html`<${Garde} ...${{ profil, priere, n, nTexte, autre, contexte, texte, sections, faites, r, regler, place, f, ouvrir, setFeuille, moment: suivi[cle(n)]?.[priere] }} />`}
    ${section && html`<${PageTexte} key=${`${idSection}-${texte.rite}`} section=${section} r=${r} noms=${contexte.noms} depart=${depart} surPlace=${garderPlace} barre=${barre} setEntete=${setEntete}
      avant=${section.amida && html`<${Direction} lieu=${lieu} ouvrir=${() => setFeuille('boussole')} className="mb-7" />${r.minuteur > 0 && html`<${Minuteur} min=${r.minuteur} />`}` || section.id === 'omer' && html`<${AvisOmer} blocs=${texte.sections.find((x) => x.id === 'omer').blocs} ms=${maintenant()} lieu=${lieu} />`}
      bandeau=${depart > 0 && html`<span>Tu reprends là où tu en étais.</span><button type="button" onClick=${() => { ranger(() => null); ouvrir('garde'); }} className="min-h-11 shrink-0 px-2 font-semibold text-or-clair">Recommencer</button>`}>
      <button type="button" onClick=${continuer} className="bouton-or gap-2.5"><${IconeCoche} taille=${22} />${suivante ? 'C’est dit, je continue' : `J’ai fini ${NOMS[priere]}`}</button>
      ${suivante && html`<p className="mt-3 text-center text-[16px] text-sable">Ensuite : ${enPhrase(suivante.titre)}, environ ${minutes(suivante.mots, profil.niveau)} min</p>
        <button type="button" onClick=${quitter} className="bouton-texte">M’arrêter ici</button>`}
    <//>`}
    ${page === 'fin' && texte && html`<${Fin} ...${{ profil, priere, n, suivi, peutNoter, autre, fermer }}
      tefilines=${porteTefilines && html`<${FinTefilines} lieu=${lieu} heure=${mitsvot[cle(n)]?.tefilines} cocher=${() => cocherMitsva(n, 'tefilines')} />`} />`}

    ${page !== 'fin' && html`<header className=${cx('lecteur-entete', !entete && 'lecteur-entete-cachee')}>
      <button type="button" onClick=${quitter} className="bouton-icone" aria-label="Fermer le Siddour"><${IconeFermer} /></button>
      ${section
        ? html`<button type="button" onClick=${() => setFeuille('sommaire')} className="flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5" aria-label=${`${section.titre}, étape ${index + 1} sur ${sections.length}. Voir le sommaire`}>
            <span className="titre-entete">${section.titre}</span><${IconeChevron} taille=${18} className="shrink-0 text-or-clair" /></button>
          <button type="button" onClick=${() => basculer(`${priere}/${idSection}`)} aria-pressed=${favori} aria-label=${favori ? 'Retirer des favoris' : 'Ajouter aux favoris'} className="bouton-icone"><${IconeFavori} plein=${favori} /></button>`
        : html`<span className="flex-1" />`}
      <button type="button" onClick=${() => setFeuille('reglages')} className="bouton-icone" aria-label="Réglages de lecture" disabled=${!texte}><${IconeTexte} /></button>
    </header>`}
    ${section && html`<${Progression} sections=${sections} faites=${faites} index=${index} barre=${barre} />`}

    ${feuille === 'reglages' && html`<${Feuille} titre="Lecture" voile=${false} fermer=${() => setFeuille(null)}><${ReglagesLecture} r=${r} regler=${regler} /><//>`}
    ${feuille === 'textes' && html`<${Feuille} titre="À propos des textes" fermer=${() => setFeuille(null)}><${APropos} rite=${rite} /><//>`}
    ${feuille === 'boussole' && html`<${FeuilleBoussole} lieu=${lieu} fermer=${() => setFeuille(null)} />`}
    ${feuille === 'sommaire' && html`<${Feuille} titre=${NOMS[priere]} fermer=${() => setFeuille(null)}>
      <${Etapes} texte=${texte} sections=${sections} faites=${faites} niveau=${profil.niveau} actuelle=${idSection} ouvrir=${ouvrir} cocher=${cocher} />
      <button type="button" onClick=${() => ouvrir('garde')} className="bouton-texte">Revenir à la page de garde</button><//>`}
    ${feuille === 'pause' && html`<${Feuille} titre="Tu t’arrêtes ici ?" fermer=${() => setFeuille(null)}>
      <p className="text-[17px] leading-snug text-sable">Ta place est gardée : tu reprendras exactement au même endroit.</p>
      <button type="button" onClick=${fermer} className="bouton-or mt-5">Reprendre plus tard</button>
      <button type="button" onClick=${() => terminer(complete)} className="bouton-ligne mt-3 w-full">${complete ? `J’ai fini ${NOMS[priere]}` : 'Valider une prière partielle'}</button>
      <p className="mt-2.5 text-center text-[15px] leading-snug text-sable">${complete ? `Tu as dit ${DIT[priere]} : l’essentiel est fait.` : 'Même une partie compte dans ta journée.'}</p>
      <button type="button" onClick=${() => setFeuille(null)} className="bouton-texte">Continuer la lecture</button><//>`}
  </div>`;
}

/* ---------- Page de garde ---------- */

/** Où en est-on par rapport à l'heure ? { texte, presse }. attend : ce qui demande un peu plus de lumière, le matin. */
function situer({ priere, autre, s, f, ms, tz, sections, niveau, enCours, demain, attend }) {
  const nom = NOMS[priere];
  const fort = (x) => html`<strong className="text-ivoire">${x}</strong>`;
  if (autre) return { texte: html`${autre} a son propre office, prévu dans une prochaine version. Voici ${nom} des jours de semaine, pour t’entraîner.${priere === 'chaharit' ? html` ${fort(autre === 'Chabbat' ? 'Pas de téfilines à Chabbat.' : 'Pas de téfilines les jours de fête.')}` : ''}` };
  if (s === 'faite') return { texte: 'Déjà notée aujourd’hui. Tu peux la relire autant que tu veux.' };
  if (demain) return { texte: html`${nom} commence ${demain} à ${fort(hhmm(f.debut, tz))}. Tu peux la lire dès maintenant pour te préparer, rien ne sera noté.` };
  if (s === 'a-venir' && peutSeNoter(f, ms)) return { texte: html`La nuit tombe à ${fort(hhmm(f.debut, tz))}. Si ta communauté dit ${nom} avant, fais comme elle, puis relis le Chéma après cette heure.` };
  if (s === 'a-venir') return { texte: html`${nom} commence à ${fort(hhmm(f.ouverture, tz))}. Tu peux lire dès maintenant, elle ne sera notée qu’à partir de cette heure.` };
  if (s === 'passee') return { texte: html`L’heure de ${nom} s’est terminée à ${hhmm(f.tardive ?? f.limite, tz)}. Si tu l’as dite à temps, tu peux encore la noter.` };
  if (s === 'encore-possible') return { texte: html`L’heure limite, ${hhmm(f.limite, tz)}, est passée. Tu peux encore la dire jusqu’à ${fort(hhmm(f.tardive, tz))}.`, presse: !enCours && f.tardive - ms < (total(sections, niveau) + 2) * MINUTE };

  if (priere === 'chaharit' && ms < f.debut) return { texte: html`Le meilleur moment commence à ${fort(hhmm(f.debut, tz))}, au lever du soleil. Si tu ne peux pas attendre, tu peux déjà prier.${ms < f.clair ? html` Mais attends ${fort(hhmm(f.clair, tz))}, qu’il fasse assez clair, pour ${attend}.` : ''}` };

  // Le matin, le Chéma a sa propre limite, avant celle de la prière
  if (f.chema > ms) {
    const jusquAuChema = total(sections.slice(0, sections.findIndex((x) => x.id === 'chema') + 1), niveau);
    const presse = !enCours && f.chema - ms < jusquAuChema * MINUTE;
    return { presse, texte: presse
      ? html`Le Chéma se dit avant ${fort(hhmm(f.chema, tz))}, dans ${duree(f.chema - ms)}. Commence par lui.`
      : html`Le Chéma se dit avant ${fort(hhmm(f.chema, tz))}, et toute la prière avant ${fort(hhmm(f.limite, tz))}.` };
  }
  const presse = !enCours && f.limite - ms < (total(sections, niveau) + 2) * MINUTE;
  return { presse, texte: presse
    ? html`Il te reste ${fort(duree(f.limite - ms))}, jusqu’à ${hhmm(f.limite, tz)}. Commence par ${ESSENTIEL[priere][0] === 'chema' ? 'le Chéma et l’Amida' : 'l’Amida'}, c’est l’essentiel.`
    : html`À dire avant ${fort(hhmm(f.limite, tz))}. Il te reste ${duree(f.limite - ms)}.` };
}

function Garde({ profil, priere, n, nTexte, autre, contexte, texte, sections, faites, r, regler, place, f, ouvrir, setFeuille, moment }) {
  const ms = useHorloge();
  const lieu = profil.ville;
  const soir = priere === 'arvit';
  const enCours = lectureEnCours(place);
  const premiere = sections.find((x) => !x.facultatif || profil.niveau === 'toujours') ?? sections[0];
  const essentiel = ESSENTIEL[priere][0];
  const demain = lendemain(n, ms, lieu);
  const attend = contexte.neufAv ? 'le Chéma' : (tefilinesLe(n, lieu, riteDuTexte(profil)) === 'non' ? 'le tallit et le Chéma' : 'le tallit, les téfilines et le Chéma');
  const { texte: quand, presse } = situer({ priere, autre, s: statut(f, ms, Boolean(moment)), f, ms, tz: lieu.tz, sections, niveau: profil.niveau, enCours, demain, attend });
  const manques = manquesDuJour(contexte);
  // Durée des deux versions de Cha'harit
  const durees = useMemo(() => texte.parties && [true, false].map((court) => total(preparer(texte, contexte, court), profil.niveau)), [texte, contexte, profil.niveau]);
  const jour = `${majuscule(dateFr(nTexte))}${soir ? ' au soir' : ''}`;

  return html`<div className="fondu flex h-full flex-col">
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="mx-auto max-w-[480px] px-5 pb-8 pt-[calc(max(4px,var(--haut))+58px)]">
        <div className="text-center">
          <p lang="he" dir="rtl" className="garde-he">${NOMS_HE[priere]}</p>
          <h1 className="titre mt-1 text-[30px] text-ivoire">${NOMS[priere].toUpperCase()}</h1>
          <p className="mx-auto mt-3 max-w-[22rem] text-balance text-[17px] leading-snug text-sable">${jour}, ${dateHebraiqueFr(jourDeLOffice(priere, nTexte))}</p>
          <p className="mx-auto mt-2 max-w-[21rem] text-balance text-[17px] leading-snug text-sable">${quand}</p>
        </div>

        <section className="carte mt-7 px-5 py-5">
          <h2 className="font-titre text-[23px] leading-tight text-or-clair">${nTexte === n ? majuscule(demain ?? (soir ? 'ce soir' : 'aujourd’hui')) : jour}</h2>
          <ul className="mt-1.5">${particularites(contexte, lieu).map((p) => html`<li key=${p} className="particularite">${p}</li>`)}</ul>
          <p className="mt-2 text-[15px] leading-snug text-cendre">Dans le texte, ces passages sont déjà à leur place.</p>
          ${manques.map((m) => html`<p key=${m} className="mt-3 text-[16px] leading-snug text-or-clair">${m}</p>`)}
        </section>
        <${Direction} lieu=${lieu} ouvrir=${() => setFeuille('boussole')} className="mt-3" />

        <section className="mt-7">
          <h2 className="font-titre text-[23px] leading-tight text-or-clair">Comment veux-tu lire ?</h2>
          <${ReglagesLecture} r=${r} regler=${regler} court />
        </section>

        <section className="mt-7">
          <div className="flex items-baseline justify-between"><h2 className="font-titre text-[23px] leading-tight text-or-clair">Les étapes</h2>
            ${!durees && html`<p className="text-[16px] text-sable">environ ${enMinutes(total(sections, profil.niveau))}</p>`}</div>
          ${durees && html`<div role="radiogroup" aria-label="Longueur de la prière" className="mt-3 grid grid-cols-2 gap-2">
            ${[['L’essentiel', true], ['Tout Cha’harit', false]].map(([nom, court], i) => html`<button key=${nom} type="button" role="radio" aria-checked=${r.court === court} onClick=${() => regler({ court })}
              className=${cx('version', r.court === court && 'version-active')}><span className="block text-[17px] font-semibold leading-tight">${nom}</span><span className="block text-[15px]">environ ${enMinutes(durees[i])}</span></button>`)}
          </div>
          <p className="mt-2.5 text-[15px] leading-snug text-cendre">${r.court ? 'Les bénédictions du matin, Achré, le Chéma et l’Amida. Parfait pour commencer, ou quand le temps manque.' : 'Toute la prière du matin, avec les psaumes et les passages de fin.'}</p>`}
          <${Etapes} texte=${texte} sections=${sections} faites=${faites} niveau=${profil.niveau} ouvrir=${ouvrir} />
        </section>

        <button type="button" onClick=${() => setFeuille('textes')} className="carte mt-6 block w-full px-5 py-4 text-left text-[16px] leading-snug text-sable">
          <strong className="block text-ivoire">Version de travail, à faire relire</strong>
          Le français et la phonétique sont une première version. Voir d’où viennent les textes.</button>
      </div>
    </div>
    <div className="garde-pied">
      ${enCours && html`<button type="button" onClick=${() => ouvrir(place.section, place.bloc)} className="bouton-or">Reprendre où j’en étais</button>`}
      ${!enCours && (presse
        ? html`<button type="button" onClick=${() => ouvrir(essentiel)} className="bouton-or">Aller ${DROIT[essentiel]}</button>
            <button type="button" onClick=${() => ouvrir(premiere.id)} className="bouton-texte">Commencer par ${enPhrase(premiere.titre)}</button>`
        : html`<button type="button" onClick=${() => ouvrir(premiere.id)} className="bouton-or">Commencer</button>
            <button type="button" onClick=${() => ouvrir(essentiel)} className="bouton-texte">Peu de temps ? Va ${DROIT[essentiel]}</button>`)}
    </div>
  </div>`;
}

/** Liste des sections, cochables dans le sommaire. Cha'harit est rangée en parties. */
function Etapes({ texte, sections, faites, niveau, actuelle, ouvrir, cocher }) {
  const ici = useRef(null);
  // Dans le sommaire, on ouvre la liste sur l'étape en cours
  useEffect(() => {
    const boite = ici.current?.closest('.overflow-y-auto');
    if (boite) boite.scrollTop += ici.current.getBoundingClientRect().top - boite.getBoundingClientRect().top - boite.clientHeight / 3;
  }, []);
  const ligne = (s) => {
    const faite = faites.includes(s.id);
    const rond = html`<span className="faite-rond etape-rond" aria-hidden="true">${faite && html`<${IconeCoche} taille=${17} className="coche" />`}</span>`;
    return html`<li key=${s.id} ref=${s.id === actuelle ? ici : undefined} className=${cx('etape', faite && 'faite-oui', s.id === actuelle && 'etape-actuelle')}>
      ${cocher ? html`<button type="button" aria-pressed=${faite} aria-label=${faite ? `${s.titre} : dit. Toucher pour décocher` : `Cocher ${s.titre}`} onClick=${() => cocher(s.id)} className="grid h-12 w-10 shrink-0 place-items-center">${rond}</button>` : rond}
      <button type="button" onClick=${() => ouvrir(s.id)} className="flex min-h-13 flex-1 items-center gap-3 text-left">
        <span className="flex-1"><span className="block text-[17px] font-semibold leading-tight">${s.titre}</span>
          ${s.facultatif && html`<span className="block text-[15px] leading-tight text-cendre">${s.facultatif === true ? 'Si tu as le temps' : s.facultatif}</span>`}
          ${/^minyan/.test(s.si ?? '') && html`<span className="block text-[15px] leading-tight text-cendre">Avec un minyan</span>`}</span>
        <span className="text-[15px] text-sable">${minutes(s.mots, niveau)} min</span>
      </button>
    </li>`;
  };
  if (!texte.parties) return html`<ol className="mt-1.5">${sections.map(ligne)}</ol>`;
  return texte.parties.map((p) => {
    const liste = sections.filter((s) => s.partie === p.id);
    return liste.length > 0 && html`<section key=${p.id} className="mt-5"><h3 className="text-[16px] font-semibold text-or-clair">${p.titre}</h3><ol>${liste.map(ligne)}</ol></section>`;
  });
}

/** Barre fine en haut : une part par section, la part en cours se remplit avec la lecture */
function Progression({ sections, faites, index, barre }) {
  const dites = sections.filter((s) => faites.includes(s.id)).length;
  return html`<div className="progression" role="progressbar" aria-label="Étapes dites" aria-valuemin="0" aria-valuemax=${sections.length} aria-valuenow=${dites}>
    ${sections.map((s, i) => html`<span key=${s.id} style=${{ flexGrow: Math.sqrt(s.mots) }}>
      <i ref=${i === index ? barre : undefined} key=${`${s.id}${i === index}`} style=${{ transform: `scaleX(${faites.includes(s.id) && i !== index ? 1 : 0})` }} /></span>`)}
  </div>`;
}

/** Minuteur discret : un filet d'or s'étire en bas de l'écran, sans chiffre ni son */
function Minuteur({ min }) {
  const [lance, setLance] = useState(false);
  const [fini, setFini] = useState(false);
  return html`<div className="-mt-2 mb-8 text-center">
    ${lance
      ? html`<p className="text-[16px] text-sable" role="status">${fini ? `${min} minutes sont passées.` : 'Le filet d’or en bas de l’écran suit ton temps.'}</p>
          <span className=${cx('minuteur', fini && 'minuteur-fini')} style=${{ animationDuration: `${min * 60}s` }} onAnimationEnd=${() => setFini(true)} aria-hidden="true" />`
      : html`<button type="button" onClick=${() => setLance(true)} className="pastille">Lancer le minuteur de ${min} min</button>`}
  </div>`;
}

/* ---------- Page de fin ---------- */

/** Comment enlever ses téfilines, et de quoi noter la mitsva sans quitter la page */
function FinTefilines({ lieu, heure, cocher }) {
  const faite = Boolean(heure);
  return html`<article className="carte mb-5 flex items-center gap-3 py-4 pl-5 pr-3.5">
    <div className="min-w-0 flex-1"><h2 className="font-titre text-[23px] leading-none">Tes téfilines</h2>
      <p className="mt-1.5 text-[16px] leading-snug text-sable">Enlève celle de la tête, puis celle du bras.</p></div>
    <${BoutonFaite} nom="Téfilines" faite=${faite} libelle=${['Mises', 'Je les ai mises']} dire="J’ai mis les téfilines" heure=${heure > 1 ? `à ${hhmm(heure, lieu.tz)}` : ''} surClic=${cocher} />
  </article>`;
}

function Fin({ profil, priere, n, suivi, peutNoter, autre, tefilines, fermer }) {
  const jour = suivi[cle(n)] ?? {};
  const partielle = jour.partielles?.includes(priere);
  const [allume, setAllume] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAllume(true), 380); return () => clearTimeout(t); }, []);
  const toutes = PRIERES.every((p) => jour[p]);
  const avant = pointesAllumees({ ...jour, [priere]: undefined });
  const nom = NOMS[priere];
  const bravo = `Kol hakavod${profil.prenom ? ` ${profil.prenom}` : ''} !`;
  let titre = `${nom} est faite`;
  let phrase = bravo;
  if (!peutNoter) { titre = 'Fin de la lecture'; phrase = autre ? 'Belle préparation pour la semaine.' : `Rien n’est noté : l’heure de ${nom} n’est pas encore venue.`; } else if (partielle) { titre = 'C’est noté'; phrase = 'Tu as prié ce que tu pouvais aujourd’hui, et ça compte.'; } else if (toutes) phrase = `Tes trois prières du jour sont faites. ${bravo}`;
  return html`<div className="fondu relative flex h-full flex-col px-6">
    ${peutNoter && html`<${Particules} mode=${toutes && !partielle ? 'eclat' : 'flotter'} nombre=${toutes && !partielle ? 90 : 26} />`}
    <div className="relative flex flex-1 flex-col items-center justify-center text-center">
      <div className="lueur etoile-fin"><${Etoile} taille=${188} allumees=${allume && peutNoter ? pointesAllumees(jour) : avant} pleine=${allume && toutes} /></div>
      <h1 className="mt-10 font-titre text-[38px] leading-tight text-or-clair">${titre}</h1>
      <p className="mt-2 max-w-[19rem] text-balance text-[19px] leading-snug">${phrase}</p>
    </div>
    <div className="relative pb-[max(24px,env(safe-area-inset-bottom))]">${peutNoter && tefilines}<button type="button" onClick=${fermer} className="bouton-or">Terminer</button></div>
  </div>`;
}
