// Onglet Siddour : recherche, favoris, les trois prières, les Bérakhot, les Téhilim et l'étude.

import { html, useState, useEffect, useMemo, cx } from '../composants/base.js';
import { Feuille } from '../composants/Feuille.js';
import { APropos } from '../composants/ReglagesLecture.js';
import { IconeCoche, IconeLoupe, IconeFavori } from '../composants/Icones.js';
import { SegmentsOnglet } from '../composants/Champs.js';
import { RITES } from '../donnees/textes.js';
import { NOMS, NOMS_HE, PRIERES, jourDePriere, fenetres, statut, priereEnAvant, lendemain } from '../logique/journee.js';
import { contexteOffice, autreOffice } from '../logique/office.js';
import { chargerTexte, riteDuTexte, jourDuTexte, preparer, minutes, enMinutes, lectureDuJour, lectureEnCours, ouEnEtais } from '../logique/lecture.js';
import { berakhotDuMoment } from '../logique/moments.js';
import { cle } from '../logique/calendrier.js';
import { hhmm, duree } from '../logique/zmanim.js';
import { useHorloge } from '../logique/horloge.js';
import { Aliments } from './Aliments.js';
import { Tehilim, Etude } from './Etude.js';

export function Siddour({ profil, suivi, reglages, lecture, favoris, vue, changerVue, ouvrir, ouvrirExtrait, chercher, mitsvot, place, ouvrirEtude }) {
  const ms = useHorloge();
  const [aPropos, setAPropos] = useState(false);
  const [textes, setTextes] = useState({});
  const rite = riteDuTexte(profil);
  // Les textes s'affichent dès qu'ils arrivent ; ils restent ensuite en mémoire
  useEffect(() => {
    let actif = true;
    setTextes({});
    for (const p of [...PRIERES, 'berakhot']) chargerTexte(p, rite).then((t) => actif && setTextes((x) => ({ ...x, [p]: t })), () => {});
    return () => { actif = false; };
  }, [rite]);

  return html`<div className="ecran-siddour mx-auto w-full max-w-[480px] px-4 pb-10">
    <h1 className="titre text-[30px] text-or-clair">SIDDOUR</h1>
    <p className="mt-1.5 text-[16px] leading-snug text-sable">Rite ${RITES.find((r) => r.id === rite).nom.toLowerCase()}${profil.rite === 'inconnu' ? ', en attendant que tu choisisses. Ça se change dans les Réglages.' : ''}</p>

    <button type="button" onClick=${chercher} className="champ mt-4 flex min-h-14 w-full items-center gap-3 text-left text-[17px] text-cendre">
      <${IconeLoupe} className="shrink-0 text-or-clair" /><span className="truncate">Chercher une prière, un aliment…</span></button>

    <${Favoris} favoris=${favoris} textes=${textes} ouvrirExtrait=${ouvrirExtrait} />

    <${SegmentsOnglet} nom="Partie du Siddour" options=${[['prieres', 'Prières'], ['berakhot', 'Bérakhot'], ['tehilim', 'Téhilim'], ['etude', 'Étude']]} valeur=${vue} surChoix=${changerVue} />

    ${vue === 'prieres' && html`<div className="fondu">
      <${Prieres} ...${{ profil, suivi, reglages, lecture, textes, rite, ms, ouvrir }} />
      <p className="mt-8 text-[16px] leading-snug text-sable">Les offices de Chabbat et des fêtes viendront plus tard.</p>
    </div>`}
    ${vue === 'berakhot' && html`<${Berakhot} texte=${textes.berakhot} rite=${rite} ms=${ms} lieu=${profil.ville} ouvrirExtrait=${ouvrirExtrait} />`}
    ${vue === 'tehilim' && html`<${Tehilim} ...${{ profil, ms, mitsvot, place, ouvrirEtude }} />`}
    ${vue === 'etude' && html`<${Etude} ...${{ profil, ms, place, ouvrirEtude }} />`}

    <button type="button" onClick=${() => setAPropos(true)} className="bouton-ligne mt-6 w-full">D’où viennent les textes ?</button>
    ${aPropos && html`<${Feuille} titre="À propos des textes" fermer=${() => setAPropos(false)}><${APropos} rite=${rite} /><//>`}
  </div>`;
}

/* ---------- Favoris ---------- */

function Favoris({ favoris, textes, ouvrirExtrait }) {
  // Du plus récent au plus ancien. Une prière qui n'existe pas dans le rite choisi reste gardée, mais n'est pas montrée.
  const liste = [...favoris].reverse().map((f) => {
    const [priere, id] = f.split('/');
    const s = textes[priere]?.sections.find((x) => x.id === id);
    return s && { cle: f, priere, id, titre: priere === 'berakhot' ? s.nom : s.titre, ou: priere === 'berakhot' ? 'Bérakhot' : NOMS[priere] };
  }).filter(Boolean);
  if (!liste.length) return null;
  return html`<section className="mt-6" aria-label="Tes favoris">
    <h2 className="flex items-center gap-1.5 text-[16px] font-semibold text-or-clair"><${IconeFavori} taille=${18} plein />Tes favoris</h2>
    <ul className="favoris">${liste.map((f) => html`<li key=${f.cle}><button type="button" onClick=${() => ouvrirExtrait({ priere: f.priere, id: f.id })} className="favori">
      <span className="block font-titre text-[20px] leading-tight">${f.titre}</span><span className="block text-[14px] text-sable">${f.ou}</span></button></li>`)}</ul>
  </section>`;
}

/* ---------- Les trois prières ---------- */

function Prieres({ profil, suivi, reglages: r, lecture, textes, rite, ms, ouvrir }) {
  const lieu = profil.ville;
  // La prière du moment passe en premier : son bouton se voit sans défiler. Quand Arvit est faite, c'est Cha'harit du lendemain.
  const avant = priereEnAvant(ms, lieu, suivi);
  const cartes = [avant, ...PRIERES.filter((p) => p !== avant.priere).map((priere) => ({ priere, n: jourDePriere(ms, lieu) }))];
  return html`<div className="mt-5 flex flex-col gap-3">
    ${cartes.map(({ priere, n }) => html`<${CartePriere} key=${priere} ...${{ priere, n, lieu, profil, r, rite, ms, ouvrir, texte: textes[priere], faite: Boolean(suivi[cle(n)]?.[priere]), place: lectureDuJour(lecture, n, priere), grande: priere === avant.priere }} />`)}
  </div>`;
}

function CartePriere({ priere, n, lieu, profil, r, rite, ms, ouvrir, texte, faite, place, grande }) {
  const sections = useMemo(() => (texte
    ? preparer(texte, contexteOffice(priere, jourDuTexte(priere, n, lieu.israel), lieu, { rite, minyan: r.minyan }), r.court) : []),
  [texte, n, lieu, rite, r.minyan, r.court]);
  const f = fenetres(lieu, n)[priere];
  const s = statut(f, ms, faite);
  const nom = NOMS[priere];
  const enCours = lectureEnCours(place);
  const total = sections.filter((x) => !x.facultatif).reduce((t, x) => t + minutes(x.mots, profil.niveau), 0);
  const ouverte = s === 'en-cours' || s === 'encore-possible';

  let quand = `Encore ${duree(f.limite - ms)}, jusqu’à ${hhmm(f.limite, lieu.tz)}`;
  const demain = lendemain(n, ms, lieu);
  if (s === 'a-venir') quand = demain ? `Commence ${demain} à ${hhmm(f.debut, lieu.tz)}` : `Commence à ${hhmm(f.debut, lieu.tz)}, dans ${duree(f.debut - ms)}`;
  if (s === 'encore-possible') quand = `Encore possible jusqu’à ${hhmm(f.tardive, lieu.tz)}`;
  if (s === 'passee') quand = `Passée depuis ${hhmm(f.tardive ?? f.limite, lieu.tz)}`;
  if (s === 'faite') quand = 'Faite aujourd’hui';
  const autre = autreOffice(priere, n, lieu.israel);
  if (autre) quand = 'Texte des jours de semaine';

  const entete = html`<span className="flex items-baseline justify-between gap-3">
      <span className=${cx('font-titre leading-none', grande ? 'text-[34px]' : 'text-[27px]')}>${nom}</span>
      <span lang="he" dir="rtl" className=${cx('font-titre leading-none text-or', grande ? 'text-[31px]' : 'text-[24px]')}>${NOMS_HE[priere]}</span>
    </span>
    <span className=${cx('mt-2 block text-[16px] leading-snug', ouverte && !autre ? 'font-semibold text-or-clair' : 'text-sable')}>${s === 'faite' && html`<${IconeCoche} taille=${18} className="mr-1.5 inline text-or-clair" />`}${quand}</span>
    ${total > 0 && html`<span className="block text-[16px] leading-snug text-sable">${texte.parties && r.court ? 'L’essentiel, ' : ''}${sections.length} étapes, environ ${enMinutes(total)}</span>`}
    ${enCours && html`<span className="mt-3 block">
      <span className="progression-carte" aria-hidden="true">${sections.map((x) => html`<span key=${x.id} style=${{ flexGrow: Math.sqrt(x.mots) }} className=${place.faites.includes(x.id) ? 'plein' : undefined} />`)}</span>
      <span className="mt-2 block text-[16px] leading-snug">Tu en es ${ouEnEtais(sections, place)}.</span></span>`}`;

  if (!grande) return html`<button type="button" onClick=${() => ouvrir(priere)} className="carte block w-full px-5 py-4 text-left">${entete}</button>`;
  return html`<section className=${cx('carte px-5 py-5', ouverte && !autre && 'carte-active')}>${entete}
    <button type="button" onClick=${() => ouvrir(priere)} className="bouton-or mt-5">${enCours ? `Reprendre ${nom}` : (s === 'faite' ? `Relire ${nom}` : `Ouvrir ${nom}`)}</button>
  </section>`;
}

/* ---------- Bérakhot ---------- */

function Berakhot({ texte, rite, ms, lieu, ouvrirExtrait }) {
  if (!texte) return html`<p className="py-10 text-center text-[17px] text-sable" role="status">Ouverture des Bérakhot…</p>`;
  const moment = berakhotDuMoment(ms, lieu).map((m) => ({ ...m, s: texte.sections.find((s) => s.id === m.id) }));
  const ligne = (s, detail) => html`<li key=${s.id}><button type="button" onClick=${() => ouvrirExtrait({ priere: 'berakhot', id: s.id })} className="berakha">
    <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-tight">${s.titre}</span>
      <span className=${cx('mt-0.5 block text-[15px] leading-tight', detail ? 'text-or-clair' : 'text-sable')}>${detail ?? s.nom}</span></span>
    <span lang="he" dir="rtl" className="berakha-he">${s.he}</span></button></li>`;
  return html`<div className="fondu">
    <${Aliments} rite=${rite} textes=${texte} lieu=${lieu} ms=${ms} ouvrirExtrait=${ouvrirExtrait} />
    ${moment.length > 0 && html`<section className="carte carte-active mt-5 px-5 pb-1 pt-4"><h2 className="font-titre text-[23px] leading-tight text-or-clair">En ce moment</h2>
      <ul>${moment.map((m) => ligne(m.s, m.detail))}</ul></section>`}
    ${texte.groupes.map((g) => html`<section key=${g.id} className="mt-8"><h2 className="font-titre text-[23px] leading-tight text-or-clair">${g.titre}</h2>
      <ul className="mt-1">${texte.sections.filter((s) => s.groupe === g.id).map((s) => ligne(s))}</ul></section>`)}
  </div>`;
}
