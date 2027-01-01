// Compter l'Omer demande la nuit. Avant, on dit à quelle heure ; et dans la journée, comment rattraper l'oubli de la veille.

import { html } from './base.js';
import { momentDeLOmer } from '../logique/journee.js';
import { hhmm } from '../logique/zmanim.js';

const rang = (x) => (x === 1 ? '1er' : `${x}e`);

/** blocs : tous les passages de la section, avec le compte de chaque soir */
export function AvisOmer({ blocs, ms, lieu }) {
  const m = momentDeLOmer(ms, lieu);
  if (!m) return null;
  const compte = m.hier > 0 ? blocs.find((b) => b.si === `omer${m.hier}`) : null;
  return html`<div className="passage-du !mb-8 !max-w-none !text-left">
    ${m.soir > 0 && html`<p>Le ${rang(m.soir)} jour se compte ce soir, quand il fait nuit : à partir de ${hhmm(m.nuit, lieu.tz)}.</p>`}
    ${compte && html`<div className=${m.soir > 0 ? 'mt-3' : ''}><p className="font-semibold">Oublié hier soir ?</p>
      <p className="mt-0.5">Jusqu’à ${hhmm(m.coucher, lieu.tz)}, compte le ${rang(m.hier)} jour, sans la bénédiction :</p>
      <p lang="he" dir="rtl" className="mt-2 font-hebreu text-[22px] leading-[1.5] text-ivoire">${compte.he}</p><p className="mt-1 text-ivoire">${compte.ph}</p>
      ${m.soir > 0 && html`<p className="mt-2">Et ce soir, tu reprends avec la bénédiction.</p>`}</div>`}
  </div>`;
}
