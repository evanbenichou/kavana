// Filet de sécurité : si un écran plante, on propose de continuer au lieu de laisser une page noire.

import { html } from './base.js';
import { toutEffacer } from '../logique/stockage.js';

export class Protection extends window.React.Component {
  constructor(props) {
    super(props);
    this.state = { panne: false, essais: 0 };
  }

  static getDerivedStateFromError() {
    return { panne: true };
  }

  render() {
    const { panne, essais } = this.state;
    const reprendre = () => this.setState({ panne: false, essais: essais + 1 });
    if (!panne) return html`<div key=${essais} className="contents">${this.props.children}</div>`;
    return html`<div className="flex h-full flex-col items-center justify-center px-8 text-center" role="alert">
      <h1 className="font-titre text-[28px] leading-tight text-or-clair">Cet écran a eu un problème</h1>
      <p className="mt-3 text-[17px] leading-snug text-sable">Ce que tu as noté est gardé. Dis-nous ce que tu faisais juste avant, ça nous aide à corriger.</p>
      <button type="button" onClick=${reprendre} className="bouton-or mt-8">Revenir à l’accueil</button>
      ${essais > 0 && html`<button type="button" onClick=${() => { toutEffacer(); reprendre(); }} className="bouton-texte">Ça recommence ? Tout effacer et repartir de zéro</button>`}
    </div>`;
  }
}
