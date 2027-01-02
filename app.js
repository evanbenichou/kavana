// Point d'entrée : onboarding au premier lancement, puis les onglets.

import { html, useState, useEffect, useMemo, useRef, useCallback, cx } from './composants/base.js';
import { Navigation } from './composants/Navigation.js';
import { Protection } from './composants/Protection.js';
import { PageInstallation } from './composants/Installer.js';
import { Onboarding } from './ecrans/Onboarding.js';
import { Accueil } from './ecrans/Accueil.js';
import { Reglages, BandeauTest } from './ecrans/Reglages.js';
import { Rappels } from './ecrans/Rappels.js';
import { Bientot } from './ecrans/Bientot.js';
import { Siddour } from './ecrans/Siddour.js';
import { Mitsvot } from './ecrans/Mitsvot.js';
import { Calendrier } from './ecrans/Calendrier.js';
import { Fete } from './ecrans/Fete.js';
import { Lecteur } from './ecrans/Lecteur.js';
import { Extrait } from './ecrans/Extrait.js';
import { Recherche } from './ecrans/Recherche.js';
import { PagesEtude } from './ecrans/PagesEtude.js';
import { Parcours } from './ecrans/Parcours.js';
import {
  lireProfil, ecrireProfil, lireSuivi, ecrireSuivi, lireSiddour, ecrireSiddour, lireLecture, ecrireLecture, lireFavoris, ecrireFavoris,
  lireMitsvot, ecrireMitsvot, lireListe, ecrireListe, lireDates, ecrireDates, lireVus, ecrireVus, lireEtude, ecrireEtude, toutEffacer,
} from './logique/stockage.js';
import { chargerTexte, riteDuTexte, rangerLecture, reglagesDeDepart } from './logique/lecture.js';
import { useHorloge, simuler, estSimulee, maintenant, lireDecalage, poserDecalage } from './logique/horloge.js';
import { useRetour } from './logique/retour.js';
import { estWeb, peutSInstaller } from './logique/version.js';
import { suivreLesMisesAJour, garderLaMemoire } from './logique/miseajour.js';
import { useRappels, reglagesDesRappels, dejaNotees, synchroniser, arreter, pageDemandee, surNotificationTouchee } from './logique/notifications.js';
import { cle, fetesDuJour } from './logique/calendrier.js';
import { ficheDe } from './logique/fetes.js';
import { PRIERES, priereEnAvant, jourHebraique, estPessah } from './logique/journee.js';

// Lettres discrètes en arrière-plan. Ni י ni ה ni ו ni א : aucun Nom ne peut se former par hasard.
const LETTRES = [['ש', '-6%', '4%', 340], ['מ', '58%', '30%', 300], ['ע', '-12%', '56%', 320], ['ת', '60%', '78%', 280]];

function Fond() {
  return html`<div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    ${LETTRES.map(([l, x, y, t]) => html`<span key=${l} lang="he" className="lettre-fond" style=${{ left: x, top: y, fontSize: `${t}px` }}>${l}</span>`)}
  </div>`;
}

// Nouveautés d'une mise à jour : un point signale l'onglet à ceux qui avaient déjà l'appli, jusqu'à la première visite.
// onglet : [marque gardée dans « vus », date de la mise à jour]. Une nouvelle marque fait revenir le point.
const NOUVEAUTES = {
  siddour: ['etude', Date.UTC(2026, 11, 31, 18)], mitsvot: ['parcours', Date.UTC(2026, 11, 31, 18)], calendrier: ['liste', Date.UTC(2026, 11, 31, 18)],
};

/** Pages que les notifications ouvrent, en plus des trois prières */
const PASSAGES = {
  tefilines: { priere: 'chaharit', id: 'tallit' }, omer: { priere: 'arvit', id: 'omer' },
  bougies: { priere: 'berakhot', id: 'bougies' }, havdala: { priere: 'berakhot', id: 'havdala' }, hanouka: { priere: 'berakhot', id: 'hanouka' },
};
let demandee = pageDemandee(); // notification touchée : la page à ouvrir, une seule fois
let aReprendre = null; // ce que la version précédente du prototype avait d'ouvert, utilisé une seule fois

function Appli() {
  const [depart] = useState(() => { const d = aReprendre; aReprendre = null; return d; });
  const [profil, setProfil] = useState(lireProfil);
  const [suivi, setSuivi] = useState(lireSuivi);
  const [onglet, setOnglet] = useState(depart?.onglet ?? 'accueil');
  const [reglages, setReglages] = useState(false);
  const [siddour, setSiddour] = useState(lireSiddour); // réglages de lecture changés par l'utilisateur
  const [lecture, setLecture] = useState(lireLecture); // place gardée dans les prières du jour
  const [lecteur, setLecteur] = useState(depart?.lecteur ?? null); // prière ouverte en plein écran
  const [extrait, setExtrait] = useState(depart?.extrait ?? null); // bénédiction, favori ou résultat ouvert en plein écran
  const [recherche, setRecherche] = useState(false);
  const [vueSiddour, setVueSiddour] = useState(depart?.vueSiddour ?? 'prieres'); // 'prieres' | 'berakhot' | 'tehilim' | 'etude'
  const [favoris, setFavoris] = useState(lireFavoris);
  const [mitsvot, setMitsvot] = useState(lireMitsvot); // mitsvot cochées, jour par jour
  const [liste, setListe] = useState(lireListe); // mitsvot que la personne a choisi de suivre
  const [dates, setDates] = useState(lireDates); // anniversaires hébraïques et yahrzeits
  const [vueCalendrier, setVueCalendrier] = useState(depart?.vueCalendrier ?? 'mois'); // 'mois' | 'fetes' | 'dates'
  const [vus, setVus] = useState(lireVus); // nouveaux onglets déjà ouverts
  const [fete, setFete] = useState(null); // fiche d'une fête, en plein écran : { fiche, jour }
  const [etude, setEtude] = useState(depart?.etude ?? []); // pages de l'étude ouvertes les unes sur les autres
  const [place, setPlace] = useState(lireEtude); // dernier endroit lu dans les Téhilim et dans les livres
  const [parcours, setParcours] = useState(false);
  const [rappels, setRappels] = useState(false); // page des rappels, par-dessus tout
  const etatRappels = useRappels();
  const [annonce, setAnnonce] = useState(null); // petit message qui disparaît tout seul
  useEffect(() => { if (!annonce) return undefined; const t = setTimeout(() => setAnnonce(null), 2400); return () => clearTimeout(t); }, [annonce]);
  const brouillon = useRef(depart?.brouillon ?? null);
  const [installation, setInstallation] = useState(peutSInstaller); // page « Installe Kavana », avant les questions
  const dernierAppui = useRef({ quand: 0, quoi: '' });
  // Le second coup d'un double appui sur « Terminer » ou « Fermer » ne doit rien toucher sur l'écran retrouvé dessous
  const retrouve = useRef(0);
  const tropTot = () => Date.now() - retrouve.current < 350;
  const fermer = (poser) => () => { retrouve.current = Date.now(); poser(null); };
  const ms = useHorloge();
  const test = estSimulee();
  const page = useRef(null);

  // En heure de test, on travaille sur des copies : le vrai suivi et la vraie place ne sont jamais modifiés
  const [suiviTest, setSuiviTest] = useState(depart?.suiviTest ?? null);
  const [lectureTest, setLectureTest] = useState(depart?.lectureTest ?? {});
  const [mitsvotTest, setMitsvotTest] = useState(depart?.mitsvotTest ?? null);
  const copies = useRef(test); // moment pour lequel les copies ont été faites
  useEffect(() => { if (copies.current === test) return; copies.current = test; setSuiviTest(test ? suivi : null); setMitsvotTest(test ? mitsvot : null); setLectureTest({}); }, [test]);
  const visible = test ? (suiviTest ?? suivi) : suivi;
  const notees = test ? (mitsvotTest ?? mitsvot) : mitsvot;

  // Les textes se chargent en avance, pour s'ouvrir sans attendre : d'abord la prière du moment, puis les autres
  const rite = profil && riteDuTexte(profil);
  const priere = profil ? priereEnAvant(ms, profil.ville, visible).priere : null;
  useEffect(() => {
    if (!rite) return undefined;
    chargerTexte(priere, rite).catch(() => {});
    const t = setTimeout(() => ['berakhot', ...PRIERES].forEach((p) => chargerTexte(p, rite).catch(() => {})), 1500);
    return () => clearTimeout(t);
  }, [rite]);
  const lire = useMemo(() => ({ ...reglagesDeDepart(profil?.niveau), ...siddour }), [profil?.niveau, siddour]);
  useEffect(() => { if (siddour) ecrireSiddour(siddour); }, [siddour]);
  const garder = useCallback((n, priere, changer) => (test ? setLectureTest : setLecture)((l) => {
    const suite = rangerLecture(l, n, priere, changer(l[cle(n)]?.[priere]));
    if (!test) ecrireLecture(suite);
    return suite;
  }), [test]);

  // Les rappels : le service est prévenu quand un réglage change ou qu'une prière est notée, et une fois par jour
  const demande = useMemo(() => profil && { reglages: reglagesDesRappels(profil, dates), faites: dejaNotees(suivi, mitsvot, profil.ville, Date.now()) }, [profil, dates, suivi, mitsvot]);
  useEffect(() => {
    if (profil?.notifications !== true) return undefined;
    const prevenir = () => synchroniser(demande);
    const t = setTimeout(prevenir, 400);
    document.addEventListener('visibilitychange', prevenir);
    window.addEventListener('online', prevenir);
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', prevenir); window.removeEventListener('online', prevenir); };
  }, [demande, profil?.notifications]);
  const allerVers = useRef(null);
  useEffect(() => {
    if (demandee) { const quoi = demandee; demandee = null; allerVers.current?.(quoi); }
    return surNotificationTouchee((quoi) => allerVers.current?.(quoi));
  }, []);

  // Si une nouvelle version du prototype arrive pendant l'onboarding, une lecture ou un test, on reprend au même endroit
  const ouvert = useRef(null);
  ouvert.current = { onglet, vueSiddour, vueCalendrier, lecteur, extrait, etude, ...(test ? { suiviTest, lectureTest, mitsvotTest } : {}) };
  useEffect(() => { window.claude?.hot?.snapshot?.(() => ({ brouillon: brouillon.current, decalage: lireDecalage(), ...ouvert.current })); }, []);
  useEffect(() => { page.current?.scrollTo(0, 0); }, [onglet, test, Boolean(liste)]);
  useRetour(Boolean(profil) && onglet !== 'accueil', () => setOnglet('accueil'));
  const nouveaux = Object.keys(NOUVEAUTES).filter((o) => o !== onglet && !vus.includes(NOUVEAUTES[o][0]) && (profil?.depuis ?? 0) < NOUVEAUTES[o][1]);
  useEffect(() => { const m = NOUVEAUTES[onglet]?.[0]; if (m && !vus.includes(m)) { ecrireVus([...vus, m]); setVus([...vus, m]); } }, [onglet]);

  if (!profil && installation) {
    return html`<${Fond} /><main className="relative mx-auto h-full w-full max-w-[480px]"><${PageInstallation} continuer=${() => setInstallation(false)} /></main>`;
  }
  if (!profil) {
    return html`<${Fond} /><main className="relative mx-auto h-full w-full max-w-[480px]">
      <${Onboarding} depart=${brouillon.current} surProgres=${(b) => { brouillon.current = b; }}
        surFin=${(p) => { const propre = { ...p, prenom: p.prenom.trim(), depuis: Date.now() }; brouillon.current = null; retrouve.current = Date.now() + 400; ecrireProfil(propre); setProfil(propre); if (estWeb) garderLaMemoire(); }} />
    </main>`;
  }

  const modifier = (p) => { ecrireProfil(p); setProfil(p); };
  const regler = (c) => setSiddour({ ...siddour, ...c });

  /** Coche ou décoche une prière. rattrapage : notée après coup, on ne garde pas d'heure. */
  const cocher = (n, priere, rattrapage = false) => {
    // Un double appui ne doit ni décocher, ni noter la prière suivante qui vient de prendre la place
    const { quand, quoi } = dernierAppui.current;
    const ici = `${n}/${priere}`;
    const presse = Date.now() - quand;
    if (tropTot() || (presse < 500 && (quoi === ici || !rattrapage))) return;
    dernierAppui.current = { quand: Date.now(), quoi: ici };
    const jour = { ...(visible[cle(n)] ?? {}) };
    jour.partielles = (jour.partielles ?? []).filter((p) => p !== priere);
    if (jour[priere]) delete jour[priere]; else jour[priere] = rattrapage ? 1 : maintenant();
    poser(n, jour);
  };
  /** Prière terminée dans le Siddour, en entier ou en partie */
  const noter = (n, priere, partielle) => {
    const jour = { ...(visible[cle(n)] ?? {}), [priere]: maintenant() };
    jour.partielles = [...(jour.partielles ?? []).filter((p) => p !== priere), ...(partielle ? [priere] : [])];
    poser(n, jour);
  };
  const poser = (n, jour) => {
    if (!jour.partielles?.length) delete jour.partielles;
    const nouveau = { ...visible, [cle(n)]: jour };
    if (test) setSuiviTest(nouveau); else { ecrireSuivi(nouveau); setSuivi(nouveau); }
  };

  /** Coche ou décoche une mitsva. rattrapage : notée après coup, on ne garde pas d'heure. */
  const cocherMitsva = (n, id, rattrapage = false) => {
    const { quand, quoi } = dernierAppui.current;
    const ici = `${n}/mitsva/${id}`;
    if (tropTot() || (Date.now() - quand < 500 && quoi === ici)) return; // double appui
    dernierAppui.current = { quand: Date.now(), quoi: ici };
    const jour = { ...(notees[cle(n)] ?? {}) };
    if (jour[id]) delete jour[id]; else jour[id] = rattrapage ? 1 : maintenant();
    const histoire = { ...notees, [cle(n)]: jour };
    if (!Object.keys(jour).length) delete histoire[cle(n)];
    if (test) setMitsvotTest(histoire); else { ecrireMitsvot(histoire); setMitsvot(histoire); }
  };
  /** Enregistre la liste suivie. L'historique d'une habitude supprimée part avec elle. */
  const changerListe = (nouvelle) => {
    const parties = (liste?.perso ?? []).filter((p) => !nouvelle.perso.some((x) => x.id === p.id)).map((p) => p.id);
    if (parties.length) {
      const histoire = {};
      for (const [jour, faites] of Object.entries(mitsvot)) {
        const reste = Object.fromEntries(Object.entries(faites).filter(([id]) => !parties.includes(id)));
        if (Object.keys(reste).length) histoire[jour] = reste;
      }
      ecrireMitsvot(histoire);
      setMitsvot(histoire);
    }
    ecrireListe(nouvelle);
    setListe(nouvelle);
    retrouve.current = Date.now();
  };
  const changerDates = (nouvelles) => { ecrireDates(nouvelles); setDates(nouvelles); };
  const ouvrirFete = (fiche, jour) => setFete({ fiche, jour });
  /** Ouvre une page d'étude par-dessus les autres, ou à la place de la dernière */
  const ouvrirEtude = (page, aLaPlace = false) => setEtude((l) => [...(aLaPlace ? l.slice(0, -1) : l), page]);
  const reculerEtude = () => { retrouve.current = Date.now(); setEtude((l) => l.slice(0, -1)); };
  const garderPlace = (quoi, ou) => setPlace((l) => { const suite = { ...l, [quoi]: ou }; ecrireEtude(suite); return suite; });

  /** Ouvre une prière. Le soir, quand Arvit est faite, « Cha'harit » est celle du lendemain. */
  const ouvrirSiddour = (p) => {
    const avant = priereEnAvant(maintenant(), profil.ville, visible);
    setExtrait(null);
    setRecherche(false);
    setLecteur({ priere: p, jour: p === avant.priere ? avant.n : null });
  };
  /** Ferme le Siddour. gardee : la lecture est en cours, on rassure sur la place gardée. */
  const fermerLecteur = (gardee) => { fermer(setLecteur)(); if (gardee === true) setAnnonce({ texte: 'Ta place est gardée' }); };

  /** Notification touchée : « minha », « havdala », « fete:740093 »… */
  allerVers.current = (quoi) => {
    const [ou, jour] = quoi.split(':');
    const fiche = ou === 'fete' && fetesDuJour(Number(jour), profil.ville.israel).find((f) => f.type !== 'roch-hodech');
    setReglages(false); setRecherche(false); setFete(null); setEtude([]); setParcours(false); setRappels(ou === 'rappels'); setExtrait(PASSAGES[ou] ?? null);
    if (PRIERES.includes(ou)) { ouvrirSiddour(ou); return; }
    setLecteur(null);
    if (fiche) ouvrirFete(ficheDe(fiche), Number(jour));
    if (ou === 'dates') { setVueCalendrier('dates'); setOnglet('calendrier'); } else if (ou !== 'rappels') setOnglet('accueil');
  };

  /** Ajoute ou retire un favori, comme « arvit/chema » ou « berakhot/havdala » */
  const basculer = (f) => {
    const present = favoris.includes(f);
    const suite = present ? favoris.filter((x) => x !== f) : [...favoris, f];
    ecrireFavoris(suite);
    setFavoris(suite);
    setAnnonce({ texte: present ? 'Retiré de tes favoris' : 'Ajouté à tes favoris, en haut du Siddour' });
  };

  const recommencer = () => {
    arreter().catch(() => {});
    toutEffacer(); simuler(null);
    setSuivi({}); setSiddour(null); setLecture({}); setFavoris([]); setMitsvot({}); setListe(null); setDates([]); setVus([]); setPlace({}); setEtude([]); setVueCalendrier('mois'); setProfil(null); setReglages(false); setOnglet('accueil'); setVueSiddour('prieres');
  };

  return html`<${Fond} />
    <div className="relative flex h-full flex-col">
      ${test && html`<${BandeauTest} lieu=${profil.ville} ms=${ms} />`}
      <div className="relative flex min-h-0 flex-1 flex-col" style=${{ '--haut': test ? '0px' : 'env(safe-area-inset-top)' }}>
        <main ref=${page} className=${cx('defilant min-h-0 flex-1 overflow-y-auto overflow-x-hidden', test && 'sous-bandeau')}>
          <div key=${onglet} className="fondu flex min-h-full flex-col">
            ${onglet === 'accueil' && html`<${Accueil} profil=${profil} suivi=${visible} mitsvot=${notees} dates=${dates} cocher=${cocher} cocherMitsva=${cocherMitsva} lecture=${test ? lectureTest : lecture}
              ouvrirReglages=${() => setReglages(true)} ouvrirSiddour=${ouvrirSiddour} ouvrirExtrait=${setExtrait} ouvrirFete=${ouvrirFete} ouvrirDates=${() => { setVueCalendrier('dates'); setOnglet('calendrier'); }} ouvrirEtude=${ouvrirEtude} ouvrirParcours=${() => setParcours(true)} annoncer=${(texte) => setAnnonce({ texte })}
              proposerRappels=${etatRappels.possible === 'possible' && !etatRappels.actifs && !vus.includes('rappels') && !(profil.notifications === true && Notification.permission === 'granted')} ouvrirRappels=${() => setRappels(true)} plusTard=${() => { ecrireVus([...vus, 'rappels']); setVus([...vus, 'rappels']); }} />`}
            ${onglet === 'siddour' && html`<${Siddour} profil=${profil} suivi=${visible} reglages=${lire} lecture=${test ? lectureTest : lecture} favoris=${favoris}
              vue=${vueSiddour} changerVue=${setVueSiddour} ouvrir=${ouvrirSiddour} ouvrirExtrait=${setExtrait} chercher=${() => setRecherche(true)} mitsvot=${notees} place=${place} ouvrirEtude=${ouvrirEtude} />`}
            ${onglet === 'mitsvot' && html`<${Mitsvot} key=${String(test)} profil=${profil} histoire=${notees} liste=${liste} changerListe=${changerListe} cocher=${cocherMitsva}
              ouvrirExtrait=${setExtrait} ouvrirFete=${ouvrirFete} allerAuSiddour=${(vue) => { setVueSiddour(vue); setOnglet('siddour'); }} ouvrirEtude=${ouvrirEtude} ouvrirParcours=${() => setParcours(true)} />`}
            ${onglet === 'calendrier' && html`<${Calendrier} key=${String(test)} profil=${profil} dates=${dates} changerDates=${changerDates} vue=${vueCalendrier} changerVue=${setVueCalendrier} ouvrirFete=${ouvrirFete} ouvrirExtrait=${setExtrait} ouvrirEtude=${ouvrirEtude} />`}
            ${onglet === 'communaute' && html`<${Bientot} onglet=${onglet} retour=${() => setOnglet('accueil')} />`}
          </div>
        </main>
        <${Navigation} onglet=${onglet} nouveaux=${nouveaux} surChoix=${(o) => { if (!tropTot()) setOnglet(o); }} />
        ${fete && html`<${Fete} key=${`${fete.fiche}-${fete.jour}`} fiche=${fete.fiche} jour=${fete.jour} profil=${profil} ouvrirExtrait=${setExtrait} fermer=${fermer(setFete)} />`}
        ${recherche && html`<${Recherche} rite=${rite} priere=${priere} pessah=${estPessah(jourHebraique(ms, profil.ville), profil.ville.israel)} ouvrirExtrait=${setExtrait} ouvrirEtude=${ouvrirEtude} fermer=${fermer(setRecherche)} />`}
        ${parcours && html`<${Parcours} profil=${profil} suivi=${visible} mitsvot=${notees} fermer=${fermer(setParcours)} />`}
        ${etude.length > 0 && html`<${PagesEtude} pile=${etude} ouvrir=${ouvrirEtude} reculer=${reculerEtude} profil=${profil} reglages=${lire} regler=${regler} place=${place} garderPlace=${garderPlace} liste=${liste} mitsvot=${notees} cocherMitsva=${cocherMitsva} />`}
        ${lecteur && html`<${Lecteur} key=${`${test}-${lecteur.priere}-${lecteur.jour}`} profil=${profil} priere=${lecteur.priere} jour=${lecteur.jour} reprendre suivi=${visible} reglages=${lire} regler=${regler}
          lecture=${test ? lectureTest : lecture} garder=${garder} noter=${noter} favoris=${favoris} basculer=${basculer} mitsvot=${notees} liste=${liste} cocherMitsva=${cocherMitsva} fermer=${fermerLecteur} />`}
        ${extrait && html`<${Extrait} key=${`${test}-${extrait.priere}-${extrait.id}-${extrait.bloc}`} profil=${profil} ou=${extrait} reglages=${lire} regler=${regler}
          favoris=${favoris} basculer=${basculer} ouvrirPriere=${ouvrirSiddour} aller=${setExtrait} fermer=${fermer(setExtrait)} />`}
        <div id="dessus" />
        <p role="status" className=${cx('annonce', annonce && 'annonce-visible')}>${annonce?.texte}</p>
      </div>
    </div>
    ${reglages && html`<${Reglages} profil=${profil} modifier=${modifier} fermer=${fermer(setReglages)} recommencer=${recommencer} rappels=${etatRappels} ouvrirRappels=${() => setRappels(true)} />`}
    ${rappels && html`<${Rappels} profil=${profil} modifier=${modifier} demande=${demande} ms=${test ? Date.now() : ms} fermer=${fermer(setRappels)} />`}`;
}

const demarrer = (donnees) => {
  const racine = document.getElementById('app');
  racine.dataset.pret = '';
  poserDecalage(donnees?.decalage);
  aReprendre = donnees;
  window.ReactDOM.createRoot(racine).render(html`<${Protection}><${Appli} /><//>`);
};
if (estWeb) suivreLesMisesAJour();
if (window.claude?.hot?.ready) window.claude.hot.ready(demarrer); else demarrer(window.claude?.hot?.data ?? {});
