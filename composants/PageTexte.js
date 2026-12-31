// Une page de texte qui défile : garde sa place, cache l'en-tête pendant la lecture, reste au même mot quand on change la taille.

import { html, useState, useLayoutEffect, useRef, cx } from './base.js';
import { Passages } from './Passages.js';

const SEUIL = 74; // hauteur de l'en-tête : un passage est « à l'écran » s'il est en dessous
const INTERLIGNES = [1.5, 1.72, 2];

/** Tailles de texte, d'après les réglages de lecture */
export const tailles = (r) => {
  const k = 1.12 ** r.taille;
  return { '--he': `${28 * k}px`, '--ph': `${18.5 * k}px`, '--fr': `${17 * k}px`, '--inter': INTERLIGNES[r.interligne] };
};

/**
 * section : { he, titre, intro, blocs } ; depart : passage où ouvrir la page ; repere : passage à montrer d'une lueur
 * surPlace(bloc) : appelé quand on s'arrête de défiler ; barre : filet de progression ; avant / children : autour du texte
 * prose : longs passages (Tanakh, Michna), alignés comme dans un livre au lieu d'être centrés
 */
export function PageTexte({ section, r, noms, depart = 0, repere = null, surPlace, barre, setEntete, avant, bandeau, prose = false, children }) {
  const boite = useRef(null);
  const ancre = useRef({ bloc: depart ?? 0, y: SEUIL + 14 });
  const dernier = useRef(0);
  const attente = useRef(0);
  const touche = useRef(false); // l'utilisateur a-t-il déjà fait défiler ?
  const [annonce, setAnnonce] = useState(Boolean(bandeau));

  const elements = () => boite.current.querySelectorAll('[data-b]');
  /** Premier passage visible sous l'en-tête (recherche par moitiés : rapide même dans l'Amida) */
  const reperer = () => {
    const l = elements();
    const haut = boite.current.getBoundingClientRect().top;
    let a = 0;
    let b = l.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (l[m].getBoundingClientRect().top - haut < SEUIL) a = m + 1; else b = m; }
    if (l[a]) ancre.current = { bloc: Number(l[a].dataset.b), y: l[a].getBoundingClientRect().top - haut };
  };
  /** Remet le passage repéré au même endroit de l'écran */
  const replacer = () => {
    const { bloc, y } = ancre.current;
    const el = [...elements()].find((x) => Number(x.dataset.b) >= bloc);
    if (!el) return;
    boite.current.scrollTop += el.getBoundingClientRect().top - boite.current.getBoundingClientRect().top - y;
    dernier.current = boite.current.scrollTop;
  };
  const remplir = () => {
    const el = boite.current;
    if (barre?.current) barre.current.style.transform = `scaleX(${Math.min(1, el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight))})`;
  };

  // À l'ouverture : on revient exactement au passage gardé (et encore une fois quand les polices sont prêtes)
  useLayoutEffect(() => {
    if (depart) replacer();
    remplir();
    document.fonts?.ready.then(() => { if (boite.current && depart && !touche.current) { replacer(); remplir(); } });
    if (repere !== null) [...elements()].find((x) => Number(x.dataset.b) === repere)?.classList.add('repere');
    const t = setTimeout(() => setAnnonce(false), 6000);
    return () => { clearTimeout(t); clearTimeout(attente.current); };
  }, []);
  // Changement de taille, de langues ou de passages affichés : ce qu'on lisait reste à sa place
  const premier = useRef(true);
  useLayoutEffect(() => {
    if (premier.current) { premier.current = false; return; }
    if (boite.current.scrollTop > 0) replacer();
    remplir();
  }, [r, section.blocs.length]);

  const defiler = () => {
    const y = boite.current.scrollTop;
    const ecart = y - dernier.current;
    if (y < 50 || ecart < -14) setEntete(true); else if (ecart > 8) setEntete(false);
    if (Math.abs(ecart) > 8 || y < 50) dernier.current = y;
    remplir();
    clearTimeout(attente.current);
    attente.current = setTimeout(() => { reperer(); surPlace?.(y < 20 ? 0 : ancre.current.bloc); }, 180);
  };

  return html`<div ref=${boite} onScroll=${defiler} onPointerDown=${() => { touche.current = true; }} className="page entree-droite" tabIndex="-1">
    <article className=${cx('mx-auto max-w-[560px] px-5', prose && 'prose', r.hebreu + r.phonetique + r.francais > 1 ? !prose && 'empile' : (r.hebreu && 'hebreu-seul'))}>
      <header className="mb-8 text-center">
        <p lang="he" dir="rtl" className=${cx('font-titre leading-[1.15] text-or-clair', section.he.length > 14 ? 'text-[36px]' : 'text-[50px]')}>${section.he}</p>
        <h1 className="titre mt-0.5 text-[24px]">${section.titre.toUpperCase()}</h1>
        ${r.explications && section.intro && html`<p className="mx-auto mt-3 max-w-[22rem] text-balance text-[17px] leading-snug text-sable">${section.intro}</p>`}
      </header>
      ${avant}
      <${Passages} blocs=${section.blocs} r=${r} noms=${noms} />
      <footer className="mt-12 pb-[max(36px,env(safe-area-inset-bottom))]">${children}</footer>
    </article>
    ${annonce && html`<div className="reprise">${bandeau}</div>`}
  </div>`;
}
