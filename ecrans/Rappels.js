// Les rappels : les activer, choisir lesquels, et voir les prochains.

import { html, useState, useEffect, useRef, useMemo } from '../composants/base.js';
import { Pastilles, Interrupteur } from '../composants/Champs.js';
import { EtapesInstallation } from '../composants/Installer.js';
import { ApercuNotification } from '../composants/ApercuNotification.js';
import { IconeFermer, IconeCloche } from '../composants/Icones.js';
import { NOM_APPLI, DELAIS } from '../donnees/textes.js';
import { prochainsRappels, MATINS } from '../logique/rappels.js';
import { choixDesRappels, useRappels, demanderAutorisation, activer, essayer, arreter } from '../logique/notifications.js';
import { jourCivil } from '../logique/journee.js';
import { hhmm } from '../logique/zmanim.js';
import { jourRelatif } from '../logique/dates.js';
import { navigateur } from '../logique/version.js';
import { useRetour } from '../logique/retour.js';

/** 450 → « 07:30 », 0 → « Au lever du soleil » */
const heureDuMatin = (x) => (x ? `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}` : 'Au lever du soleil');

/** demande : { reglages, faites }, ce que le service a besoin de savoir. ms : l'heure réelle, même pendant un test. */
export function Rappels({ profil, modifier, demande, ms, fermer }) {
  const boite = useRef(null);
  const etat = useRappels();
  const lieu = profil.ville;
  const choix = choixDesRappels(profil);
  const changer = (c) => modifier({ ...profil, rappels: { ...choixDesRappels(profil), ...c } });
  const minute = Math.floor(ms / 60000);
  const prochains = useMemo(() => prochainsRappels(demande.reglages, ms, { faites: demande.faites, nombre: 3, jours: 9 }), [demande, minute]);
  useRetour(true, fermer);
  useEffect(() => {
    boite.current?.focus({ preventScroll: true });
    const echap = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } };
    document.addEventListener('keydown', echap, true);
    return () => document.removeEventListener('keydown', echap, true);
  }, []);

  return html`<div ref=${boite} tabIndex="-1" role="dialog" aria-modal="true" aria-label="Rappels" className="panneau">
    <header role="presentation" className="flex items-center justify-between px-5 pb-2 pt-[max(16px,env(safe-area-inset-top))]">
      <h1 className="titre text-[24px] text-or-clair">RAPPELS</h1>
      <button type="button" onClick=${fermer} className="bouton-icone -mr-1.5" aria-label="Fermer les rappels"><${IconeFermer} /></button>
    </header>
    <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(32px,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[480px]">
        ${etat.actifs
          ? html`<${Actifs} ...${{ profil, modifier, prochains, lieu, ms }} />`
          : html`<${Activer} ...${{ profil, modifier, demande, etat, prochain: prochains[0], lieu }} />`}

        <${Bloc} titre="Les prières">
          <div className="flex flex-col gap-1"><${Interrupteur} actif=${choix.chaharit} surChange=${(v) => changer({ chaharit: v })} titre="Cha’harit" />
          <${Interrupteur} actif=${choix.minha} surChange=${(v) => changer({ minha: v })} titre="Minha" />
          <${Interrupteur} actif=${choix.arvit} surChange=${(v) => changer({ arvit: v })} titre="Arvit" />
          <${Interrupteur} actif=${choix.tefilines} surChange=${(v) => changer({ tefilines: v })} titre="Téfilines" detail="Le matin, seulement les jours où on les met." /></div>
        <//>

        ${(choix.chaharit || choix.tefilines) && html`<${Bloc} titre="Le matin, à quelle heure ?">
          <${Pastilles} nom="Heure du matin" options=${MATINS} valeur=${choix.matin} surChoix=${(v) => changer({ matin: v })} format=${heureDuMatin} />
          <p className="mt-3 text-[15px] leading-snug text-sable">${choix.matin
            ? 'Jamais avant qu’il fasse assez clair pour prier. Et un peu plus tôt si l’heure limite approche.'
            : `${profil.delai} minutes avant le lever du soleil. L’été, c’est parfois avant 6 h.`}</p>
        <//>`}

        ${(choix.minha || choix.arvit || (choix.chaharit && !choix.matin)) && html`<${Bloc} titre="${choix.matin ? 'Minha et Arvit : combien de temps avant ?' : 'Combien de temps avant ?'}">
          <${Pastilles} egales nom="Délai" options=${DELAIS} valeur=${profil.delai} surChoix=${(v) => modifier({ ...profil, delai: v })} format=${(x) => `${x} min`} />
        <//>`}

        <${Bloc} titre="Et aussi">
          <div className="flex flex-col gap-4"><${Interrupteur} actif=${profil.avantLimite} surChange=${(v) => modifier({ ...profil, avantLimite: v })} titre="Avant l’heure limite" detail="Un second rappel, seulement si tu n’as pas noté la prière." />
          <${Interrupteur} actif=${choix.chabbat} surChange=${(v) => changer({ chabbat: v })} titre="Bougies et havdala" detail="Une heure avant l’allumage, puis à la sortie." />
          <${Interrupteur} actif=${choix.fetes} surChange=${(v) => changer({ fetes: v })} titre="Fêtes et jeûnes" detail="La veille, avec les horaires. ’Hanouka, Pourim et l’Omer aussi." />
          <${Interrupteur} actif=${choix.dates} surChange=${(v) => changer({ dates: v })} titre="Mes dates" detail=${`Les anniversaires hébraïques et les ${profil.rite === 'ashkenaze' ? 'yahrzeits' : 'azkarot'} que tu as notés.`} /></div>
          <p className="mt-5 text-[16px] leading-snug">Rien pendant Chabbat ni les fêtes, de l’allumage à la sortie.</p>
          <p className="mt-2 text-[15px] leading-snug text-sable">Tout suit l’heure de ${lieu.nom}. Si tu voyages, change de ville dans les Réglages.</p>
        <//>

        <${Bloc} titre="Tes données">
          <p className="text-[15px] leading-relaxed text-sable">Pour te prévenir même quand l’appli est fermée, un petit service sur Internet, hébergé chez Cloudflare, doit connaître : l’adresse de notification de ton téléphone, ta ville, ton rite, tes choix ci-dessus, les prières notées depuis hier et tes dates, sans les noms. Ni ton prénom, ni ton historique. Les messages sont chiffrés. Rien n’est vendu, ni utilisé pour autre chose. Il efface tout quand tu arrêtes les rappels, ou après six mois sans ouvrir l’appli.</p>
        <//>
      </div>
    </div>
  </div>`;
}

const Bloc = ({ titre, children }) => html`<section className="border-t border-or/15 py-6"><h2 className="mb-2.5 text-[15px] font-semibold text-or-clair">${titre}</h2>${children}</section>`;

/** Rappels activés : les prochains, un essai, et de quoi arrêter */
function Actifs({ profil, modifier, prochains, lieu, ms }) {
  const [essai, setEssai] = useState(null); // null, 'envoi', 'parti' ou 'rate'
  useEffect(() => { if (essai !== 'parti' && essai !== 'rate') return undefined; const t = setTimeout(() => setEssai(null), 6000); return () => clearTimeout(t); }, [essai]);
  const tester = () => { setEssai('envoi'); essayer().then(() => setEssai('parti'), () => setEssai('rate')); };
  const stop = () => { arreter().catch(() => {}); modifier({ ...profil, notifications: false }); };
  return html`<section className="carte carte-active mb-6 mt-3 px-5 py-5">
    <div className="flex items-center gap-3.5"><${IconeCloche} taille=${30} className="shrink-0 text-or-clair" /><h2 className="flex-1 font-titre text-[25px] leading-[1.1]">Rappels activés</h2></div>
    ${prochains.length > 0 && html`<ul className="mt-4 border-t border-or/20 pt-1" aria-label="Prochains rappels">
      ${prochains.map((r) => html`<li key=${r.id} className="flex items-baseline justify-between gap-3 border-b border-ivoire/10 py-3 last:border-0">
        <span className="min-w-0 flex-1 text-[17px] font-semibold leading-tight">${r.titre}</span>
        <span className="shrink-0 text-right text-[15px] text-sable">${jourRelatif(jourCivil(r.ms, lieu), jourCivil(ms, lieu))} <strong className="font-bold text-or-clair">${hhmm(r.ms, lieu.tz)}</strong></span></li>`)}
    </ul>`}
    <button type="button" disabled=${essai === 'envoi' || essai === 'parti'} onClick=${tester} className="bouton-ligne mt-3 w-full">${{ envoi: 'Envoi…', parti: 'Essai envoyé' }[essai] ?? 'Recevoir un essai'}</button>
    ${essai === 'rate' && html`<p role="status" className="mt-3 text-center text-[15px] leading-snug text-sable">L’essai n’est pas parti. Attends quelques secondes, vérifie ta connexion, puis réessaie.</p>`}
    ${essai === 'parti' && html`<p role="status" className="mt-3 text-center text-[15px] leading-snug text-sable">Il arrive dans quelques secondes. Rien ne vient ? Regarde si un mode Concentration ou Ne pas déranger est allumé.</p>`}
    <button type="button" onClick=${stop} className="bouton-texte">Arrêter les rappels</button>
  </section>`;
}

/** Pas encore activés : ce qu'ils donneront, et ce qu'il faut faire sur ce téléphone */
function Activer({ profil, modifier, demande, etat, prochain, lieu }) {
  const [travail, setTravail] = useState(false);
  const [rate, setRate] = useState(false);
  const { possible } = etat;
  const lancer = async () => {
    setTravail(true); setRate(false);
    try {
      if (await demanderAutorisation()) { await activer(demande); modifier({ ...profil, notifications: true }); }
    } catch { setRate(true); }
    etat.regarder();
    setTravail(false);
  };
  const iphone = navigateur().appareil === 'iphone';
  return html`<section className="mb-7 mt-4">
    <${ApercuNotification} titre=${prochain?.titre ?? 'Minha dans 15 minutes'} corps=${prochain?.corps ?? 'Cinq minutes pour toi et Hachem.'} quand=${prochain ? hhmm(prochain.ms, lieu.tz) : 'maintenant'} />
    ${possible === 'possible' && html`<button type="button" disabled=${travail} onClick=${lancer} className="bouton-or mt-5">${travail ? 'Activation…' : 'Activer les rappels'}</button>
      <p className="mt-3 text-center text-[15px] leading-snug text-sable">${rate ? 'Ça n’a pas marché. Vérifie ta connexion, puis réessaie.' : 'Ton téléphone te demandera la permission : touche « Autoriser ».'}</p>`}
    ${possible === 'bientot' && html`<p className="mt-5 text-balance text-center text-[17px] leading-snug">Les rappels arrivent très bientôt. Choisis déjà ceux que tu veux, ${NOM_APPLI} te préviendra ici quand tu pourras les activer.</p>`}
    ${possible === 'refuse' && html`<div className="carte mt-5 px-5 py-5"><h2 className="font-titre text-[23px] leading-tight">Les notifications sont bloquées</h2>
      <p className="mt-2 text-[16px] leading-snug text-sable">${iphone
        ? `Ouvre les Réglages de ton iPhone, puis Notifications, puis ${NOM_APPLI}. Active « Autoriser les notifications » et reviens ici.`
        : `Appuie longtemps sur l’icône de ${NOM_APPLI}, touche « Infos », puis Notifications, et autorise-les. Ensuite, reviens ici.`}</p></div>`}
    ${possible === 'installer' && html`<div className="carte mt-5 px-5 pb-3 pt-5"><h2 className="font-titre text-[23px] leading-tight">D’abord, installe ${NOM_APPLI}</h2>
      <p className="mb-2 mt-2 text-[16px] leading-snug text-sable">Sur iPhone, les rappels marchent quand l’appli est sur l’écran d’accueil.</p><${EtapesInstallation} /></div>`}
    ${possible === 'impossible' && html`<p className="carte mt-5 px-5 py-5 text-[16px] leading-snug">${iphone
      ? 'Ton iPhone est trop ancien pour les recevoir : il faut iOS 16.4 ou plus récent. Regarde dans Réglages, Général, Mise à jour logicielle.'
      : 'Ce navigateur ne sait pas recevoir de rappels. Ouvre l’appli avec Chrome.'}</p>`}
  </section>`;
}
