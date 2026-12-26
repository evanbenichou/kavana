// Où tourne l'appli ? Dans la visionneuse de claude.ai, ou sur son propre site, d'où elle peut s'installer sur l'écran d'accueil.

/** Vrai pour la version web app, hébergée sur son propre site (voir outils/web.mjs) */
export const estWeb = document.documentElement.dataset.version === 'web';

/** Date de la mise à jour installée, pour savoir quelle version a un testeur */
export const dateVersion = document.querySelector('meta[name="kavana-version"]')?.content;

/** L'appli est-elle ouverte depuis son icône, en plein écran ? */
export const installee = () => navigator.standalone === true
  || window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;

/** Téléphone et navigateur, pour donner les bonnes étapes d'installation */
export function navigateur() {
  const ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (apple) {
    if (/CriOS\//.test(ua)) return { appareil: 'iphone', nom: 'chrome' };
    if (/FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo/.test(ua)) return { appareil: 'iphone', nom: 'autre' };
    // Un lien ouvert dans Instagram ou Messenger n'est pas dans Safari : impossible d'installer de là
    if (!/Version\/\d+.*Safari\//.test(ua) || /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly/.test(ua)) return { appareil: 'iphone', nom: 'integre' };
    return { appareil: 'iphone', nom: 'safari', version: Number(/Version\/(\d+)/.exec(ua)[1]) };
  }
  if (/Android/.test(ua)) return { appareil: 'android', nom: /SamsungBrowser|EdgA|OPR\/|Firefox/.test(ua) ? 'autre' : (/; wv\)|FBAN|FBAV|Instagram|Snapchat/.test(ua) ? 'integre' : 'chrome') };
  return { appareil: 'ordinateur' };
}

/** Faut-il proposer d'installer l'appli ? Seulement sur un téléphone, et tant qu'elle ne l'est pas. */
export const peutSInstaller = () => estWeb && !installee() && navigateur().appareil !== 'ordinateur';
