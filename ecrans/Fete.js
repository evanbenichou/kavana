// Fiche d'une fête, d'un jeûne ou d'une date, en plein écran : le sens, les horaires de la ville, l'essentiel à savoir.

import { html, useMemo, useRef, useEffect } from '../composants/base.js';
import { IconeFermer } from '../composants/Icones.js';
import { FETES } from '../donnees/fetes.js';
import { jourSemaine, fetesDuJour, versHebreu, NOMS_MOIS } from '../logique/calendrier.js';
import { jourCivil } from '../logique/journee.js';
import { prochaine, horaires, periode, dansCombien, erouvTavchilin, soirDe } from '../logique/fetes.js';
import { dateFr, majuscule } from '../logique/dates.js';
import { maintenant } from '../logique/horloge.js';
import { useRetour } from '../logique/retour.js';

/** Prochaine date de la fiche à partir du jour n. Chabbat et Roch ’Hodech reviennent sans cesse : on les cherche à part. */
function trouver(fiche, n, lieu) {
  if (fiche === 'chabbat') {
    const samedi = n + ((6 - jourSemaine(n) + 7) % 7);
    return { fiche, debut: samedi, fin: samedi };
  }
  if (fiche === 'roch-hodech') {
    const est = (j) => fetesDuJour(j, lieu.israel).some((f) => f.type === 'roch-hodech');
    let j = n;
    while (!est(j)) j++;
    if (est(j - 1)) j -= 1;
    return { fiche, debut: j, fin: est(j + 1) ? j + 1 : j };
  }
  return prochaine(fiche, n, lieu.israel);
}

/** jour : date touchée dans le calendrier ; sans elle, on montre la prochaine fois */
export function Fete({ fiche, jour, profil, ouvrirExtrait, fermer }) {
  const lieu = profil.ville;
  const f = FETES[fiche];
  const boite = useRef(null);
  useRetour(true, fermer);
  useEffect(() => {
    boite.current?.focus({ preventScroll: true });
    const echap = (e) => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', echap);
    return () => document.removeEventListener('keydown', echap);
  }, []);
  const { e, lignes, erouv, quand, mois } = useMemo(() => {
    const ms = maintenant();
    const ev = trouver(fiche, jour ?? jourCivil(ms, lieu), lieu);
    const l = fiche === 'chabbat' ? [soirDe(ev.debut - 1, lieu), soirDe(ev.debut, lieu)] : (ev ? horaires(ev, lieu) : []);
    // « Dans 12 jours » n'a de sens que pour une date à venir
    const futur = ev && ev.fin >= jourCivil(ms, lieu);
    return {
      e: ev, lignes: l.filter(Boolean), erouv: ev ? erouvTavchilin(ev, lieu.israel) : null, quand: futur ? dansCombien(ev, ms, lieu) : null,
      mois: fiche === 'roch-hodech' && ev ? NOMS_MOIS[versHebreu(ev.fin).mois][0] : null,
    };
  }, [fiche, jour, lieu]);

  return html`<div ref=${boite} tabIndex="-1" className="lecteur" role="dialog" aria-modal="true" aria-label=${f.nom}>
    <div className="page px-5 pb-[max(32px,env(safe-area-inset-bottom))]"><div className="mx-auto w-full max-w-[480px]">
      <p lang="he" dir="rtl" className="fete-he fete-grand text-balance text-center">${f.he}</p>
      <h1 className="titre mt-2 text-balance text-center text-[27px] text-or-clair">${f.nom.toUpperCase()}${mois && ` ${mois.toUpperCase()}`}</h1>
      <p className="mt-1.5 text-center text-[16px] leading-snug text-sable">${f.genre}</p>
      ${e && html`<div className="carte carte-active mt-6 px-5 py-4 text-center">
        <p className="text-balance text-[18px] font-semibold leading-snug">${periode(e)}</p>
        <p className="mt-1 text-[15px] leading-snug text-sable">${(lieu.israel && f.quandIsrael) || f.quand}</p>
        ${quand && html`<p className="mt-1 text-[17px] font-semibold text-or-clair">${quand}</p>`}</div>`}

      <div className="mt-7 flex flex-col gap-3 text-[18px] leading-relaxed">${f.sens.map((t, i) => html`<p key=${i}>${t}</p>`)}</div>

      ${lignes.length > 0 && html`<section className="mt-8"><h2 className="font-titre text-[23px] leading-tight text-or-clair">Horaires à ${lieu.nom}</h2>
        <dl className="mt-2">${lignes.map((l, i) => html`<div key=${i} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 border-b border-ivoire/10 py-2.5 last:border-0">
          <dt><span className="block text-[17px] font-semibold leading-tight">${l.quoi}</span><span className="block text-[15px] leading-tight text-sable">${majuscule(dateFr(l.n))}</span></dt>
          <dd className="text-right text-[19px] font-semibold tabular-nums text-or-clair">${l.heure}</dd>
          ${l.note && html`<dd className="col-span-2 mt-1 text-[14px] leading-snug text-cendre">${l.note}</dd>`}</div>`)}</dl>
        ${erouv && html`<p className="mt-3 rounded-2xl bg-[#211A0C] px-4 py-3 text-[16px] leading-snug text-or-clair">Cette fois, la fête touche Chabbat. Pense à l’érouv tavchilin ${dateFr(erouv)}, avant la fête, pour pouvoir préparer les repas de Chabbat.</p>`}</section>`}

      <section className="mt-8"><h2 className="font-titre text-[23px] leading-tight text-or-clair">L’essentiel</h2>
        <ul className="mt-2 flex flex-col gap-1">${f.essentiel.map((t, i) => html`<li key=${i} className="particularite">${t}</li>`)}</ul></section>

      ${f.siddour && html`<section className="mt-8"><h2 className="font-titre text-[23px] leading-tight text-or-clair">Dans ton Siddour</h2>
        <div className="mt-3 flex flex-col gap-3">${f.siddour.map((s) => html`<button key=${s.id} type="button" onClick=${() => ouvrirExtrait({ priere: s.priere, id: s.id })} className="bouton-ligne">${s.titre}</button>`)}</div></section>`}

      <p className="mt-9 text-center text-[15px] leading-snug text-cendre">Un résumé pour s’y retrouver, à faire relire.<br />Pour ton cas, demande à ton rabbin.</p>
      <button type="button" onClick=${fermer} className="bouton-texte mt-3">Fermer</button>
    </div></div>
    <header className="lecteur-entete"><button type="button" onClick=${fermer} className="bouton-icone" aria-label="Fermer"><${IconeFermer} /></button></header>
  </div>`;
}
