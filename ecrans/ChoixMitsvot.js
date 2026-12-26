// Choisir les mitsvot à suivre : page du premier passage dans l'onglet, puis panneau « Ma liste ».

import { html, useState, useEffect, useRef, cx } from '../composants/base.js';
import { IconeCoche, IconeFermer, IconeCorbeille } from '../composants/Icones.js';
import { MITSVOT, MOMENTS, PROPOSEES } from '../donnees/mitsvot.js';
import { jourCivil } from '../logique/journee.js';
import { nbMitsvot } from '../logique/dates.js';
import { useRetour } from '../logique/retour.js';

const MAX_PERSO = 12;

/** liste : null au premier passage (on propose), sinon la liste actuelle ; valider(nouvelle) ; fermer : sans rien changer */
export function ChoixMitsvot({ profil, liste, valider, fermer }) {
  const premiere = !liste;
  const [suivies, setSuivies] = useState(() => {
    if (liste) return liste.suivies;
    const proposees = PROPOSEES[profil.niveau] ?? PROPOSEES.parfois;
    return profil.objectif === 'tefilines' ? ['tefilines', ...proposees] : proposees;
  });
  const [perso, setPerso] = useState(liste?.perso ?? []);
  const [texte, setTexte] = useState('');
  const [aSupprimer, setASupprimer] = useState(null);

  const basculer = (id) => setSuivies((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const ajouter = (e) => {
    e.preventDefault();
    const nom = texte.trim();
    if (!nom) return;
    const id = `perso-${Date.now().toString(36)}`;
    setPerso((l) => [...l, { id, nom }]);
    setSuivies((l) => [...l, id]);
    setTexte('');
  };
  const supprimer = (id) => { setPerso((l) => l.filter((p) => p.id !== id)); setSuivies((l) => l.filter((x) => x !== id)); setASupprimer(null); };
  const enregistrer = () => {
    // Une habitude tapée mais pas ajoutée compte aussi : on ne la perd pas
    const oubliee = texte.trim() && { id: `perso-${Date.now().toString(36)}`, nom: texte.trim() };
    const toutes = oubliee ? [...suivies, oubliee.id] : suivies;
    // Depuis quand chaque mitsva est suivie : une nouvelle ne creuse pas les jours passés
    const jour = jourCivil(Date.now(), profil.ville);
    const depuis = Object.fromEntries(toutes.map((id) => [id, (liste?.suivies.includes(id) && liste.depuis[id]) || jour]));
    valider({ suivies: toutes, perso: oubliee ? [...perso, oubliee] : perso, depuis });
  };
  const nb = suivies.length + (texte.trim() ? 1 : 0);

  const contenu = html`<div className="mx-auto w-full max-w-[480px]">
    ${premiere && html`<h1 className="titre text-[30px] text-or-clair">TES MITSVOT</h1>`}
    <p className=${cx('text-[17px] leading-snug text-sable', premiere && 'mt-2')}>${premiere ? 'Choisis ce que tu veux suivre. Commence petit : deux ou trois, c’est déjà beaucoup.' : 'Coche celles que tu veux voir chaque jour.'}</p>
    ${MOMENTS.map(([id, titre]) => html`<section key=${id} className="mt-7"><h2 className="mb-2.5 font-titre text-[23px] leading-tight text-or-clair">${titre}</h2>
      <div className="flex flex-col gap-2">${MITSVOT.filter((m) => m.moment === id).map((m) => html`<${Option} key=${m.id} nom=${m.nom} quoi=${m.quoi ?? m.detail} actif=${suivies.includes(m.id)} basculer=${() => basculer(m.id)} />`)}</div></section>`)}
    <section className="mt-7"><h2 className="mb-2.5 font-titre text-[23px] leading-tight text-or-clair">Les tiennes</h2>
      <div className="flex flex-col gap-2">${perso.map((p) => (aSupprimer === p.id
        ? html`<div key=${p.id} className="choix choix-court flex-wrap gap-2"><p className="w-full text-[16px] leading-snug">Supprimer « ${p.nom} » et son historique ?</p>
            <button type="button" onClick=${() => supprimer(p.id)} className="pastille flex-1">Supprimer</button><button type="button" onClick=${() => setASupprimer(null)} className="pastille flex-1">Garder</button></div>`
        : html`<div key=${p.id} className="flex items-center gap-1"><${Option} nom=${p.nom} actif=${suivies.includes(p.id)} basculer=${() => basculer(p.id)} />
            <button type="button" onClick=${() => setASupprimer(p.id)} aria-label=${`Supprimer ${p.nom}`} className="bouton-icone -mr-2 text-cendre"><${IconeCorbeille} /></button></div>`))}
      ${perso.length < MAX_PERSO && html`<form onSubmit=${ajouter} className="flex gap-2.5">
        <label className="champ min-w-0 flex-1"><span className="sr-only">Une habitude à toi</span>
          <input id="mitsva-perso" value=${texte} maxLength="40" onChange=${(e) => setTexte(e.target.value)} enterKeyHint="done" autoComplete="off" placeholder="Une habitude à toi" className="w-full min-w-0 bg-transparent py-3.5 text-[17px] outline-none placeholder:text-cendre" /></label>
        <button type="submit" disabled=${!texte.trim()} className="pastille shrink-0 disabled:opacity-40">Ajouter</button></form>`}</div></section>
  </div>`;
  const pied = html`<div className="mx-auto w-full max-w-[480px]"><button type="button" onClick=${enregistrer} disabled=${nb === 0} className="bouton-or">${nb === 0 ? 'Choisis au moins une mitsva' : (premiere ? `Commencer avec ${nbMitsvot(nb)}` : 'Enregistrer ma liste')}</button></div>`;

  if (premiere) return html`<div className="ecran-siddour relative px-4 pb-6">${contenu}<div className="pied-collant">${pied}</div></div>`;
  return html`<${Panneau} fermer=${fermer} pied=${pied}>${contenu}<//>`;
}

function Option({ nom, quoi, actif, basculer }) {
  return html`<button type="button" aria-pressed=${actif} onClick=${basculer} className=${cx('choix choix-court w-full', actif && 'choix-actif')}>
    <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-tight">${nom}</span>
      ${quoi && html`<span className="mt-0.5 block text-[15px] leading-tight text-sable">${quoi}</span>`}</span>
    <span className="choix-rond" aria-hidden="true">${actif && html`<${IconeCoche} taille=${18} />`}</span></button>`;
}

/** Panneau plein écran au-dessus des onglets */
function Panneau({ fermer, pied, children }) {
  const boite = useRef(null);
  useRetour(true, fermer);
  useEffect(() => {
    boite.current?.focus({ preventScroll: true });
    const echap = (e) => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', echap);
    return () => document.removeEventListener('keydown', echap);
  }, []);
  const panneau = html`<div ref=${boite} tabIndex="-1" role="dialog" aria-modal="true" aria-label="Ma liste" className="panneau">
    <header className="flex items-center justify-between px-5 pb-2 pt-[max(16px,var(--haut))]"><h1 className="titre text-[24px] text-or-clair">MA LISTE</h1>
      <button type="button" onClick=${fermer} className="bouton-icone -mr-1.5" aria-label="Fermer sans enregistrer"><${IconeFermer} /></button></header>
    <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">${children}</div>
    <div className="border-t border-or/20 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">${pied}</div>
  </div>`;
  const dessus = document.getElementById('dessus');
  return dessus ? window.ReactDOM.createPortal(panneau, dessus) : panneau;
}
