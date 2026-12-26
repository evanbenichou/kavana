// Version web app : l'appli reste sur le téléphone, s'ouvre sans réseau, et se met à jour toute seule.
// Le travail de téléchargement est fait par sw.js ; ici, on choisit le bon moment pour passer à la nouvelle version.

const DIX_MINUTES = 6e5;

/** Rien d'ouvert par-dessus les onglets : on peut recharger sans couper une prière, un réglage ou les questions du début */
const tranquille = () => Boolean(document.querySelector('nav')) && !document.querySelector('.lecteur, .panneau, .feuille');

export function suivreLesMisesAJour() {
  const sw = navigator.serviceWorker;
  if (!sw) return;
  let premiere = !sw.controller; // toute première visite : la version ouverte est déjà la bonne
  let touche = false; // quelqu'un s'en sert depuis qu'elle est à l'écran
  let prete = null; // nouvelle version téléchargée, pas encore utilisée
  let aRecharger = false;
  let inscription = null;
  let verifiee = Date.now();

  const essayer = () => {
    if (!tranquille() || (touche && !document.hidden)) return;
    if (aRecharger) { aRecharger = false; window.location.reload(); } else if (prete) prete.postMessage('utiliser');
  };
  const guetter = (nouvelle) => {
    if (!nouvelle) return;
    const voir = () => { if (nouvelle.state === 'installed' && sw.controller) { prete = nouvelle; essayer(); } };
    nouvelle.addEventListener('statechange', voir);
    voir();
  };

  sw.addEventListener('controllerchange', () => {
    if (premiere) { premiere = false; return; }
    prete = null;
    aRecharger = true;
    essayer();
  });
  window.addEventListener('pointerdown', () => { touche = true; }, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      touche = false;
      if (Date.now() - verifiee > DIX_MINUTES) { verifiee = Date.now(); inscription?.update().catch(() => {}); }
    }
    essayer();
  });

  sw.register('sw.js').then((r) => {
    inscription = r;
    guetter(r.waiting ?? r.installing);
    r.addEventListener('updatefound', () => guetter(r.installing));
  }).catch(() => {}); // pas de service worker (navigation privée) : l'appli marche quand même, avec du réseau
}

/** Demande au téléphone de ne pas effacer ce que la personne a noté quand il manque de place */
export const garderLaMemoire = () => { navigator.storage?.persist?.().catch(() => {}); };
