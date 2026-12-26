// Le bouton « retour » du téléphone, ou le glissé depuis le bord de l'écran, ferme l'écran ouvert au lieu de quitter l'appli.
// Principe : autant d'entrées dans l'historique du navigateur que d'écrans ouverts les uns sur les autres.

import { useEffect, useRef } from '../composants/base.js';

const pile = []; // écrans ouverts, du plus ancien au plus récent
// Entrées que nous avons ajoutées dans l'historique. Après une mise à jour, la page se recharge mais elles sont toujours là.
let entrees = Number(window.history.state?.kavana) || 0;
let demandes = 0; // retours lancés par nous-mêmes, à ne pas prendre pour ceux de l'utilisateur
let prevu = false;

/** Met l'historique au même niveau que la pile. Attend que tous les écrans aient fini de s'ouvrir ou de se fermer. */
function accorder() {
  prevu = false;
  const ecart = pile.length - entrees;
  if (ecart === 0) return;
  try {
    if (ecart > 0) for (let i = 1; i <= ecart; i++) window.history.pushState({ kavana: entrees + i }, '');
    else { demandes += 1; window.history.go(ecart); }
    entrees = pile.length;
  } catch {
    // Historique interdit par le navigateur : les boutons de l'appli suffisent
  }
}

const prevoir = () => { if (!prevu) { prevu = true; setTimeout(accorder, 0); } };

window.addEventListener('popstate', (e) => {
  entrees = Number(e.state?.kavana) || 0;
  if (demandes > 0) demandes -= 1; else while (pile.length > entrees) pile.pop().fermer();
  prevoir();
});

/** niveaux : nombre de retours possibles depuis cet écran (true compte pour un) ; reculer : ce que fait un retour */
export function useRetour(niveaux, reculer) {
  const action = useRef(reculer);
  action.current = reculer;
  const n = Number(niveaux);
  useEffect(() => {
    const miens = Array.from({ length: n }, () => ({ fermer: () => action.current() }));
    pile.push(...miens);
    prevoir();
    return () => {
      for (const ecran of miens) if (pile.includes(ecran)) pile.splice(pile.indexOf(ecran), 1);
      prevoir();
    };
  }, [n]);
}
