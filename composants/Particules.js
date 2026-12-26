// Poussière d'or : légère et lente sur l'écran d'accueil de l'appli, en éclat quand les trois prières sont faites.

import { html, useEffect, useRef, mouvementReduit } from './base.js';

/** mode « flotter » : en continu ; mode « eclat » : une seule fois, depuis le centre */
export function Particules({ mode = 'flotter', nombre = 34, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (mouvementReduit()) return undefined;
    const toile = ref.current;
    const ctx = toile.getContext('2d');
    let image;
    let l;
    let h;
    const taille = () => {
      const echelle = Math.min(2, window.devicePixelRatio || 1);
      l = toile.clientWidth;
      h = toile.clientHeight;
      toile.width = l * echelle;
      toile.height = h * echelle;
      ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
    };
    taille();
    window.addEventListener('resize', taille);

    const naitre = (depart) => {
      if (mode === 'eclat') {
        const angle = Math.random() * Math.PI * 2;
        const vitesse = 40 + Math.random() * 170;
        return {
          x: l / 2, y: h / 2, vx: Math.cos(angle) * vitesse, vy: Math.sin(angle) * vitesse - 40,
          r: 0.8 + Math.random() * 2.2, vie: 1.2 + Math.random() * 1.2, age: 0, phase: Math.random() * 6,
        };
      }
      return {
        x: Math.random() * l, y: depart ? Math.random() * h : h + 8, vx: (Math.random() - 0.5) * 7, vy: -5 - Math.random() * 13,
        r: 0.5 + Math.random() * 1.5, vie: 9 + Math.random() * 9, age: depart ? Math.random() * 9 : 0, phase: Math.random() * 6,
      };
    };

    let grains = Array.from({ length: nombre }, () => naitre(true));
    let avant = performance.now();
    const dessiner = (t) => {
      const dt = Math.min(0.05, (t - avant) / 1000);
      avant = t;
      ctx.clearRect(0, 0, l, h);
      grains = grains.map((g) => (g.age < g.vie && g.y > -10 ? g : (mode === 'eclat' ? null : naitre(false)))).filter(Boolean);
      for (const g of grains) {
        g.age += dt;
        if (mode === 'eclat') { g.vx *= 0.975; g.vy = g.vy * 0.975 + 26 * dt; }
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        const vie = g.age / g.vie;
        const lueur = Math.sin(Math.min(1, vie) * Math.PI) * (0.55 + 0.45 * Math.sin(g.phase + t / 420));
        ctx.globalAlpha = Math.max(0, lueur);
        ctx.fillStyle = g.r > 1.5 ? '#F6E3A1' : '#D9B548';
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, 7);
        ctx.fill();
      }
      if (grains.length) image = requestAnimationFrame(dessiner);
    };
    image = requestAnimationFrame(dessiner);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener('resize', taille);
    };
  }, [mode, nombre]);

  return html`<canvas ref=${ref} className=${`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />`;
}
