// Fabrique les fichiers de textes : prend l'hébreu dans les siddourim libres de Sefaria, le découpe, y associe la traduction, génère la phonétique
import fs from 'fs';
const D=process.env.SOURCES??new URL('./sources/',import.meta.url).pathname; // dossier des siddourim téléchargés depuis Sefaria
const lire=(f)=>JSON.parse(fs.readFileSync(D+f,'utf8'));
export const SEF=lire('3f1013_json-Liturgy-Siddur-Siddur_Edot_HaMizrach-Hebrew-Torat_Emet_357.json').text; // tout le siddour sépharade
export const ASH=lire('3f1013_json-Liturgy-Siddur-Siddur_Ashkenaz-Hebrew-The_Metsudah_siddur_1981.json').text; // tout le siddour ashkénaze
export const DAAT=lire('ash_Daat20Siddur20Ashkenazjson.json').text; // siddour ashkénaze du domaine public, pour les bénédictions qui manquent au premier
export const S=SEF['Weekday Mincha'];
export const A=ASH.Weekday.Minchah;
const rab={};
/** Ce chapitre est imprimé en vers : chaque ligne y commence par une majuscule, à retirer au milieu d'une phrase */
const PROPRES=/^(Éternel|Israël|Isaac|Jacob|Abraham|Canaan|Dieu|Lui|Il)$/;
const sansVers=(t)=>t.replace('réjouissent Que','réjouissent, que').replace('transports Avec','transports avec').replace('joyeusement A ','joyeusement à ')
 .replace(/([a-zé],? ?[,;]) ([A-ZÀÉ][a-zéèêû]*)/g,(x,a,m)=>(PROPRES.test(m)?x:`${a} ${m[0].toLowerCase()}${m.slice(1)}`));
/** Verset de la Bible du Rabbinat (1899, domaine public) */
export function R(livre,c,v){rab[livre]??=lire(`tanakh/${livre}.fr.json`).text;
  if(livre==='Psalms'&&c===67&&v===2)return typo('Que Dieu nous prenne en grâce et nous bénisse ! Qu’il fasse luire sa face sur nous ! Sélah !'); // la version numérisée dit « me » là où l'hébreu dit « nous »
  // Le Rabbinat rattache la fin du verset 2 au verset 3 : on suit la coupure de l'hébreu
  if(livre==='Psalms'&&c===126&&v===2)return typo('Alors notre bouche s’emplit de chants joyeux et notre langue d’accents d’allégresse. Alors on s’écria parmi les peuples : « Le Seigneur a fait de grandes choses pour ces gens ! »');
  if(livre==='Psalms'&&c===126&&v===3)return typo('Oui, l’Éternel a fait de grandes choses à notre égard, profonde est notre joie.');
  if(livre==='Psalms'&&c===124&&v===1)return typo('Cantique des degrés. De David. « Si l’Éternel n’avait été avec nous, peut bien dire Israël,');
  if(livre==='I_Chronicles'&&c===16)return typo(sansVers(rab[livre][c-1][v-1].replace(/<[^>]+>/g,' ').replace(/\[|\]/g,'').replace(/\s+/g,' ').trim()));
  if(livre==='Psalms'&&c===115&&v===18)return typo('Quant à nous, nous bénissons l’Éternel, maintenant et à tout jamais. Alléluia !'); // verset dit seul, à la fin d'Achré
  return typo(rab[livre][c-1][v-1].replace(/<[^>]+>/g,' ').replace(/ ?\[dit le Seigneur\]/g,', dit le Seigneur,').replace(/‘([^‘]+)’(?=[\s,.;:!?]|$)/g,'"$1"').replace(/\[|\]/g,'').replace(/\s+/g,' ').trim()
    .replace(/(^|[.!?"] ?)A (?=[a-zà-ÿé])/g,'$1À ').replace(/(^|[.!?"] ?)O (?=[A-ZÉa-zé])/g,'$1Ô ').replace(/\bE(?=(cout|lev|pargn|tend|veill|gypt|crie|clair)[a-zé])/g,'É'));}
export const typo=(t)=>t.replace(/‘/g,'’').replace(/[\s\u00a0\u202f]+/g,' ').replace(/(^|[ (])"/g,'$1« ').replace(/"/g,' »').replace(/'/g,'’').replace(/ ?([;!?])/g,'\u202f$1').replace(/ ?:/g,'\u00a0:').replace(/« ?/g,'«\u00a0').replace(/ ?»/g,'\u00a0»').replace(/\s+([,.])/g,'$1').trim();

const NOM='יְהֹוָה';
/** Corrections de fautes de frappe de la source (mot fautif -> mot juste). Toutes sont listées dans le rapport. */
export const CORRECTIONS=new Map();
export const corriger=(liste)=>liste.forEach(([a,b])=>CORRECTIONS.set(a.normalize('NFC'),b));
export const corrigees=new Map();

export function propre(t){
  t=t.replace(/<big>.*?<\/big>/g,' ').replace(/<b>/g,'\u0001').replace(/<\/b>/g,'\u0002').replace(/<[^>]+>/g,' ');
  t=t.replace(/\u0001\s*/g,'\u0001').replace(/[\[\]()|]/g,' ').replace(/[\u200f\u200e\u05AF]/g,'').replace(/־/g,'־').replace(/\s+/g,' ').trim();
  return t.normalize('NFC');
}
export const consonnes=(m)=>m.normalize('NFD').replace(/[^\u05D0-\u05EA"״'׳]/g,'').replace(/["״'׳]/g,'');
const estNom=(m)=>/^[^\u05D0-\u05EA]*י[^\u05D0-\u05EA]*(ו?)[^\u05D0-\u05EA]*ה[^\u05D0-\u05EA]*(ו?)[^\u05D0-\u05EA]*ו[^\u05D0-\u05EA]*(ו?)[^\u05D0-\u05EA]*ה[^\u05D0-\u05EA]*(ו?)[^\u05D0-\u05EA]*$/.test(m)&&/^(יהוה|יוהוווהו)$/.test(consonnes(m));

/** Découpe un paragraphe en mots, en gardant la trace des mots en gras */
export function mots(t){
  const r=[];let gras=false;
  for(let m of propre(t).split(' ')){
    if(!m)continue;
    const g=gras||m.includes('\u0001');
    if(m.includes('\u0001'))gras=true;
    if(m.includes('\u0002'))gras=false;
    let x=m.replace(/[\u0001\u0002]/g,'');
    if(!x)continue;
    const brut=x;const p=/[.,:;]+$/.exec(x)?.[0]??'';let corps=p?x.slice(0,-p.length):x;
    if(estNom(corps))corps=NOM;
    if(CORRECTIONS.has(corps)){corrigees.set(corps,CORRECTIONS.get(corps));corps=CORRECTIONS.get(corps);}
    else if(corps.includes('־'))corps=corps.split('־').map((u)=>{if(!CORRECTIONS.has(u))return u;corrigees.set(u,CORRECTIONS.get(u));return CORRECTIONS.get(u);}).join('־');
    if(!corps&&r.length){r[r.length-1].p+=p;continue;}
    r.push({m:corps,p,g,c:consonnes(corps.split('־').join(' ')).trim(),cs:corps.split('־').map(consonnes)});
  }
  return r;
}
export const ecartes=[]; // passages volontairement laissés de côté (rubriques), affichés pour contrôle
/** T(texte, [[premiers mots, traduction | null, options]…]) : découpe selon les premiers mots indiqués, en vérifiant l'ordre */
export function T(source,paires,commun={}){
  const w=mots(source);const plat=[];w.forEach((x,i)=>x.cs.forEach((c,k)=>{if(c)plat.push({c,i,k});}));
  let pos=0;const debuts=[];
  for(const [debut0] of paires){
    let sauts=debut0.startsWith('+')?1:0;const debut=debut0.replace(/^\+/,''); // « + » : prendre l'occurrence suivante
    const cherche=debut.split(/[ ־]/);let trouve=-1;
    for(let i=pos;i<=plat.length-cherche.length;i++){if(cherche.every((c,k)=>plat[i+k].c===c)&&!(sauts-->0)){trouve=i;break;}}
    if(trouve<0)throw new Error(`Introuvable : « ${debut} » après « ${plat.slice(pos,pos+8).map(x=>x.c).join(' ')} »`);
    if(plat[trouve].k!==0)throw new Error(`« ${debut} » commence au milieu d'un groupe`);
    debuts.push(trouve);pos=trouve+1;
  }
  if(debuts[0]!==0&&!commun.sauterDebut)throw new Error(`Début oublié : ${plat.slice(0,debuts[0]).map(x=>x.c).join(' ')}`);
  const blocs=[];
  paires.forEach(([,fr,o={}],k)=>{
    const de=plat[debuts[k]].i;const a=k+1<debuts.length?plat[debuts[k+1]].i:w.length;
    if(fr===null){ecartes.push(w.slice(de,a).map(x=>x.m+x.p).join(' '));return;}
    const seg=o.he?mots(o.he):w.slice(de,a).map((x)=>{const f=o.corr?.find(([f])=>f.normalize('NFC')===x.m);if(f)corrigees.set(f[0],f[1]);return f?{...x,m:f[1].normalize('NFC')}:x;});
    blocs.push({...pick(commun),...pick(o),mots:seg,fr:typo(fr)});
  });
  return blocs;
}
const pick=({sauterDebut,he,corr,...r})=>r;
/** Retire les petites consignes hébraïques glissées dans le texte (balises <small> sans autre balise à l'intérieur) */
export const sansConsignes=(t)=>t.replace(/<small>[^<]*<\/small>/g,' ');
/** Ne garde que les mots vocalisés : dans le siddour sépharade, les consignes sont écrites sans voyelles */
export const vocalise=(t)=>t.replace(/<big>.*?<\/big>/g,' ').replace(/<[^>]+>/g,' ').split(/\s+/).filter((m)=>/[\u05B0-\u05BC\u05C7]/.test(m)||/^[:.,;]+$/.test(m)).join(' ');
/** Versets séparés par « : » (ou par un point avec {point:true}) associés un à un à la Bible du Rabbinat */
export function V(source,refs,{point,...commun}={}){
  const w=mots(source);const vs=[];let cour=[];
  for(const x of w){cour.push(x);if(x.p.includes(':')||(point&&x.p.includes('.'))){vs.push(cour);cour=[];}}
  if(cour.length)vs.push(cour);
  if(vs.length!==refs.length)throw new Error(`${vs.length} versets, ${refs.length} traductions : ${w.slice(0,4).map(x=>x.c).join(' ')} / ${vs.map(v=>v[0].c).join(',')}`);
  return vs.map((m,i)=>({...commun,mots:m,fr:typeof refs[i]==='string'?typo(refs[i]):R(...refs[i])}));
}
export const suite=(livre,c,a,b)=>Array.from({length:b-a+1},(_,i)=>[livre,c,a+i]);
export const dire=(texte,o={})=>({consigne:typo(texte),...o});
export const titre=(texte,o={})=>({titre:typo(texte),...o});
/** Posture à prendre à partir d'ici : 'debout', 'assis', 'asseoir' (on peut s'asseoir), 'libre' (debout ou assis). En tête d'une section, on met « pose » sur la section. */
export const pose=(p,o={})=>({pose:p,...o});
