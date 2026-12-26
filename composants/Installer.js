// Version web app : comment mettre Kavana sur l'écran d'accueil, avec les étapes du téléphone et du navigateur utilisés.

import { html, useState, useEffect, cx } from './base.js';
import { Etoile } from './Etoile.js';
import { IconePartager, IconePlus, IconePoints, IconePointsHauts, IconeTraits, IconeEtoile } from './Icones.js';
import { NOM_APPLI } from '../donnees/textes.js';
import { navigateur } from '../logique/version.js';

const PARTAGER = [IconePartager, 'Touche « Partager », le carré avec une flèche.'];
const SUR_L_ECRAN = [IconePlus, 'Descends, puis choisis « Sur l’écran d’accueil ».'];
const OUVRIR = [IconeEtoile, `Touche « Ajouter », puis ouvre ${NOM_APPLI} depuis sa nouvelle icône.`];

/** Étapes : [icône, texte]. Dans Safari, le bouton « Partager » change de place selon la version d'iOS. */
function etapes({ appareil, nom, version }) {
  if (appareil === 'android') {
    return [
      nom === 'chrome' ? [IconePointsHauts, 'Touche les trois points, en haut à droite.'] : [IconeTraits, 'Ouvre le menu de ton navigateur.'],
      [IconePlus, 'Choisis « Ajouter à l’écran d’accueil », puis « Installer ».'],
      [IconeEtoile, `Ouvre ${NOM_APPLI} depuis sa nouvelle icône.`],
    ];
  }
  if (nom === 'chrome') return [[IconePartager, 'Touche « Partager », dans la barre d’adresse.'], SUR_L_ECRAN, OUVRIR];
  if (nom === 'autre') return [[IconeTraits, 'Ouvre le menu de ton navigateur, puis « Partager ».'], SUR_L_ECRAN, OUVRIR];
  if (version >= 27) return [[IconeTraits, 'Touche les trois traits à côté de l’adresse, puis « Partager ».'], SUR_L_ECRAN, OUVRIR];
  if (version === 26) return [[IconePoints, 'Touche les trois points à côté de l’adresse, puis « Partager ».'], SUR_L_ECRAN, OUVRIR];
  return [PARTAGER, SUR_L_ECRAN, OUVRIR];
}

/** Android sait installer l'appli d'un seul appui, si le navigateur l'a proposé (l'invitation est gardée par index.html) */
function useInvitation() {
  const [invitation, setInvitation] = useState(window.kavanaInvitation ?? null);
  const [faite, setFaite] = useState(false);
  useEffect(() => {
    const prete = () => setInvitation(window.kavanaInvitation);
    const installee = () => setFaite(true);
    window.addEventListener('kavana-invitation', prete);
    window.addEventListener('appinstalled', installee);
    return () => { window.removeEventListener('kavana-invitation', prete); window.removeEventListener('appinstalled', installee); };
  }, []);
  const installer = async () => {
    invitation.prompt();
    const { outcome } = await invitation.userChoice;
    window.kavanaInvitation = null; // une invitation ne sert qu'une fois
    setInvitation(null);
    if (outcome === 'accepted') setFaite(true);
  };
  return { invitation, installer, faite };
}

function CopierLeLien() {
  const [copie, setCopie] = useState(null);
  const lien = window.location.href.split(/[?#]/)[0];
  const copier = () => navigator.clipboard.writeText(lien).then(() => setCopie(true), () => setCopie(false));
  return html`<div className="mt-4"><button type="button" onClick=${copier} className="bouton-or">${copie ? 'Lien copié' : 'Copier le lien'}</button>
    ${copie === false && html`<p className="mt-3 select-all text-center text-[15px] text-sable">${lien}</p>`}</div>`;
}

/** Les étapes seules, sur la première page du lien (dans un cadre) ou dans les Réglages */
export function EtapesInstallation({ cadre = false }) {
  const [ou] = useState(navigateur);
  const { invitation, installer, faite } = useInvitation();
  if (faite) return html`<p className="text-center text-[18px] leading-snug">C’est fait ! Ferme cette page, puis ouvre ${NOM_APPLI} depuis ton écran d’accueil.</p>`;
  if (ou.nom === 'integre') {
    return html`<p className="text-center text-[18px] leading-snug">Ouvre d’abord ce lien dans ${ou.appareil === 'iphone' ? 'Safari' : 'Chrome'} : on ne peut pas installer l’appli depuis ici.</p><${CopierLeLien} />`;
  }
  if (invitation) return html`<button type="button" onClick=${installer} className="bouton-or">Installer ${NOM_APPLI}</button>`;
  return html`<ol className=${cx('flex flex-col', cadre && 'carte px-5 py-2.5')}>
    ${etapes(ou).map(([Icone, texte], i) => html`<li key=${texte} className=${cx('flex items-center gap-4 py-3.5', i > 0 && 'border-t border-or/15')}>
      <span className="icone-etape" aria-hidden="true"><${Icone} taille=${26} /></span>
      <span className="flex-1 text-left text-[17px] leading-snug">${texte}</span></li>`)}
  </ol>`;
}

/** Première page du lien, avant les questions : l'appli installée a sa propre mémoire, mieux vaut commencer dedans */
export function PageInstallation({ continuer }) {
  return html`<div className="flex h-full flex-col">
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-[max(20px,env(safe-area-inset-top))]">
      <div className="m-auto w-full py-4 text-center">
        <span className="icone-appli mb-6"><${Etoile} taille=${66} allumees=${Array(6).fill(true)} /></span>
        <h1 className="titre text-[28px] text-or-clair">INSTALLE ${NOM_APPLI.toUpperCase()}</h1>
        <p className="mx-auto mt-3 max-w-[330px] text-balance text-[17px] leading-snug text-sable">En plein écran, avec son icône, et le Siddour même sans réseau.</p>
        <div className="mt-7"><${EtapesInstallation} cadre /></div>
        <p className="mx-auto mt-5 max-w-[330px] text-balance text-[15px] leading-snug text-cendre">Installe-la avant de commencer : tes réponses et tes prières notées resteront dans l’appli installée.</p>
      </div>
    </div>
    <div className="px-6 pb-[max(16px,env(safe-area-inset-bottom))]"><button type="button" onClick=${continuer} className="bouton-texte">Continuer dans le navigateur</button></div>
  </div>`;
}
