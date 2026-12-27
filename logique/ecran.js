// Pendant une prière, l'écran ne s'éteint pas tout seul : on peut lire longtemps sans toucher le téléphone.

const OUBLI = 20 * 60 * 1000; // rien touché depuis 20 minutes : le téléphone est sans doute posé quelque part, l'écran peut s'éteindre
const GESTES = ['click', 'touchend'];

/** Garde l'écran allumé jusqu'à ce qu'on appelle la fonction renvoyée. Sans effet sur un téléphone qui ne sait pas le faire. */
export function garderEcranAllume() {
  if (!navigator.wakeLock) return () => {};
  let verrou = null;
  let demande = false;
  let fini = false;
  let vu = Date.now();
  const lacher = () => { verrou?.release().catch(() => {}); verrou = null; };
  // L'iPhone n'accepte qu'après un appui, et oublie tout quand on quitte l'appli : on redemande à chaque geste s'il le faut
  const prendre = async () => {
    vu = Date.now();
    if (fini || demande || document.hidden || (verrou && !verrou.released)) return;
    demande = true;
    try {
      const v = await navigator.wakeLock.request('screen');
      if (fini) v.release().catch(() => {}); else verrou = v;
    } catch { /* refusé, par exemple quand la batterie est faible : l'écran suit les réglages du téléphone */ }
    demande = false;
  };
  const lire = () => { vu = Date.now(); };
  const garde = setInterval(() => { if (Date.now() - vu > OUBLI) lacher(); }, 60 * 1000);
  document.addEventListener('visibilitychange', prendre);
  document.addEventListener('scroll', lire, { capture: true, passive: true });
  GESTES.forEach((g) => document.addEventListener(g, prendre, { passive: true }));
  prendre();
  return () => {
    fini = true;
    clearInterval(garde);
    document.removeEventListener('visibilitychange', prendre);
    document.removeEventListener('scroll', lire, { capture: true });
    GESTES.forEach((g) => document.removeEventListener(g, prendre));
    lacher();
  };
}
