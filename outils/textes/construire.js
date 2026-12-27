// Outil de préparation, pas utilisé par l'appli : fabrique les fichiers JSON du dossier donnees/.
// Un passage par ligne : he (hébreu), ph (phonétique), fr (français), si (condition du jour), ajout, rep, role, note, voix, cloture ; ou une aide : titre, consigne, pose.
// Pour corriger un mot, le plus simple est de modifier directement le fichier JSON.
// Lancer : SOURCES=/dossier/des/siddourim node outils/textes/construire.js
import fs from 'fs';
import './exceptions.js';
import {phrase,inconnus} from './phonetique.js';
import {corrigees} from './outils.js';
import MS from './minha-sepharade.js';import MA from './minha-ashkenaze.js';
import AS from './arvit-sepharade.js';import AA from './arvit-ashkenaze.js';
import CS from './chaharit-sepharade.js';import CA from './chaharit-ashkenaze.js';
import {SUITES} from './berakhot.js';import BS from './berakhot-sepharade.js';import BA from './berakhot-ashkenaze.js';
const LISTE=[MS,MA,AS,AA,CS,CA,BS,BA];
const affiche=(t)=>t.replace(/"/g,'״').normalize('NFD').replace(/[\u0592\u05BD]/g,'').replace(/\u05BA/g,'\u05B9').normalize('NFC');
const NOTES={ // aide affichée sur certains passages
 'ashkenaze:ete':'Beaucoup de communautés ashkénazes hors d’Israël ne disent rien ici en été.',
};
// Cha’harit est longue : ses étapes sont rangées en cinq parties. « court » marque celles de la version courte,
// l'ordre donné par le Choul'han Aroukh (Ora'h 'Haïm 52) à celui qui manque de temps : à faire valider par un rabbin.
const PARTIES=[
 ['lever','Au réveil',['reveil','torah','tallit','entree','korbanot']],
 ['psaumes','Les psaumes du matin',['hodou','baroukh-cheamar','achre','psaumes','chant-mer','yichtabah','hatsi-kaddich']],
 ['coeur','Le Chéma et l’Amida',['barekhou','chema','amida']],
 ['suite','Après l’Amida',['avinou','hallel','yehi-chem','tahanoun','hatsi-kaddich-2','lecture-torah','ouva-letsion','kaddich-titkabal','kaddich-chalem']],
 ['fin','Pour finir',['beit-yaakov','psaume-du-jour','kaddich-chelama','kave','kaddich-israel','barekhou-fin','alenou','kaddich-yatom','ledavid']],
];
const COURT=['reveil','torah','tallit','baroukh-cheamar','achre','yichtabah','hatsi-kaddich','barekhou','chema','amida','alenou'];
const enPlus=(P,s)=>{
  if(P.priere==='berakhot')return SUITES[s.id]?{suite:SUITES[s.id]}:{};
  if(P.priere!=='chaharit')return {};
  const partie=PARTIES.find((p)=>p[2].includes(s.id));if(!partie)throw new Error('Partie inconnue pour '+s.id);
  return {partie:partie[0],...(COURT.includes(s.id)?{court:true}:{})};
};
/** Choix du projet : en français, le nom de D. s'écrit « D. ». Le point de l'abréviation sert aussi de point final. */
const abreger=(fr)=>fr.replace(/\bDieu\b\.?/g,'D.');
/** Versets cités seuls, qui s'arrêtaient sur une virgule parce que la phrase continue dans la Bible */
const FINS=[['car l’Éternel était avec lui\u202f;','car l’Éternel était avec lui.'],['les eaux de cette source salutaire\u202f;','les eaux de cette source salutaire.'],
 ['une épée à deux tranchants dans leur main,','une épée à deux tranchants dans leur main.'],['dans l’empire du silence,','dans l’empire du silence.'],['Ma fiancée en toute loyauté','ma fiancée en toute loyauté']];
const finir=(fr)=>FINS.reduce((t,[a,b])=>(t.includes(a)?t.replace(a,b):t),fr);
/** Un verset cité seul garde parfois un guillemet sans son partenaire : on enlève ceux qui restent seuls */
function guillemets(l){
  let ouverts=[];
  const fermer=()=>{ouverts.reverse().forEach(([b,i])=>{b.fr=(b.fr.slice(0,i)+b.fr.slice(i+1)).replace(/^[\s\u00a0]+/,'').replace(/ \u00a0/g,' ');});ouverts=[];};
  l.forEach((b)=>{
    if(!b.fr){if(b.titre)fermer();return;}
    let r='';for(const ch of b.fr){if(ch==='«'){ouverts.push([b,r.length]);r+=ch;}else if(ch!=='»')r+=ch;else if(ouverts.length){ouverts.pop();r+=ch;}}
    b.fr=r.replace(/[\s\u00a0]+$/,'').replace(/^[\s\u00a0]+/,'');});
  fermer();
}
for(const P of LISTE){
  const ash=P.rite==='ashkenaze';
  const L=[];const w=(x)=>L.push(x);
  const tete={priere:P.priere,rite:P.rite,titre:P.titre,...(P.groupes?{groupes:P.groupes}:{}),...(P.priere==='chaharit'?{parties:PARTIES.map(([id,titre])=>({id,titre}))}:{}),source:P.source,
    aRelire:'Traduction française et phonétique provisoires : à faire relire par un rabbin avant publication.'};
  w(JSON.stringify(tete).slice(0,-1)+',"sections":[');
  P.sections.forEach((s,i)=>{
    const {blocs,avant,sansMarques,pose,...t}=s;
    w(JSON.stringify({...t,...enPlus(P,s)}).slice(0,-1)+',"blocs":[');
    const l=pose?[{pose}]:[];
    blocs.forEach((b)=>{
      if(!b.mots){l.push(b);return;}
      if(avant&&b.mots[0].c==='פותח')l.push(Object.values(avant)[0]); // aide placée avant « Potéa’h »
      const {mots,fr,paix,...r}=b;
      const he=affiche(mots.map((x)=>x.m+x.p).join(' '));
      if(ash&&r.ajout==='ete')r.note=NOTES['ashkenaze:ete'];
      l.push({he,ph:phrase(mots,ash&&!sansMarques),fr,...r});
    });
    guillemets(l);
    l.forEach((b)=>{if(b.fr)b.fr=abreger(finir(b.fr));});
    l.forEach((b,k)=>w(' '+JSON.stringify(b)+(k<l.length-1?',':'')));
    w(']}'+(i<P.sections.length-1?',':''));
  });
  w(']}');
  const f=new URL(`../../donnees/${P.priere}-${P.rite}.json`,import.meta.url).pathname;
  fs.writeFileSync(f,L.join('\n')+'\n');
  const j=JSON.parse(fs.readFileSync(f,'utf8'));
  console.log(f,(fs.statSync(f).size/1024).toFixed(0)+' Ko',j.sections.map(s=>`${s.id}:${s.blocs.length}`).join(' '));
}
console.log('mots inconnus',inconnus.size,'| corrections appliquées',corrigees.size);
