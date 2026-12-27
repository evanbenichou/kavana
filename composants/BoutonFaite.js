// Le rond à cocher « Je l'ai faite » : prières et téfilines

import { html, cx } from './base.js';
import { IconeCoche } from './Icones.js';

export function BoutonFaite({ faite, partielle, desactive, heure, surClic, nom, libelle = ['Faite', 'Je l’ai faite'], dire = `J’ai fait ${nom}` }) {
  return html`<button type="button" onClick=${surClic} disabled=${desactive} aria-pressed=${faite}
    aria-label=${faite ? `${nom} ${libelle[0].toLowerCase()}${partielle ? ' en partie' : ''}. Toucher pour annuler` : dire} className=${cx('faite', faite && 'faite-oui')}>
    <span className="faite-rond" aria-hidden="true">${faite && html`<${IconeCoche} taille=${20} className="coche" />`}</span>
    <span className="text-[15px] font-semibold leading-tight">${faite ? html`${partielle ? 'En partie' : libelle[0]}${heure && html`<br /><span className="font-normal text-sable">${heure}</span>`}` : libelle[1]}</span>
  </button>`;
}
