// Un seul passage en plein écran : une bénédiction du quotidien, un favori ou un résultat de recherche.

import { html, useState, useEffect, useMemo, cx } from '../composants/base.js';
import { PageTexte, tailles } from '../composants/PageTexte.js';
import { Feuille } from '../composants/Feuille.js';
import { ReglagesLecture } from '../composants/ReglagesLecture.js';
import { Interrupteur } from '../composants/Champs.js';
import { Direction, FeuilleBoussole } from '../composants/Boussole.js';
import { AvisOmer } from '../composants/AvisOmer.js';
import { IconeFermer, IconeTexte, IconeFavori, IconeCoche } from '../composants/Icones.js';
import { NOMS, jourDePriere, jourHebraique } from '../logique/journee.js';
import { contexteOffice, contexteBerakhot, quandSeDit, forcer } from '../logique/office.js';
import { chargerTexte, riteDuTexte, jourDuTexte, preparerSection } from '../logique/lecture.js';
import { maintenant } from '../logique/horloge.js';
import { useRetour } from '../logique/retour.js';
import { garderEcranAllume } from '../logique/ecran.js';

const choisis = (section, ou) => {
  const depart = { ...(section.choixDepart ? { [section.choixDepart]: true } : {}), ...(ou.choix ? { [section.choixDepart]: false, [ou.choix]: true } : {}) };
  // Un passage trouvé par la recherche peut dépendre d'un choix (« vin », « zimoun ») : on l'active
  for (const c of section.choix ?? []) if ((section.blocs[ou.bloc]?.si ?? '').split('+').includes(c.id)) depart[c.id] = true;
  return depart;
};

/** ou : { priere: 'berakhot' | 'chaharit' | 'minha' | 'arvit', id, bloc?, choix? } */
export function Extrait({ profil, ou, reglages: r, regler, favoris, basculer, ouvrirPriere, aller, fermer }) {
  const lieu = profil.ville;
  const rite = riteDuTexte(profil);
  const berakha = ou.priere === 'berakhot';
  const [texte, setTexte] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [choix, setChoix] = useState(null); // ce que l'utilisateur a coché : { vin: true }
  const [reglage, setReglage] = useState(false);
  const [boussole, setBoussole] = useState(false);
  const [entete, setEntete] = useState(true);
  const [ms] = useState(maintenant);
  useRetour(true, fermer);
  useEffect(() => garderEcranAllume(), []); // l'écran reste allumé pendant qu'on lit

  useEffect(() => {
    let actif = true;
    chargerTexte(ou.priere, rite).then((t) => actif && setTexte(t), () => actif && setErreur(true));
    return () => { actif = false; };
  }, [ou.priere, rite]);

  const source = texte?.sections.find((s) => s.id === ou.id);
  const coches = choix ?? (source ? choisis(source, ou) : {});
  const vue = useMemo(() => {
    if (!source) return null;
    const base = berakha
      ? contexteBerakhot(jourHebraique(ms, lieu), lieu, coches)
      : contexteOffice(ou.priere, jourDuTexte(ou.priere, jourDePriere(ms, lieu), lieu.israel), lieu, { rite, minyan: r.minyan, jourReel: jourDePriere(ms, lieu) });
    const si = [source.si, source.blocs[ou.bloc]?.si];
    const contexte = forcer(base, ...si);
    const quand = quandSeDit(base, ...si);
    const section = preparerSection(source, contexte);
    // Une bénédiction porte son nom (« Hamotsi ») ; l'occasion (« Le pain ») est rappelée dans l'en-tête
    if (berakha) section.titre = source.nom;
    // Ouvert un autre jour, « Aujourd’hui on ne dit pas… » ne serait plus vrai
    if (quand) section.intro = section.intro.replace(/^(Aujourd’hui|Ce soir)[^.]*\. ?/, '');
    return { section, contexte, quand };
  }, [source, ms, lieu, rite, r.minyan, JSON.stringify(coches)]);

  const cle = `${ou.priere}/${ou.id}`;
  const favori = favoris.includes(cle);
  const cocher = (id) => {
    const suite = { ...coches, [id]: !coches[id] };
    if (source.choix.length === 1 || source.choix.some((c) => suite[c.id])) setChoix(suite); // il en reste toujours un
  };
  const suite = source?.suite;

  return html`<div className="lecteur" style=${tailles(r)} role="dialog" aria-modal="true" aria-label=${source?.titre ?? 'Siddour'}>
    ${(erreur || (texte && !source)) && html`<div className="flex h-full flex-col items-center justify-center px-8 text-center">
      <p className="font-titre text-[25px] leading-tight">${erreur ? 'Ce texte n’a pas pu se charger.' : 'Ce passage n’existe pas dans ce rite.'}</p>
      <button type="button" onClick=${fermer} className="bouton-ligne mt-6 px-8">Fermer</button></div>`}
    ${!erreur && !texte && html`<p className="flex h-full items-center justify-center text-[17px] text-sable" role="status">Ouverture du Siddour…</p>`}

    ${vue && html`<${PageTexte} key=${`${cle}-${ou.bloc}-${rite}`} section=${vue.section} r=${r} noms=${vue.contexte.noms} depart=${ou.bloc ?? 0} repere=${ou.bloc ?? null} setEntete=${setEntete}
      bandeau=${vue.quand && ou.bloc > 0 && html`<span className="py-2.5">Ce passage se dit ${vue.quand}.</span>`}
      avant=${html`<${Avant} source=${source} coches=${coches} cocher=${cocher} quand=${vue.quand} jourSaint=${berakha && vue.contexte.jourSaint} />
        ${source.id === 'omer' && html`<${AvisOmer} blocs=${source.blocs} ms=${ms} lieu=${lieu} />`}
        ${source.amida && html`<${Direction} lieu=${lieu} ouvrir=${() => setBoussole(true)} className="mb-7" />`}`}>
      ${suite && html`<button type="button" onClick=${() => aller({ priere: 'berakhot', id: suite.id, choix: suite.choix })} className="bouton-ligne w-full">${suite.titre}</button>`}
      ${!berakha && html`<button type="button" onClick=${() => ouvrirPriere(ou.priere)} className="bouton-ligne w-full">Ouvrir ${NOMS[ou.priere]} en entier</button>`}
      <button type="button" onClick=${fermer} className="bouton-texte">Fermer</button>
    <//>`}

    <header className=${cx('lecteur-entete', !entete && 'lecteur-entete-cachee')}>
      <button type="button" onClick=${fermer} className="bouton-icone" aria-label="Fermer"><${IconeFermer} /></button>
      <span className="titre-entete flex-1">${source ? (berakha ? source.titre : NOMS[ou.priere]) : ''}</span>
      <button type="button" onClick=${() => basculer(cle)} aria-pressed=${favori} aria-label=${favori ? 'Retirer des favoris' : 'Ajouter aux favoris'} disabled=${!source} className="bouton-icone"><${IconeFavori} plein=${favori} /></button>
      <button type="button" onClick=${() => setReglage(true)} className="bouton-icone" aria-label="Réglages de lecture" disabled=${!source}><${IconeTexte} /></button>
    </header>
    ${boussole && html`<${FeuilleBoussole} lieu=${lieu} fermer=${() => setBoussole(false)} />`}
    ${reglage && html`<${Feuille} titre="Lecture" voile=${false} fermer=${() => setReglage(false)}><${ReglagesLecture} r=${r} regler=${regler} extrait /><//>`}
  </div>`;
}

/** Au-dessus du texte : ce que j'ai mangé, à combien on est, et quand ce passage se dit */
function Avant({ source, coches, cocher, quand, jourSaint }) {
  const { choix } = source;
  const sansChabbat = jourSaint && ['birkat-hamazon', 'al-hamihya'].includes(source.id);
  return html`<div className="-mt-2 mb-8 empty:hidden">
    ${quand && html`<p className="passage-du">Ce passage se dit ${quand}.</p>`}
    ${sansChabbat && html`<p className="passage-du">Les passages ajoutés pour Chabbat et les fêtes ne sont pas encore dans l’appli.</p>`}
    ${choix?.length === 1 && html`<div className="carte px-5 py-1.5"><${Interrupteur} actif=${Boolean(coches[choix[0].id])} surChange=${() => cocher(choix[0].id)} titre=${choix[0].titre} /></div>`}
    ${choix?.length > 1 && html`<div role="group" aria-label="Ce que j’ai mangé ou bu" className="flex flex-col gap-2">
      ${choix.map((c) => html`<button key=${c.id} type="button" aria-pressed=${Boolean(coches[c.id])} onClick=${() => cocher(c.id)} className=${cx('choix choix-court', coches[c.id] && 'choix-actif')}>
        <span className="flex-1 text-[17px] font-semibold leading-tight">${c.titre}</span>
        <span className="choix-rond" aria-hidden="true">${coches[c.id] && html`<${IconeCoche} taille=${18} />`}</span></button>`)}
    </div>`}
  </div>`;
}
