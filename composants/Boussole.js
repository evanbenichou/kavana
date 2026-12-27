// La boussole vers Jérusalem. Une pointe de l'étoile montre la direction ; quand on y fait face, toute l'étoile s'allume.

import { html, useState, useEffect, useRef, useMemo, cx } from './base.js';
import { Feuille } from './Feuille.js';
import { geometrie } from './Etoile.js';
import { IconeBoussole, IconeChevron } from './Icones.js';
import { versJerusalem, ecart, accordBoussole, demanderBoussole, quandAccord, suivreBoussole } from '../logique/boussole.js';
import { maintenant } from '../logique/horloge.js';
import { navigateur } from '../logique/version.js';

const RAD = Math.PI / 180;
const FACE = 5; // l'étoile s'allume à 5° près : une boussole de téléphone n'est pas plus précise

const PHRASES = {
  face: 'Tu es face à Jérusalem',
  'peu-droite': 'Encore un peu vers la droite',
  'peu-gauche': 'Encore un peu vers la gauche',
  droite: 'Tourne-toi vers la droite',
  gauche: 'Tourne-toi vers la gauche',
  derriere: 'Jérusalem est derrière toi',
};

/** angle : ce qu'il reste à tourner, positif vers la droite. On ne quitte « face » qu'à 9°, pour que l'écran ne clignote pas. */
function ouTourner(angle, avant) {
  const a = Math.abs(angle);
  if (a <= (avant === 'face' ? FACE + 4 : FACE)) return 'face';
  if (a > 150) return 'derriere';
  return `${a < 35 ? 'peu-' : ''}${angle > 0 ? 'droite' : 'gauche'}`;
}

/**
 * Suit la boussole tant que l'écran est ouvert. tourner(angle, cap) redessine l'aiguille à chaque image, sans passer par React.
 * etat : 'a-demander' | 'question' | 'attente' | 'direct' | 'refuse' | 'absente' ; sens : une clé de PHRASES
 */
function useBoussole(direction, tourner, visible = true) {
  const lire = () => (accordBoussole() === 'donne' ? 'attente' : accordBoussole());
  const [etat, setEtat] = useState(lire);
  const [sens, setSens] = useState(null);
  const [floue, setFloue] = useState(false);
  const dessin = useRef(tourner);
  dessin.current = tourner;
  useEffect(() => quandAccord(() => setEtat((e) => (e === 'direct' ? e : lire()))), []);

  const active = visible && Boolean(direction) && (etat === 'attente' || etat === 'direct');
  useEffect(() => {
    if (!active) return undefined;
    let signal = null;
    let precedent = 0;
    let x = 0;
    let y = 0;
    let vu = { sens: null, floue: false };
    let image = requestAnimationFrame(function dessiner(t) {
      image = requestAnimationFrame(dessiner);
      if (!signal) return;
      // Moyenne glissante : l'aiguille suit la main sans trembler
      const k = precedent ? 1 - Math.exp((precedent - t) / 110) : 1;
      precedent = t;
      const vrai = (signal.cap + direction.nord) * RAD;
      x += k * (Math.cos(vrai) - x);
      y += k * (Math.sin(vrai) - y);
      const cap = Math.atan2(y, x) / RAD;
      const angle = ecart(cap, direction.cap);
      dessin.current(angle, cap);
      const nouveau = { sens: ouTourner(angle, vu.sens), floue: signal.floue };
      if (nouveau.sens !== vu.sens) setSens(nouveau.sens);
      if (nouveau.floue !== vu.floue) setFloue(nouveau.floue);
      vu = nouveau;
    });
    const arreter = suivreBoussole((s) => { if (!signal) setEtat('direct'); signal = s; });
    const silence = setTimeout(() => { if (!signal) setEtat('absente'); }, 3000);
    return () => { arreter(); cancelAnimationFrame(image); clearTimeout(silence); };
  }, [active, direction]);
  return { etat, sens: etat === 'direct' ? sens : null, floue };
}

/** « sud-est » ne se coupe pas en bout de ligne */
const Mots = ({ mots }) => mots.split(/(\S+-\S+)/).map((m, i) => (i % 2 ? html`<span key=${i} className="whitespace-nowrap">${m}</span>` : m));

const pivoter = (ref, angle) => ref.current?.setAttribute('transform', `rotate(${angle.toFixed(2)})`);

/** L'étoile, une pointe vers Jérusalem. Les cinq autres s'allument quand on y est. */
function Aiguille({ r, trait, face }) {
  const g = useMemo(() => geometrie(0, r), [r]);
  return html`<g>
    ${g.pointes.map((p, k) => html`<g key=${k} className=${cx(k > 0 && 'rose-pointe', face && 'rose-allumee')}>${p.facettes.map((f, i) => html`<polygon key=${i} points=${f.points} fill=${f.ton} />`)}</g>`)}
    <polygon points=${g.hexagone} fill="#C9A227" className=${cx('rose-pointe', face && 'rose-allumee')} />
    ${g.triangles.map((t, i) => html`<polygon key=${i} points=${t} fill="none" stroke="#C9A227" strokeWidth=${trait} strokeLinejoin="round" opacity=".85" />`)}
  </g>`;
}

const LETTRES = [['N', 0], ['E', 90], ['S', 180], ['O', 270]];
const TRAITS = Array.from({ length: 24 }, (_, i) => i * 15).filter((a) => a % 90);
const bord = (a) => `${(116 * Math.sin(a * RAD)).toFixed(2)} ${(-116 * Math.cos(a * RAD)).toFixed(2)}`;

function Rose({ cadran, aiguille, face }) {
  return html`<svg viewBox="-150 -150 300 300" className=${cx('rose', face && 'rose-face')} aria-hidden="true">
    <defs><radialGradient id="rose-or"><stop offset="0" stopColor="#C9A227" stopOpacity=".5" /><stop offset="1" stopColor="#C9A227" stopOpacity="0" /></radialGradient></defs>
    <circle r="112" fill="url(#rose-or)" className=${cx('rose-pointe', face && 'rose-allumee')} />
    <circle r="116" className="rose-cercle" />
    <path d=${`M${bord(-FACE)} A116 116 0 0 1 ${bord(FACE)}`} className="rose-devant" />
    <g ref=${cadran}>
      ${TRAITS.map((a) => html`<path key=${a} d="M0-111v6" transform=${`rotate(${a})`} className="rose-trait" />`)}
      ${LETTRES.map(([l, a]) => html`<text key=${l} y="-86" transform=${`rotate(${a})`} className=${cx('rose-lettre', l === 'N' && 'rose-nord')}>${l}</text>`)}
    </g>
    <g ref=${aiguille}>
      <${Aiguille} r=${62} trait=${1.5} face=${face} />
      <path d="M0-113l5.5 16h-11z" fill="#F3DC96" />
      <text y="-126" lang="he" className="rose-he">ירושלים</text>
    </g>
  </svg>`;
}

const TITRES = { 'a-demander': 'La boussole attend ton accord', refuse: 'La boussole est bloquée', absente: 'Pas de boussole sur cet appareil' };
const debloquer = () => (navigateur().appareil === 'iphone'
  ? 'Ferme Kavana, rouvre-la, puis touche « Autoriser ». En attendant, prends l’app Boussole de ton téléphone.'
  : 'Autorise les capteurs de mouvement pour ce site dans les réglages de ton navigateur.');

/** Grande boussole, dans une feuille */
export function FeuilleBoussole({ lieu, fermer }) {
  const direction = useMemo(() => versJerusalem(lieu, maintenant()), [lieu]);
  const cadran = useRef(null);
  const aiguille = useRef(null);
  const { etat, sens, floue } = useBoussole(direction, (angle, cap) => { pivoter(cadran, -cap); pivoter(aiguille, angle); });
  const direct = etat === 'direct';
  // Sans boussole : une rose fixe, le nord en haut
  useEffect(() => { if (!direct) { pivoter(cadran, 0); pivoter(aiguille, direction.cap); } }, [direct, direction]);
  return html`<${Feuille} titre="Vers Jérusalem" fermer=${fermer} haute>
    <div className="text-center">
      <${Rose} cadran=${cadran} aiguille=${aiguille} face=${sens === 'face'} />
      <p role="status" className="rose-phrase text-balance font-titre text-[26px] leading-tight text-ivoire">
        ${direct ? PHRASES[sens] ?? '' : TITRES[etat] ?? 'La boussole s’oriente…'}</p>
      <p className="mx-auto mt-2 max-w-[21rem] text-balance text-[17px] leading-snug">Depuis ${lieu.nom}, Jérusalem est <${Mots} mots=${direction.mots} />, à environ ${direction.boussole}° sur une boussole.</p>
      <p className="mx-auto mt-2 max-w-[21rem] text-balance text-[16px] leading-snug text-sable">
        ${direct && (floue ? 'La boussole hésite : dessine un grand 8 dans l’air avec ton téléphone.' : 'Garde ton téléphone à plat, loin du métal et des aimants.')}
        ${etat === 'refuse' && debloquer()}
        ${etat === 'absente' && 'Sur ce dessin, le nord est en haut.'}</p>
      ${direction.carte && html`<p className="mx-auto mt-2 max-w-[21rem] text-balance text-[16px] leading-snug text-sable">C’est le chemin le plus court. Sur une carte à plat, on irait plutôt <${Mots} mots=${direction.carte} />, et beaucoup de communautés prient de ce côté : suis l’usage de la tienne.</p>`}
      <p className="mx-auto mt-2 max-w-[21rem] text-balance text-[16px] leading-snug text-sable"><span className="block">Pas besoin d’être au degré près.</span> À la synagogue, <span className="whitespace-nowrap">tourne-toi</span> comme l’assemblée.</p>
      ${etat === 'a-demander'
        ? html`<button type="button" onClick=${demanderBoussole} className="bouton-or mt-5">Activer la boussole</button><button type="button" onClick=${fermer} className="bouton-texte">Fermer</button>`
        : html`<button type="button" onClick=${fermer} className="bouton-or mt-5">C’est bon</button>`}
    </div>
  <//>`;
}

/** Vers où se tourner, au début de l'Amida et sur la page de garde. L'étoile bouge toute seule dès qu'on a le droit de lire la boussole. */
export function Direction({ lieu, ouvrir, className }) {
  const direction = useMemo(() => versJerusalem(lieu, maintenant()), [lieu]);
  const aiguille = useRef(null);
  // Plus à l'écran, on n'écoute plus la boussole : pendant l'Amida, elle userait la batterie pour rien
  const ligne = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ligne.current) return undefined;
    const oeil = new IntersectionObserver((l) => setVisible(l[l.length - 1].isIntersecting));
    oeil.observe(ligne.current);
    return () => oeil.disconnect();
  }, []);
  const { etat, sens } = useBoussole(direction, (angle) => pivoter(aiguille, angle), visible);
  if (!direction) return html`<p className=${cx('text-center text-[16px] leading-snug text-sable', className)}>À Jérusalem, tourne-toi vers le mont du Temple.</p>`;
  const direct = etat === 'direct' && sens;
  return html`<button ref=${ligne} type="button" onClick=${() => { demanderBoussole(); ouvrir(); }} className=${cx('direction', sens === 'face' && 'direction-face', className)}>
    <span className="direction-rond">${direct
      ? html`<svg width="46" height="46" viewBox="-50 -50 100 100" aria-hidden="true"><g ref=${aiguille}><${Aiguille} r=${36} trait=${2.6} face=${sens === 'face'} /><path d="M0-50l4.5 12h-9z" fill="#F3DC96" /></g></svg>`
      : html`<${IconeBoussole} taille=${28} />`}</span>
    <span className="min-w-0 flex-1">
      <span className="block text-[17px] font-semibold leading-tight">${direct ? PHRASES[sens] : 'Boussole vers Jérusalem'}</span>
      <span className="mt-0.5 block text-[15px] leading-snug text-sable">Depuis ${lieu.nom} : <${Mots} mots=${direction.mots} />.</span>
    </span>
    <${IconeChevron} taille=${20} className="shrink-0 -rotate-90 text-or-clair" />
  </button>`;
}
