// L'heure de l'appli. En temps normal c'est l'heure réelle ; l'horloge de test permet de la décaler.

import { useState, useEffect } from '../composants/base.js';

let decalage = 0;
const abonnes = new Set();

export const maintenant = () => Date.now() + decalage;
export const estSimulee = () => decalage !== 0;

/** Décalage en cours, pour retrouver le même moment après une mise à jour du prototype */
export const lireDecalage = () => decalage;
export const poserDecalage = (d) => { decalage = Number(d) || 0; };

/** Place l'appli à un autre moment (l'heure continue d'avancer), ou revient à l'heure réelle avec null */
export function simuler(ms) {
  decalage = ms === null ? 0 : ms - Date.now();
  abonnes.forEach((prevenir) => prevenir());
}

/** Heure mise à jour chaque seconde */
export function useHorloge() {
  const [ms, setMs] = useState(maintenant);
  useEffect(() => {
    let minuteur;
    const tic = () => {
      clearTimeout(minuteur);
      setMs(maintenant());
      minuteur = setTimeout(tic, 1000 - (maintenant() % 1000) + 4);
    };
    tic();
    abonnes.add(tic);
    document.addEventListener('visibilitychange', tic);
    return () => {
      clearTimeout(minuteur);
      abonnes.delete(tic);
      document.removeEventListener('visibilitychange', tic);
    };
  }, []);
  return ms;
}
