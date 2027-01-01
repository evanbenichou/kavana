// Tout ce qui s'ouvre en plein écran depuis l'étude : livres, chapitres, Téhilim du jour, paracha racontée.
// Les pages s'empilent : le bouton retour revient à la précédente, là où on l'avait laissée.

import { html, useState, useEffect, useMemo, useRef, cx } from '../composants/base.js';
import { PageTexte, tailles } from '../composants/PageTexte.js';
import { Feuille } from '../composants/Feuille.js';
import { ReglagesLecture } from '../composants/ReglagesLecture.js';
import { IconeRetour, IconeTexte, IconeCoche, IconeSuite, IconeChevron } from '../composants/Icones.js';
import { TANAKH, MICHNA, LIVRES_TEHILIM, TEHILIM_CONNUS, PARACHIOT_HE } from '../donnees/etude.js';
import {
  livre as trouver, chargerLivre, chapitre, extraire, tehilimDuJour, nomDesTehilim, enChiffresHe, nomParacha, parachaAPreparer, quandEstLue, jourDeLaParacha, chargerParachiot, MOT_FRANCAIS, VEZOT,
} from '../logique/etude.js';
import { cle, dateHebraiqueFr, estJourSaint, jourSemaine } from '../logique/calendrier.js';
import { jourDePriere } from '../logique/journee.js';
import { majuscule, JOURS } from '../logique/dates.js';
import { maintenant } from '../logique/horloge.js';
import { useRetour } from '../logique/retour.js';
import { garderEcranAllume } from '../logique/ecran.js';

const PAGES = {
  groupe: Groupe, michna: Michna, livre: Livre, chapitre: Chapitre, 'tehilim-jour': TehilimDuJour, paracha: Paracha, parachiot: Parachiot, passage: Passage,
};

/** pile : pages ouvertes, la dernière est à l'écran ; ouvrir(page) ; reculer() */
export function PagesEtude({ pile, ouvrir, reculer, ...commun }) {
  useRetour(pile.length, reculer);
  useEffect(() => garderEcranAllume(), []); // l'écran reste allumé pendant qu'on lit
  return pile.map((page, i) => html`<div key=${`${i}-${JSON.stringify(page)}`} className=${i < pile.length - 1 ? 'hidden' : 'contents'}>
    <${PAGES[page.page]} ...${commun} ...${page} ouvrir=${ouvrir} reculer=${reculer} remplacer=${(p) => ouvrir(p, true)} /></div>`);
}

/* ---------- Cadres ---------- */

/** Une page de choix : titre en haut, contenu qui défile */
export function Cadre({ titre, reculer, children }) {
  return html`<div className="lecteur" role="dialog" aria-modal="true" aria-label=${titre}>
    <div className="page entree-droite" tabIndex="0"><div className="mx-auto max-w-[480px] px-4 pb-[max(36px,env(safe-area-inset-bottom))]">${children}</div></div>
    <header className="lecteur-entete">
      <button type="button" onClick=${reculer} className="bouton-icone" aria-label="Retour"><${IconeRetour} /></button>
      <span className="titre-entete flex-1">${titre}</span><span className="w-[46px]" /></header>
  </div>`;
}

const Tete = ({ he, titre, sous, children }) => html`<div className="mb-6 text-center">
  <p lang="he" dir="rtl" className=${cx('font-titre leading-[1.15] text-or-clair', he.length > 14 ? 'text-[36px]' : 'text-[46px]')}>${he}</p>
  <h1 className="titre mt-0.5 text-[24px]">${titre.toUpperCase()}</h1>
  ${sous && html`<p className="mt-1 text-[16px] text-sable">${sous}</p>`}
  ${children}</div>`;

/** Un texte à lire, avec ses réglages. prose : hébreu et français seulement, alignés comme dans un livre. */
function Lecture({ section, titre, r, regler, prose, sansFrancais, depart, surPlace, reculer, children }) {
  const [entete, setEntete] = useState(true);
  const [reglage, setReglage] = useState(false);
  // Le Tanakh et la Michna n'ont pas de phonétique : leurs langues se règlent à part. Sans traduction, on montre toujours l'hébreu.
  const vu = useMemo(() => {
    if (!prose) return r;
    const hebreu = sansFrancais || r.livreHe;
    return { ...r, phonetique: false, hebreu, francais: !sansFrancais && (r.livreFr || !hebreu) };
  }, [r, prose, sansFrancais]);
  const reglerLivre = ({ hebreu, francais, ...reste }) => regler({ ...reste, ...(hebreu !== undefined && { livreHe: hebreu }), ...(francais !== undefined && { livreFr: francais }) });
  return html`<div className="lecteur" style=${tailles(r)} role="dialog" aria-modal="true" aria-label=${section.titre}>
    <${PageTexte} section=${section} r=${vu} noms=${{}} depart=${depart ?? 0} surPlace=${surPlace} setEntete=${setEntete} prose=${prose}>${children}<//>
    <header className=${cx('lecteur-entete', !entete && 'lecteur-entete-cachee')}>
      <button type="button" onClick=${reculer} className="bouton-icone" aria-label="Retour"><${IconeRetour} /></button>
      <span className="titre-entete flex-1">${titre}</span>
      <button type="button" onClick=${() => setReglage(true)} className="bouton-icone" aria-label="Réglages de lecture"><${IconeTexte} /></button></header>
    ${reglage && html`<${Feuille} titre="Lecture" voile=${false} fermer=${() => setReglage(false)}><${ReglagesLecture} r=${vu} regler=${prose ? reglerLivre : regler} extrait livre sans=${prose ? (sansFrancais ? 'francais' : 'phonetique') : null} /><//>`}
  </div>`;
}

/** Charge un livre, ou explique pourquoi il ne s'ouvre pas */
function useLivre(type, id) {
  const [etat, setEtat] = useState({ chapitres: null, erreur: false });
  const [essai, setEssai] = useState(0);
  useEffect(() => {
    let actif = true;
    setEtat({ chapitres: null, erreur: false });
    chargerLivre(type, id).then((chapitres) => actif && setEtat({ chapitres, erreur: false }), () => actif && setEtat({ chapitres: null, erreur: true }));
    return () => { actif = false; };
  }, [type, id, essai]);
  return { ...etat, reessayer: () => setEssai(essai + 1) };
}

function Attente({ titre, erreur, reessayer, reculer }) {
  return html`<${Cadre} titre=${titre} reculer=${reculer}>${erreur
    ? html`<div className="flex flex-col items-center pt-16 text-center"><p className="font-titre text-[25px] leading-tight">Ce livre n’est pas encore sur ton téléphone.</p>
        <p className="mt-3 max-w-[20rem] text-[17px] leading-snug text-sable">Connecte-toi à Internet une fois pour l’ouvrir. Il restera ensuite disponible, même sans réseau.</p>
        <button type="button" onClick=${reessayer} className="bouton-ligne mt-7 px-8">Réessayer</button></div>`
    : html`<p className="pt-24 text-center text-[17px] text-sable" role="status">Ouverture du livre…</p>`}<//>`;
}

/** Noter la mitsva du jour à la fin d'une lecture, si elle est dans la liste de la personne */
function Noter({ id, texte, profil, liste, mitsvot, cocherMitsva }) {
  const n = jourDePriere(maintenant(), profil.ville);
  if (!liste?.suivies.includes(id) || estJourSaint(n, profil.ville.israel)) return null;
  if (mitsvot[cle(n)]?.[id]) return html`<p className="mb-3 flex items-center justify-center gap-2 text-[17px] font-semibold text-or-clair"><${IconeCoche} taille=${22} />Noté dans tes mitsvot</p>`;
  return html`<button type="button" onClick=${() => cocherMitsva(n, id)} className="bouton-or mb-3">${texte}</button>`;
}

/* ---------- Choisir un livre ---------- */

function LigneLivre({ l, surClic }) {
  return html`<li><button type="button" onClick=${surClic} className="berakha">
    <span className="min-w-0 flex-1"><span className="block text-[18px] font-semibold leading-tight">${l.nom}${l.autre && html`<span className="font-normal text-sable">, ${l.autre}</span>`}</span>
      <span className="mt-1 block text-[15px] leading-snug text-sable">${l.quoi}</span>
      ${l.francais && html`<span className="mt-0.5 block text-[14px] leading-snug text-cendre">${MOT_FRANCAIS[l.francais]}</span>`}</span>
    <span lang="he" dir="rtl" className="berakha-he !max-w-[34%]">${l.he}</span></button></li>`;
}

function Groupe({ id, ouvrir, reculer }) {
  const g = TANAKH.find((x) => x.id === id);
  return html`<${Cadre} titre=${g.nom} reculer=${reculer}>
    <${Tete} he=${g.he} titre=${g.nom} sous=${g.quoi} />
    <ul className="carte px-5 py-1">${g.livres.map((l) => html`<${LigneLivre} key=${l.id} l=${l} surClic=${() => ouvrir({ page: 'livre', type: 'tanakh', id: l.id })} />`)}</ul>
  <//>`;
}

function Michna({ ouvrir, reculer }) {
  const [ouvert, setOuvert] = useState('moed');
  return html`<${Cadre} titre="Michna" reculer=${reculer}>
    <${Tete} he="משנה" titre="Michna" sous="La loi orale, mise par écrit il y a dix-huit siècles" />
    <div className="flex flex-col gap-3">${MICHNA.map((o) => html`<${Volet} key=${o.id} titre=${o.nom} he=${o.he} sous=${o.quoi} ouvert=${ouvert === o.id} basculer=${() => setOuvert(ouvert === o.id ? null : o.id)}>
      <ul>${o.livres.map((l) => html`<${LigneLivre} key=${l.id} l=${l} surClic=${() => ouvrir({ page: 'livre', type: 'michna', id: l.id })} />`)}</ul><//>`)}</div>
    <p className="mt-6 text-[15px] leading-snug text-cendre">Traduction de Moïse Schwab, faite entre 1878 et 1890 : son français est ancien. Les Pirké Avot ont une traduction écrite pour l’appli.</p>
  <//>`;
}

/** Une carte qui s'ouvre et se ferme */
export function Volet({ titre, he, sous, ouvert, basculer, children }) {
  return html`<section className="carte px-5 py-1">
    <button type="button" aria-expanded=${ouvert} onClick=${basculer} className="flex min-h-[70px] w-full items-center gap-3 py-2.5 text-left">
      <span className="min-w-0 flex-1"><span className="block font-titre text-[23px] leading-tight">${titre}</span>${sous && html`<span className="mt-0.5 block text-[15px] leading-snug text-sable">${sous}</span>`}</span>
      ${he && html`<span lang="he" dir="rtl" className="shrink-0 font-titre text-[21px] text-or-clair">${he}</span>`}
      <${IconeChevron} taille=${22} className=${cx('shrink-0 text-or-clair transition-transform duration-200', ouvert && 'rotate-180')} /></button>
    ${ouvert && html`<div className="deplie border-t border-ivoire/10 pb-2 pt-1">${children}</div>`}
  </section>`;
}

/** Des numéros à toucher : chapitres d'un livre, ou psaumes */
export function Numeros({ de = 1, a, choisi, nom, surChoix }) {
  return html`<div className="numeros">${Array.from({ length: a - de + 1 }, (_, i) => de + i).map((c) => html`<button key=${c} type="button" onClick=${() => surChoix(c)} aria-label=${`${nom} ${c}`} aria-current=${c === choisi ? 'true' : undefined}
    className=${cx('case-chapitre', c === choisi && 'case-chapitre-ici')}>${c}</button>`)}</div>`;
}

/** Les 150 psaumes, rangés dans leurs cinq livres */
export function GrilleTehilim({ choisi, surChoix }) {
  const [ouvert, setOuvert] = useState(() => (choisi ? LIVRES_TEHILIM.findIndex(([de, a]) => choisi >= de && choisi <= a) : 0));
  return html`<div className="flex flex-col gap-3">${LIVRES_TEHILIM.map(([de, a], i) => html`<${Volet} key=${de} titre=${`${['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième'][i]} livre`} sous=${`Psaumes ${de} à ${a}`} ouvert=${ouvert === i} basculer=${() => setOuvert(ouvert === i ? null : i)}>
    <div className="pb-2 pt-3"><${Numeros} de=${de} a=${a} nom="Psaume" choisi=${choisi} surChoix=${surChoix} /></div><//>`)}</div>`;
}

function Livre({ type, id, place, ouvrir, reculer }) {
  const l = trouver(type, id);
  const ici = place[type === 'tanakh' && id === 'tehilim' ? 'tehilim' : 'livre'];
  const choisi = ici && ici.id === id && ici.type === type ? ici.ch : null;
  const aller = (ch) => ouvrir({ page: 'chapitre', type, id, ch, depart: ch === choisi ? ici.bloc : 0 });
  return html`<${Cadre} titre=${l.nom} reculer=${reculer}>
    <${Tete} he=${l.he} titre=${l.nom} sous=${l.autre}><p className="mx-auto mt-3 max-w-[21rem] text-balance text-[17px] leading-snug text-sable">${l.quoi}</p><//>
    ${l.francais === 'non' && html`<p className="passage-du">Il n’existe pas de traduction française libre de droits pour ce traité. Il est ici en hébreu, avec ses voyelles.</p>`}
    ${l.francais === 'partie' && html`<p className="passage-du">La traduction libre de droits ne couvre qu’une partie de ce traité. Le reste est en hébreu.</p>`}
    ${choisi && html`<button type="button" onClick=${() => aller(choisi)} className="bouton-or mb-5">Reprendre ${id === 'tehilim' ? 'au psaume' : 'au chapitre'} ${choisi}</button>`}
    ${id === 'tehilim' && type === 'tanakh' ? html`<${GrilleTehilim} choisi=${choisi} surChoix=${aller} />`
      : html`<div className="carte px-5 py-5"><h2 className="mb-4 font-titre text-[23px] leading-tight">${l.chapitres > 1 ? `${l.chapitres} chapitres` : 'Un seul chapitre'}</h2><${Numeros} a=${l.chapitres} nom="Chapitre" choisi=${choisi} surChoix=${aller} /></div>`}
  <//>`;
}

/* ---------- Lire un chapitre ---------- */

function Chapitre({ type, id, ch, depart, reglages: r, regler, garderPlace, remplacer, reculer, ...suivi }) {
  const l = trouver(type, id);
  const psaume = type === 'tanakh' && id === 'tehilim';
  const { chapitres, erreur, reessayer } = useLivre(type, id);
  const nom = psaume ? `Psaume ${ch}` : `${l.nom} ${ch}`;
  useEffect(() => { garderPlace(psaume ? 'tehilim' : 'livre', { type, id, ch, bloc: depart ?? 0 }); }, [ch]);
  const section = useMemo(() => {
    if (!chapitres) return null;
    const connu = psaume && TEHILIM_CONNUS.find(([n]) => n === ch);
    return { he: psaume ? enChiffresHe(ch) : `${l.he} ${enChiffresHe(ch)}`, titre: nom, intro: connu ? connu[2] : '', blocs: chapitre(chapitres, type, id, ch) };
  }, [chapitres, ch]);
  if (!section) return html`<${Attente} titre=${nom} ...${{ erreur, reessayer, reculer }} />`;
  const vers = (c) => remplacer({ page: 'chapitre', type, id, ch: c });
  return html`<${Lecture} key=${ch} ...${{ section, titre: nom, r, regler, reculer, depart }} prose=${!psaume} sansFrancais=${!section.blocs.some((b) => b.fr)}
    surPlace=${(bloc) => garderPlace(psaume ? 'tehilim' : 'livre', { type, id, ch, bloc })}>
    <${Noter} id=${psaume ? 'tehilim' : 'etude'} texte=${psaume ? 'Noter mes Téhilim du jour' : 'Noter mon étude du jour'} ...${suivi} />
    ${ch < l.chapitres && html`<button type="button" onClick=${() => vers(ch + 1)} className="bouton-ligne w-full">${psaume ? `Psaume ${ch + 1}` : `Chapitre ${ch + 1}`}</button>`}
    ${ch > 1 && html`<button type="button" onClick=${() => vers(ch - 1)} className="bouton-texte">${psaume ? `Revenir au psaume ${ch - 1}` : `Revenir au chapitre ${ch - 1}`}</button>`}
    ${ch === l.chapitres && html`<button type="button" onClick=${reculer} className="bouton-texte">Fermer</button>`}
  <//>`;
}

function TehilimDuJour({ n, reglages: r, regler, reculer, ouvrir, ...suivi }) {
  const { chapitres, erreur, reessayer } = useLivre('tanakh', 'tehilim');
  const plages = useMemo(() => tehilimDuJour(n), [n]);
  const nom = nomDesTehilim(plages);
  const section = useMemo(() => {
    if (!chapitres) return null;
    const blocs = [];
    for (const [de, a, v1, v2] of plages) {
      for (let c = de; c <= a; c++) {
        if (de !== a || plages.length > 1) blocs.push({ titre: `Psaume ${c}` });
        blocs.push(...chapitre(chapitres, 'tanakh', 'tehilim', c).slice((v1 ?? 1) - 1, v2 ?? undefined));
      }
    }
    return { he: 'תהילים', titre: 'Téhilim du jour', intro: `${nom}, pour le ${dateHebraiqueFr(n).replace(/ \d+$/, '')}. En un mois, tout le livre est lu.`, blocs: blocs.map((b, i) => ({ ...b, i })) };
  }, [chapitres, n]);
  if (!section) return html`<${Attente} titre="Téhilim du jour" ...${{ erreur, reessayer, reculer }} />`;
  return html`<${Lecture} ...${{ section, titre: 'Téhilim du jour', r: { ...r, explications: true }, regler, reculer }}>
    <${Noter} id="tehilim" texte="J’ai lu mes Téhilim" ...${suivi} />
    <button type="button" onClick=${reculer} className="bouton-ligne w-full">Terminer</button>
  <//>`;
}

/* ---------- La paracha ---------- */

const partie = (i) => (i === 0 ? '1re partie' : `${i + 1}e partie`);
const lisible = (x) => x.replace(':', ', ');

function Paracha({ nums, chabbat, profil, reglages: r, ouvrir, reculer, ...suivi }) {
  const [d, setD] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [essai, setEssai] = useState(0);
  const [texte, setTexte] = useState(false);
  const liste = useRef(null);
  useEffect(() => { let actif = true; setErreur(false); chargerParachiot().then((x) => actif && setD(x), () => actif && setErreur(true)); return () => { actif = false; }; }, [essai]);
  const nom = nums.map(nomParacha).join('-');
  if (!d) return html`<${Attente} titre=${`Paracha ${nom}`} erreur=${erreur} reessayer=${() => setEssai(essai + 1)} reculer=${reculer} />`;
  const { RECITS, LECTURES, LECTURES_DOUBLES } = d;
  const l = LECTURES[nums[0]];
  const aliyot = nums.length > 1 ? LECTURES_DOUBLES[nums[0]] : l.aliyot;
  const derniere = LECTURES[nums[nums.length - 1]];
  const haftara = (profil.rite !== 'ashkenaze' && derniere.sepharade) || derniere.haftara;
  const n = jourDeLaParacha(maintenant(), profil.ville);
  const semaine = chabbat && parachaAPreparer(n, profil.ville.israel).chabbat === chabbat;
  const parJour = nums[0] !== VEZOT; // Vézot Habérakha se lit en une fois, à Sim’hat Torah
  const duJour = semaine && parJour ? jourSemaine(n) : -1;
  const ouvrirAliya = (i) => ouvrir({ page: 'passage', livre: l.livre, bornes: [[l.livre, ...aliyot[i]]], titre: `${nom}, ${partie(i)}`, he: PARACHIOT_HE[nums[0]], mitsva: semaine ? 'paracha' : null, suite: null });
  return html`<${Cadre} titre=${`Paracha ${nom}`} reculer=${reculer}>
    <div style=${tailles(r)}>
    <${Tete} he=${nums.map((i) => PARACHIOT_HE[i]).join(' · ')} titre=${nom} sous=${semaine ? quandEstLue({ chabbat, nums }) : (nums[0] === VEZOT ? 'Lue à Sim’hat Torah' : null)} />
    ${nums.map((i) => html`<article key=${i} className="recit">
      ${nums.length > 1 && html`<h2 className="sous-titre">${nomParacha(i)}</h2>`}
      ${RECITS[i].texte.map((p, k) => html`<p key=${k}>${p}</p>`)}
      <aside className="carte carte-active mt-7 px-5 py-5"><h2 className="font-titre text-[21px] leading-tight text-or-clair">À retenir</h2><p className="!mt-1.5">${RECITS[i].retenir}</p></aside></article>`)}
    </div>
    <div className="mt-8">
      ${semaine && html`<${Noter} id="paracha" texte="Noter ma paracha du jour" profil=${profil} ...${suivi} />`}
      <button type="button" aria-expanded=${texte} onClick=${() => { setTexte(!texte); if (!texte) setTimeout(() => liste.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 40); }} className="bouton-ligne w-full">${texte ? 'Cacher le texte de la Torah' : 'Lire le texte de la Torah'}</button>
      ${texte && html`<section ref=${liste} className="deplie scroll-mt-20 pt-5"><p className="text-[16px] leading-snug text-sable">${parJour ? 'Sept parties, une par jour : dimanche la première, Chabbat la dernière.' : 'Sept parties, pour les sept montées à la Torah.'}</p>
        <ol className="carte mt-3 px-5 py-1">${aliyot.map(([de, a], i) => html`<li key=${i}><button type="button" onClick=${() => ouvrirAliya(i)} className="berakha">
          <span className="min-w-0 flex-1"><span className=${cx('block text-[17px] font-semibold leading-tight', i === duJour && 'text-or-clair')}>${majuscule(partie(i))}${parJour && html`<span className="font-normal text-sable">, ${JOURS[i]}${i === duJour ? ', aujourd’hui' : ''}</span>`}</span>
            <span className="mt-0.5 block text-[15px] leading-tight text-sable">${trouver('tanakh', l.livre).nom} ${lisible(de)} à ${lisible(a)}</span></span><${IconeSuite} taille=${20} className="shrink-0 text-or-clair" /></button></li>`)}</ol>
        ${haftara && html`<ul className="carte mt-3 px-5 py-1"><li><button type="button" onClick=${() => ouvrir({ page: 'passage', bornes: haftara, titre: `Haftara, ${nom}`, he: 'הפטרה', intro: 'Le passage des Prophètes lu après la Torah. Certains Chabbatot en ont une autre.' })} className="berakha">
          <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold leading-tight">Haftara habituelle</span>
            <span className="mt-0.5 block text-[15px] leading-tight text-sable">${haftara.map(([x, de, a]) => `${trouver('tanakh', x).nom} ${lisible(de)} à ${lisible(a)}`).join(' ; ')}</span></span><${IconeSuite} taille=${20} className="shrink-0 text-or-clair" /></button></li></ul>`}</section>`}
      <button type="button" onClick=${() => ouvrir({ page: 'parachiot' })} className="bouton-texte">Toutes les parachiot</button>
    </div>
  <//>`;
}

function Parachiot({ profil, ouvrir, reculer }) {
  const n = jourDeLaParacha(maintenant(), profil.ville);
  const ici = parachaAPreparer(n, profil.ville.israel);
  const bornes = [[0, 11], [12, 22], [23, 32], [33, 42], [43, 53]];
  const [ouvert, setOuvert] = useState(bornes.findIndex(([de, a]) => ici.nums[0] >= de && ici.nums[0] <= a));
  return html`<${Cadre} titre="Les parachiot" reculer=${reculer}>
    <${Tete} he="פרשיות" titre="Les parachiot" sous="La Torah, racontée en 54 histoires" />
    <div className="flex flex-col gap-3">${TANAKH[0].livres.map((l, k) => html`<${Volet} key=${l.id} titre=${l.nom} he=${l.he} sous=${l.quoi} ouvert=${ouvert === k} basculer=${() => setOuvert(ouvert === k ? null : k)}>
      <ul>${Array.from({ length: bornes[k][1] - bornes[k][0] + 1 }, (_, i) => bornes[k][0] + i).map((i) => html`<li key=${i}><button type="button" onClick=${() => ouvrir({ page: 'paracha', nums: [i], chabbat: ici.nums.length === 1 && ici.nums[0] === i ? ici.chabbat : null })} className="berakha">
        <span className="min-w-0 flex-1 text-[17px] font-semibold leading-tight">${nomParacha(i)}${ici.nums.includes(i) && html`<span className="font-normal text-or-clair">, cette semaine</span>`}</span>
        <span lang="he" dir="rtl" className="berakha-he">${PARACHIOT_HE[i]}</span></button></li>`)}</ul><//>`)}</div>
  <//>`;
}

/** Un passage de la Torah ou des Prophètes. bornes : [[livre, « 1:1 », « 2:3 »], …] */
function Passage({ bornes, titre, he, intro = '', mitsva, reglages: r, regler, reculer, ...suivi }) {
  const [blocs, setBlocs] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [essai, setEssai] = useState(0);
  useEffect(() => {
    let actif = true;
    setErreur(false);
    Promise.all(bornes.map(([id, de, a]) => chargerLivre('tanakh', id).then((c) => extraire(c, 'tanakh', id, de, a))))
      .then((l) => actif && setBlocs(l.flat().map((b, i) => ({ ...b, i }))), () => actif && setErreur(true));
    return () => { actif = false; };
  }, [essai]);
  if (!blocs) return html`<${Attente} titre=${titre} erreur=${erreur} reessayer=${() => setEssai(essai + 1)} reculer=${reculer} />`;
  const ou = bornes.map(([id, de, a]) => `${trouver('tanakh', id).nom} ${lisible(de)} à ${lisible(a)}`).join(' ; ');
  return html`<${Lecture} section=${{ he, titre, intro: intro || ou, blocs }} titre=${titre} r=${{ ...r, explications: true }} regler=${regler} reculer=${reculer} prose>
    ${mitsva && html`<${Noter} id=${mitsva} texte="Noter ma paracha du jour" ...${suivi} />`}
    <button type="button" onClick=${reculer} className="bouton-ligne w-full">Fermer</button>
  <//>`;
}
