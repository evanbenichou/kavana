// Phonétique à la française, à partir des voyelles hébraïques. Découpage en syllabes : havarotjs (licence MIT).
import {Text} from 'havarotjs';
const C={'א':'','ב':'v','ג':'g','ד':'d','ה':'h','ו':'v','ז':'z','ח':'’h','ט':'t','י':'y','כ':'kh','ך':'kh','ל':'l','מ':'m','ם':'m','נ':'n','ן':'n','ס':'s','ע':'','פ':'f','ף':'f','צ':'ts','ץ':'ts','ק':'k','ר':'r','ש':'ch','ת':'t'};
const VOY={'\u05B1':'é','\u05B2':'a','\u05B3':'o','\u05B4':'i','\u05B5':'é','\u05B6':'é','\u05B7':'a','\u05B8':'a','\u05B9':'o','\u05BA':'o','\u05BB':'ou','\u05C7':'o'};
const DAG='\u05BC',SIN='\u05C2',SHEVA='\u05B0';
export const EXCEPTIONS=new Map();
export const exceptions=(l)=>l.forEach(([a,b])=>EXCEPTIONS.set(a.normalize('NFC').replace(/[\u05BD\u0592]/g,''),b));
const opts={qametsQatan:true,sqnmlvy:true,longVowels:true,wawShureq:true,shevaAfterMeteg:true,shevaWithMeteg:true,strict:false,article:true};
export const inconnus=new Set();
export const nue=(m)=>m.normalize('NFC').replace(/[\u05BD\u0592]/g,'');
/** accents : le siddour ashkénaze note la syllabe accentuée par un trait sous la lettre ; on l'enlève, car il fausserait la lecture des chva */
export function motPhonetique(brut,accents=false){
  if(accents)brut=brut.normalize('NFD').replace(/[\u05BD\u0592]/g,'').normalize('NFC');
  const cle=nue(brut);
  if(EXCEPTIONS.has(cle))return EXCEPTIONS.get(cle);
  const nom=/^(.*?)(?:יְהֹוָה|יְהוָה|יהוָה|יהֹוָה|יֲהֹוָה|יהוָֹה|יְהוָֹה)$/.exec(cle);
  if(nom){const pre=nom[1].normalize('NFD').replace(/[^\u05D0-\u05EA]/g,'');return ({'':'',ל:'l',ב:'b',ו:'v',מ:'mé',כ:'k',ש:'ché',ד:'d',ול:'oul',וב:'ouv',וש:'véché',הל:'hal'}[pre]??'‹?›')+'Adonaï';}
  const nues=cle.normalize('NFD').replace(/[^\u05D0-\u05EA]/g,'');
  if(/^[והבלכמשד]*כל$/.test(nues)&&/\u05B8/.test(cle)){ // « kol » et ses composés : qamats lu « o »
    const deb={'':'',ו:'vé',ב:/ב\u05BC/.test(cle.normalize('NFD').replace(/[\u05B0-\u05BB]/g,''))?'bé':'vé',ל:'lé',כ:'ké',מ:'mi',ד:'dé',שב:'chébé',ול:'oulé',ומ:'oumi',וב:'ouvé',של:'chélé',בש:'béché'}[nues.slice(0,-2)];
    const dur=/כ[^\u05D0-\u05EA]*\u05BC[^\u05D0-\u05EA]*ל$/.test(cle.normalize('NFD'));
    if(deb!==undefined)return deb+(dur?'kol':'khol');
  }
  const jer=/^(ול|[ובלמכש]?)ירושלי?ם$/.exec(cle.normalize('NFD').replace(/[^\u05D0-\u05EA]/g,''));
  if(jer)return {'':'Yérouchalaïm',ו:'viRouchalaïm',ב:'biRouchalaïm',ל:'liRouchalaïm',ול:'véliRouchalaïm',מ:'miRouchalaïm',כ:'kiRouchalaïm',ש:'chéYérouchalaïm'}[jer[1]];
  if(!/[\u05B0-\u05BB\u05C7]/.test(cle)){
    const seul=/^([\u05D0-\u05EA])([\u05BC\u05C1\u05C2]*)ו\u05BC((?:[\u05D0-\u05EA][\u05BC\u05C1\u05C2]*)?)$/.exec(cle.normalize('NFD')); // un « ou » entre deux consonnes : סוּף, שׁוּב
    if(seul){const c=(l,x)=>!l?'':l==='ש'&&x.includes(SIN)?'s':x.includes(DAG)&&/[בכפ]/.test(l)?{ב:'b',כ:'k',פ:'p'}[l]:C[l];return c(seul[1],seul[2])+'ou'+(/^[אה]/.test(seul[3])?'':c(seul[3][0],seul[3].slice(1)));}
    inconnus.add(cle);return '‹'+cle+'›';
  }
  let t;try{t=new Text(brut.replace(/\u0592/g,''),opts);}catch(e){inconnus.add(cle);return '‹'+cle+'›';}
  const el=[]; // suite de { k: consonne, v: voyelle, ferme }
  for(const w of t.words)for(const s of w.syllables){
    s.clusters.forEach((cl,i)=>{
      const x=cl.text.normalize('NFD');const l=x.replace(/[^\u05D0-\u05EA]/g,'');if(!l)return;
      if(cl.isShureq){el.push({k:'',v:'ou',l});return;}
      if(cl.isMater){el.push({mater:true,l});return;}
      let k=C[l[0]];if(l[0]==='ש'&&x.includes(SIN))k='s';
      if(x.includes(DAG)){if(l[0]==='ב')k='b';if(l[0]==='כ'||l[0]==='ך')k='k';if(l[0]==='פ'||l[0]==='ף')k='p';}
      const v=[...x].filter(c=>VOY[c]).map(c=>VOY[c]).join('');
      const seul=x.includes(SHEVA)&&!v;
      el.push({k,v:v||(seul&&i===0?'é':''),l:l[0],d:x.includes(DAG),sheva:seul,patah:x.includes('\u05B7')});
    });
  }
  let o='';
  const reel=el.filter(e=>!e.mater);
  // formes « pausales » : אֲנָחְנוּ, אָכָלְתִּי… le chva y est muet
  if(/\u05B8[\u05D0-\u05EA]\u05B0(ת\u05B4י|ת\u05B8|נו|ת\u05B6ם)$/.test(cle.normalize('NFD').replace(/[\u05BC\u05C1\u05C2]/g,''))){
    const i=reel.findLastIndex((e)=>e.sheva);if(i>0)reel[i].v='';
  }
  // chva entre deux lettres identiques (הַלְלוּ) et préfixe הַמְ… : toujours sonores
  reel.forEach((e,i)=>{if(i>0&&e.sheva&&!e.v&&reel[i+1]&&(e.l===reel[i+1].l&&!reel[i+1].d||(e.l==='מ'&&(i===1||(i===2&&reel[0].l==='ו'))&&reel[i-1].l==='ה'&&reel[i-1].v==='a'&&reel.length>i+2)))e.v='é';});
  reel.forEach((e,i)=>{
    const fin=i===reel.length-1;const avant=o;
    if(e.l==='ה'&&fin&&!e.v)return;                                  // ה final muet
    if(fin&&i>0&&e.patah&&/[חעה]/.test(e.l)&&!/a$/.test(avant)&&/[éiou]$/.test(avant)){o+='a'+(e.l==='ח'?e.k:'');return;} // patah furtif
    const s1=reel[i+1];
    if(e.l==='י'&&!e.v&&s1&&!s1.k&&/^o/.test(s1.v)&&s1.l==='ו'){o+='y';return;} // יוּ, יוֹ
    if(e.l==='י'&&!e.v){                                             // yod qui ferme la syllabe
      if(/[éi]$/.test(avant))return;
      if(reel[i+1]?.l==='ו'&&!reel[i+1].v&&/a$/.test(avant))return;  // ָיו -> av
      o+='ï';return;
    }
    let k=e.k;
    if(k==='g'&&/^[éi]/.test(e.v))k='gu';
    if(e.l==='י'&&/i$/.test(avant)&&e.v==='i')k='y';
    let v=e.v;if(!k&&v[0]==='i'&&/[aéiou]$/.test(avant))v='ï'+v.slice(1);
    o+=k+v;
  });
  o=o.replace(/layél(a|é)$/,'laïl$1').replace(/oo/g,'o-o'); // la nuit : « laïla » ; deux « o » séparés ne se lisent pas « ou »
  o=o.replace(/([aéiouï])s(?=[aéiouï])/g,'$1ss'); // un seul s entre deux voyelles se lirait « z »
  return o;
}
const PROPRES=/^(אברהם|יצחק|יעקב|ישראל|משה|אהרן|דוד|ציון|ירושלים|ירושלם|מרדכי|אסתר|המן|יהודה|שמעון|גמליאל|קרח|שושן|מתתיה|מתתיהו|אליהו|אלעזר|מיכאל|גבריאל|אוריאל|רפאל|חנינא|בבל|מצרים|פרעה|לבנון|יוחנן|סיני|יון|אדר|אלהי.*|אלהים|אלוהי|אלהיו|גד)$/;
const maj=(f)=>f.startsWith('’h')?'’H'+f.slice(2):f.charAt(0).toUpperCase()+f.slice(1);
/** Majuscule aux noms propres, même précédés de « et », « à », « le »… */
function majuscules(u,f){
  const c=u.normalize('NFD').replace(/[^\u05D0-\u05EA]/g,'');
  if(nue(u)==='אֵל')return 'El';
  if(nue(u)==='הָאֵל')return 'haEl';
  if(c.endsWith('אדני')&&/adonaï$/.test(f))return f.replace(/adonaï$/,'Adonaï');
  if(/^[והבלכמש]*אל(ה|וה)/.test(c)&&/éloh|éloha|éloa/.test(f))return f.replace(/élo/,'Élo');
  if(PROPRES.test(c))return maj(f);
  if(/^[והבלכמש]/.test(c)&&PROPRES.test(c.slice(1))&&c.length>3){
    const base=f.replace(/^(vé|va|vi|vou|bé|ba|bi|lé|la|li|ké|ka|ki|mé|mi|ché|ha|oumi|ou)(?=.)/,(x)=>x+'|');
    const [a,b]=base.includes('|')?base.split('|'):[f[0],f.slice(1)];
    return a+maj(b);
  }
  return f;
}
export function phrase(liste,accents=false){
  let debut=true,avant='';
  const r=liste.map(({m,p},i)=>{
    const c=m.normalize('NFD').replace(/[^\u05D0-\u05EA]/g,'');
    let x=m.split('־').map((u)=>majuscules(u,motPhonetique(u,accents))).join(' ');
    if(/^אלהים$/.test(c)&&/^אחרים$/.test(liste[i+1]?.m.normalize('NFD').replace(/[^\u05D0-\u05EA]/g,'')??''))x=x.replace('É','é');
    if(c==='נתן'&&avant==='רבי')x='Natan'; // Rabbi Natan, et non « il a donné »
    avant=c;
    if(debut)x=maj(x);
    const fin=i===liste.length-1;
    const s=/\./.test(p)||(/:/.test(p)&&fin)?'.':/:/.test(p)?'\u00a0:':/[,;]/.test(p)?',':'';
    debut=s==='.';
    return x+s;
  });
  return r.join(' ');
}
