// Premier lancement : 9 écrans courts, une seule question à la fois.
// L'étoile se dessine trait par trait à mesure que l'on avance.

import { html, useState, useEffect, useRef, cx } from '../composants/base.js';
import { EtoileTracee } from '../composants/Etoile.js';
import { Particules } from '../composants/Particules.js';
import { Choix, Pastilles, Interrupteur, RechercheVille } from '../composants/Champs.js';
import { IconeRetour } from '../composants/Icones.js';
import { NOM_APPLI, RITES, NIVEAUX, CHOIX_OBJECTIFS, DELAIS } from '../donnees/textes.js';
import { NOMS, NOMS_HE, premierePriere, jourDePriere, blocSaint } from '../logique/journee.js';
import { hhmm, MINUTE } from '../logique/zmanim.js';
import { maintenant } from '../logique/horloge.js';
import { jourRelatif } from '../logique/dates.js';
import { useRetour } from '../logique/retour.js';

const DERNIERE = 9;

export function Onboarding({ depart, surProgres, surFin }) {
  const [etape, setEtape] = useState(depart?.etape ?? 1);
  const [sens, setSens] = useState(1);
  const [profil, setProfil] = useState(depart?.profil ?? {
    prenom: '', ville: null, rite: null, niveau: null, objectif: null, delai: 15, avantLimite: true, notifications: null,
  });

  useEffect(() => { surProgres({ etape, profil }); }, [etape, profil]);

  const avance = useRef(0);
  const arrivee = useRef(0);
  // Un double appui ne doit pas répondre à la question suivante : on n'écoute rien pendant que l'écran arrive
  const tropTot = () => Date.now() - arrivee.current < 500;
  const aller = (n) => {
    clearTimeout(avance.current);
    arrivee.current = Date.now();
    setSens(n > etape ? 1 : -1);
    setEtape(Math.min(DERNIERE, Math.max(1, n)));
  };
  const suivant = () => { if (!tropTot()) aller(etape + 1); };
  const poser = (champ) => (valeur) => setProfil((p) => ({ ...p, [champ]: valeur }));
  // Un choix suffit pour passer à la suite. Si l'on change d'avis tout de suite, le dernier choix compte.
  const choisir = (champ) => (valeur) => {
    if (tropTot()) return;
    poser(champ)(valeur);
    clearTimeout(avance.current);
    avance.current = setTimeout(() => aller(etape + 1), 260);
  };
  useEffect(() => () => clearTimeout(avance.current), []);
  useRetour(etape - 1, () => aller(etape - 1));

  if (etape === 1) return html`<${Bienvenue} surCommencer=${suivant} />`;
  if (etape === DERNIERE) return html`<${Pret} profil=${profil} surFin=${() => { if (!tropTot()) surFin(profil); }} />`;

  const Ecran = ECRANS[etape];
  return html`<div className="flex h-full flex-col">
    <header className="flex items-center gap-3 px-4 pt-[max(14px,env(safe-area-inset-top))]">
      <button type="button" onClick=${() => aller(etape - 1)} className="bouton-icone -ml-1" aria-label="Revenir à l’écran précédent"><${IconeRetour} /></button>
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-ivoire/10" role="progressbar" aria-valuemin="1" aria-valuemax=${DERNIERE} aria-valuenow=${etape} aria-label="Progression">
        <div className="h-full rounded-full bg-or transition-[width] duration-500" style=${{ width: `${((etape - 1) / (DERNIERE - 1)) * 100}%` }} />
      </div>
      <span className="w-11 text-right text-[15px] text-sable">${etape} sur ${DERNIERE}</span>
    </header>
    <div key=${etape} className=${cx('flex min-h-0 flex-1 flex-col', sens > 0 ? 'entree-droite' : 'entree-gauche')}>
      <${Ecran} profil=${profil} poser=${poser} choisir=${choisir} suivant=${suivant} progres=${(etape - 1) / (DERNIERE - 1)} />
    </div>
  </div>`;
}

/** Mise en page commune : étoile, titre, phrase, contenu qui défile, bouton en bas sous le pouce */
function Page({ progres, titre, phrase, children, pied, enBas = false }) {
  return html`<div tabIndex=${pied ? 0 : undefined} className=${cx('sans-contour flex min-h-0 flex-1 flex-col overflow-y-auto px-6', pied ? 'pb-6' : 'pb-[max(28px,env(safe-area-inset-bottom))]')}>
      <div className="etape-tete">
        <${EtoileTracee} taille=${72} progres=${progres} />
        <h1 className="titre mt-4 text-[27px] text-or-clair">${titre}</h1>
        <p className="mt-2 max-w-[19rem] text-balance text-[17px] leading-snug text-sable">${phrase}</p>
      </div>
      <div className=${cx('etape-corps', enBas && 'mt-auto')}>${children}</div>
    </div>
    ${pied && html`<div className="px-6 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]">${pied}</div>`}`;
}

function Bienvenue({ surCommencer }) {
  const [trace, setTrace] = useState(0);
  useEffect(() => { const t = setTimeout(() => setTrace(1), 120); return () => clearTimeout(t); }, []);
  return html`<div className="relative flex h-full flex-col overflow-hidden px-6">
    <${Particules} nombre=${42} />
    <div className="relative flex flex-1 flex-col items-center justify-center text-center">
      <div className="lueur"><${EtoileTracee} taille=${196} progres=${trace} pleine=${trace === 1} className="etoile-lente" /></div>
      <h1 className="titre mt-9 text-[46px] text-or-clair">${NOM_APPLI.toUpperCase()}</h1>
      <p className="mt-3 font-titre text-[25px] leading-[1.25] text-ivoire">Ton Siddour, à ton rythme.<br />Ne rate plus aucune prière.</p>
    </div>
    <div className="relative pb-[max(24px,env(safe-area-inset-bottom))]">
      <button type="button" onClick=${surCommencer} className="bouton-or">Commencer</button>
      <p className="mt-4 text-center text-[14px] text-cendre">Prototype. Tes réponses restent sur ce téléphone.</p>
    </div>
  </div>`;
}

const ECRANS = {
  2: function Prenom({ profil, poser, suivant, progres }) {
    const pret = profil.prenom.trim().length > 0;
    return html`<form className="contents" onSubmit=${(e) => { e.preventDefault(); if (pret) suivant(); }}>
      <${Page} progres=${progres} titre="TON PRÉNOM" phrase="Pour t’accueillir chaque jour."
        pied=${html`<button type="submit" disabled=${!pret} className="bouton-or">Continuer</button>
          <button type="button" onClick=${() => { poser('prenom')(''); suivant(); }} className="bouton-texte">Passer cette étape</button>`}>
        <label className="champ block">
          <span className="sr-only">Prénom</span>
          <input id="prenom" value=${profil.prenom} maxLength="24" autoComplete="given-name" enterKeyHint="next" placeholder="Prénom"
            onChange=${(e) => poser('prenom')(e.target.value)} className="w-full bg-transparent py-4 text-center font-titre text-[28px] outline-none placeholder:text-cendre" />
        </label>
      <//>
    </form>`;
  },
  3: function Ville({ profil, choisir, progres }) {
    return html`<${Page} progres=${progres} titre="TA VILLE" phrase="Les horaires suivent le soleil. Choisis la ville où tu pries le plus souvent.">
      <${RechercheVille} ville=${profil.ville} surChoix=${choisir('ville')} />
      <p className="mt-4 text-[14px] leading-snug text-cendre">La localisation automatique arrivera dans la version finale.</p>
    <//>`;
  },
  4: ({ profil, choisir, progres }) => html`<${Page} enBas progres=${progres} titre="TON RITE" phrase="Il détermine les textes de ton Siddour.">
    <${Choix} nom="Rite" options=${RITES} valeur=${profil.rite} surChoix=${choisir('rite')} />
  <//>`,
  5: ({ profil, choisir, progres }) => html`<${Page} enBas progres=${progres} titre="TA PRATIQUE" phrase="Ici, il n’y a pas de mauvaise réponse.">
    <${Choix} nom="Pratique" options=${NIVEAUX} valeur=${profil.niveau} surChoix=${choisir('niveau')} />
  <//>`,
  6: ({ profil, choisir, progres }) => html`<${Page} enBas progres=${progres} titre="TON OBJECTIF" phrase="Un seul pour commencer. Ta série de jours le suivra.">
    <${Choix} nom="Objectif" options=${CHOIX_OBJECTIFS} valeur=${profil.objectif} surChoix=${choisir('objectif')} />
  <//>`,
  7: ({ profil, poser, suivant, progres }) => html`<${Page} enBas progres=${progres} titre="TES RAPPELS" phrase="Combien de temps avant chaque prière ?"
    pied=${html`<button type="button" onClick=${suivant} className="bouton-or">Continuer</button>`}>
    <${Pastilles} egales nom="Délai" options=${DELAIS} valeur=${profil.delai} surChoix=${poser('delai')} format=${(x) => `${x} min`} />
    <div className="carte mt-7 px-5 py-3">
      <${Interrupteur} actif=${profil.avantLimite} surChange=${poser('avantLimite')} titre="Avant l’heure limite" detail="Un second rappel 30 minutes avant la fin, si tu n’as pas encore prié." />
    </div>
  <//>`,
  8: function Notifications({ profil, poser, suivant, progres }) {
    const repondre = (oui) => () => { poser('notifications')(oui); suivant(); };
    return html`<${Page} progres=${progres} titre="NOTIFICATIONS" phrase="Dans la version finale, Kavana te préviendra à temps. Ce prototype n’envoie encore rien."
      pied=${html`<button type="button" onClick=${repondre(true)} className="bouton-or">Activer les rappels</button>
        <button type="button" onClick=${repondre(false)} className="bouton-texte">Plus tard</button>`}>
      <${ApercuNotification} delai=${profil.delai} />
      <p className="mt-5 text-balance text-center text-[16px] leading-snug text-sable">Jamais pendant Chabbat ni les fêtes. Jamais pour te faire la morale.</p>
    <//>`;
  },
};

function ApercuNotification({ delai }) {
  return html`<div className="notification" role="img" aria-label="Exemple de notification">
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[11px] border border-or/40 bg-nuit"><${EtoileTracee} taille=${30} pleine=${true} /></span>
    <span className="flex-1">
      <span className="flex items-baseline justify-between gap-2"><strong className="text-[16px] font-bold">Minha dans ${delai} minutes</strong><span className="text-[13px] text-ivoire/60">maintenant</span></span>
      <span className="mt-0.5 block text-[15px] leading-snug text-ivoire/90">Cinq minutes pour toi et Hachem.</span>
    </span>
  </div>`;
}

function Pret({ profil, surFin }) {
  const [plein, setPlein] = useState(false);
  useEffect(() => { const t = setTimeout(() => setPlein(true), 250); return () => clearTimeout(t); }, []);
  const ms = maintenant();
  const premiere = premierePriere(ms, profil.ville);
  const enCours = premiere.statut !== 'a-venir';
  const quand = jourRelatif(premiere.n, jourDePriere(ms, profil.ville));
  // Jamais de rappel pendant Chabbat ou une fête : il attend la sortie
  const avant = premiere.debut - profil.delai * MINUTE;
  const bloc = blocSaint(avant, profil.ville);
  const rappel = bloc.enCours ? bloc.fin : avant;
  return html`<div className="relative flex h-full flex-col overflow-hidden px-6">
    <${Particules} nombre=${42} />
    <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center text-center">
      <div className="lueur"><${EtoileTracee} taille=${132} progres=${1} pleine=${plein} /></div>
      <h1 className="titre mt-7 text-[30px] leading-[1.2] text-or-clair">TOUT EST PRÊT${profil.prenom.trim() && html`,<br />${profil.prenom.trim().toUpperCase()}`}</h1>
      <div className="carte mt-8 w-full px-6 py-6">
        <p className="text-[16px] text-sable">Ta première prière</p>
        <p className="mt-2 flex items-baseline justify-center gap-3"><span className="font-titre text-[34px] leading-none">${NOMS[premiere.priere]}</span><span className="font-titre text-[28px] leading-none text-or-clair" lang="he" dir="rtl">${NOMS_HE[premiere.priere]}</span></p>
        <p className="mt-3 text-[18px]">${enCours
          ? html`C’est maintenant, jusqu’à <strong className="font-bold text-or-clair">${hhmm(premiere.statut === 'en-cours' ? premiere.limite : premiere.tardive, profil.ville.tz)}</strong>`
          : html`${quand}, à partir de <strong className="font-bold text-or-clair">${hhmm(premiere.debut, profil.ville.tz)}</strong>`}</p>
        ${!enCours && profil.notifications && rappel > ms && html`<p className="mt-2 text-balance text-[15px] leading-snug text-sable">Dans la version finale, tu recevras ton rappel à ${hhmm(rappel, profil.ville.tz)}${bloc.enCours ? `, une fois ${bloc.fete ? 'la fête terminée' : 'Chabbat terminé'}` : ''}. Ce prototype n’en envoie pas.</p>`}
      </div>
    </div>
    <div className="relative pt-4 pb-[max(24px,env(safe-area-inset-bottom))]">
      <button type="button" onClick=${surFin} className="bouton-or">Voir ma journée</button>
    </div>
  </div>`;
}
