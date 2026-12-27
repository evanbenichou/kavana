// Passages communs à plusieurs offices : Chéma, kédoucha de la fin de l'office, compte de l'Omer, et l'Amida de Minha adaptée aux autres offices
import {T,V,suite,dire,vocalise} from './outils.js';

const AVEC_NOUS='L’Éternel des armées est avec nous, le Dieu de Yaakov est notre forteresse. Sélah.';
const HEUREUX='Éternel des armées, heureux l’homme qui a confiance en Toi.';
const SAUVE_NOUS='Éternel, sauve-nous ! Que le Roi nous réponde le jour où nous L’appelons.';
export const RAHOUM='Lui, plein de compassion, Il pardonne la faute et ne détruit pas ; bien souvent Il retient Sa colère et ne réveille pas toute Sa fureur.';
export const TROIS_VERSETS=[AVEC_NOUS,HEUREUX,SAUVE_NOUS];

/* ---------- Le Chéma ---------- */
export const ECOUTE='Écoute, Israël : l’Éternel est notre Dieu, l’Éternel est un.';
/**
 * Voix du Chéma. Le premier verset se dit à voix haute et « Baroukh chém » à voix basse (Choul'han Aroukh, Ora'h 'Haïm 61).
 * sepharade : usage répandu de lire tout le Chéma à voix haute, sauf de « Hichamérou » à « Véssamtém » (Ben Ich 'Haï, Vaéra 12) ;
 * ashkenaze : la suite se dit à voix normale, en s'entendant (62, 3).
 */
const VOIX_DU_CHEMA={sepharade:{suite:{voix:'haute'},menace:{voix:'basse'}},ashkenaze:{suite:{voix:'normale'},menace:{voix:'normale'}}};
const CHUT={voix:'basse'};
/** p : { ecoute, baroukh, aimer, ecouter, tsitsit, voix, gestes } ; tsitsit s'arrête juste avant « émet » ; sans voix : Chéma du coucher */
export const chema=(p)=>{
 const {suite:reste={},menace={}}=VOIX_DU_CHEMA[p.voix]??{};
 return [
  dire(p.voix?'Pense que tu vas accomplir la mitsva du Chéma. Couvre-toi les yeux de la main droite, lis assez fort pour t’entendre et allonge le dernier mot, « é’had ».':'Couvre-toi les yeux de la main droite et pense à chaque mot.'),
  ...T(p.ecoute.replace(/<\/?big>/g,''),[['שמע',ECOUTE]],p.voix?{voix:'haute'}:{}).map((b)=>({...b,cloture:true})),
  ...T(p.baroukh,[['ברוך','Béni soit le Nom de Son règne glorieux, à tout jamais.']],{sauterDebut:true,...CHUT}),
  ...T(p.aimer,[
    ['ואהבת','Tu aimeras l’Éternel, ton Dieu, de tout ton cœur, de toute ton âme et de toutes tes forces.'],
    ['והיו הדברים','Que ces paroles, que Je t’ordonne aujourd’hui, soient sur ton cœur.'],
    ['ושננתם','Tu les enseigneras à tes enfants et tu en parleras, assis dans ta maison et en marchant sur la route, en te couchant et en te levant.'],
    ['וקשרתם','Tu les attacheras comme un signe sur ton bras, et elles seront un fronteau entre tes yeux.',{note:p.gestes?'Ce sont les téfilines. Si tu les portes, touche celle du bras, puis celle de la tête.':'Ce sont les téfilines.'}],
    ['וכתבתם','Tu les écriras sur les montants de ta maison et sur tes portes.',{note:'C’est la mézouza.'}]],reste),
  ...T(p.ecouter,[
    ['והיה אם','Si vous écoutez vraiment Mes mitsvot, que Je vous ordonne aujourd’hui, si vous aimez l’Éternel, votre Dieu, et Le servez de tout votre cœur et de toute votre âme,'],
    ['ונתתי מטר','Je donnerai à votre terre la pluie en son temps, celle d’automne et celle de printemps, et tu récolteras ton blé, ton vin et ton huile.'],
    ['ונתתי עשב','Je donnerai de l’herbe dans ton champ pour ton bétail, et tu mangeras à ta faim.'],
    ['השמרו','Prenez garde que votre cœur ne se laisse séduire, que vous ne vous écartiez pour servir d’autres dieux et vous prosterner devant eux.',menace],
    ['וחרה','La colère de l’Éternel s’enflammerait contre vous : Il fermerait le ciel, il n’y aurait plus de pluie, la terre ne donnerait plus sa récolte, et vous disparaîtriez vite du bon pays que l’Éternel vous donne.',menace],
    ['ושמתם','Mettez ces paroles, les Miennes, sur votre cœur et sur votre âme ; attachez-les comme un signe sur votre bras, et qu’elles soient un fronteau entre vos yeux.'],
    ['ולמדתם','Enseignez-les à vos enfants pour en parler, assis dans ta maison et en marchant sur la route, en te couchant et en te levant.'],
    ['וכתבתם','Tu les écriras sur les montants de ta maison et sur tes portes,'],
    ['למען ירבו','afin que vos jours et ceux de vos enfants soient nombreux sur la terre que l’Éternel a juré à vos pères de leur donner, aussi longtemps que le ciel sera au-dessus de la terre.']],reste),
  ...T(p.tsitsit,[
    ['ויאמר','L’Éternel dit à Moché :'],
    ['דבר','Parle aux enfants d’Israël et dis-leur de se faire des tsitsit aux coins de leurs vêtements, de génération en génération, et de mettre au tsitsit de chaque coin un fil d’azur.'],
    ['והיה לכם','Ce sera pour vous un tsitsit : en le voyant, vous vous souviendrez de toutes les mitsvot de l’Éternel et vous les accomplirez,',p.gestes?{note:'Regarde tes tsitsit, passe-les sur tes yeux et embrasse-les.'}:{}],
    ['ולא','et vous ne suivrez pas votre cœur et vos yeux, qui vous égarent.'],
    ['למען תזכרו','Ainsi vous vous souviendrez, vous accomplirez toutes Mes mitsvot et vous serez saints pour votre Dieu.',{note:'Prononce bien le « z » de « tizkérou ».'}],
    ['אני יהוה','Je suis l’Éternel, votre Dieu, qui vous ai fait sortir du pays d’Égypte pour être votre Dieu. Je suis l’Éternel, votre Dieu.']],reste),
 ];
};
/** Après « émet » : l'officiant redit trois mots, et le Chéma en compte 248. Sans minyan, on les redit soi-même (usage sépharade). */
export const VERITE='L’Éternel, votre Dieu, est vérité.';
export const REDIS='Redis toi-même ces trois mots : avec eux, le Chéma compte 248 mots.';
export const emet=(texte)=>T(texte,[['אמת','C’est vrai,'],['יהוה אלהיכם',VERITE,{si:'minyan',role:'Officiant'}]])
  .flatMap((b)=>{if(!b.role)return [b];const {role,...x}=b;return [b,{...x,si:'!minyan',note:REDIS}];});
export const MI_KHAMOKHA='« Qui est comme Toi parmi les puissants, Éternel ? Qui est comme Toi, magnifique en sainteté, redoutable et digne de louanges, auteur de merveilles ? »';

/* ---------- « Véata kadoch » : la kédoucha de la fin de l'office ---------- */
export const kedouchaFinale=(texte,avant=[])=>T(vocalise(texte),[...avant,
  ['ואתה קדוש','Toi, Tu es saint, Tu trônes au milieu des louanges d’Israël.'],
  ['וקרא','« Ils s’appelaient l’un l’autre et disaient :'],
  ['קדוש קדוש','Saint, saint, saint est l’Éternel des armées ! Toute la terre est pleine de Sa gloire. »'],
  ['ומקבלין','Ils se répondent l’un à l’autre et disent : « Saint dans les hauteurs du ciel, demeure de Sa présence ; saint sur la terre, œuvre de Sa puissance ; saint à tout jamais est l’Éternel des armées. Toute la terre est pleine de l’éclat de Sa gloire. »',{note:'La phrase d’avant, en araméen.',...CHUT}],
  ['ותשאני','« Un souffle me souleva, et j’entendis derrière moi le bruit d’un grand fracas : Bénie soit la gloire de l’Éternel depuis Sa demeure. »'],
  ['ונטלתני','Un souffle m’emporta, et j’entendis derrière moi le bruit d’un grand mouvement : on louait et on disait : « Bénie soit la gloire de l’Éternel, depuis le lieu où réside Sa présence. »',CHUT],
  ['יהוה ימלך','« L’Éternel régnera à tout jamais. »'],
  ['יהוה מלכותה','Le règne de l’Éternel est établi à tout jamais.',CHUT],
  ['יהוה אלהי אברהם','Éternel, Dieu d’Avraham, de Yits’hak et d’Israël, nos pères, garde toujours ces pensées dans le cœur de Ton peuple et tourne leur cœur vers Toi.'],
  ['והוא רחום',RAHOUM],
  ['כי אתה אדני','Car Toi, Seigneur, Tu es bon, Tu pardonnes, et Ta bonté est grande pour tous ceux qui T’appellent.'],
  ['צדקתך','Ta justice est justice pour toujours, et Ta Torah est vérité.'],
  ['תתן אמת','Tu accorderas à Yaakov la fidélité et à Avraham la bonté, comme Tu l’as juré à nos pères aux jours d’autrefois.'],
  ['ברוך אדני','Béni soit le Seigneur, jour après jour ; Il porte notre fardeau, Lui, le Dieu de notre salut. Sélah.'],
  ['יהוה צבאות עמנו',AVEC_NOUS],['יהוה צבאות אשרי',HEUREUX],['יהוה הושיעה',SAUVE_NOUS]]);

/* ---------- Le compte de l'Omer ---------- */
const NOMBRES=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
const enLettres=(n)=>{if(n<20)return NOMBRES[n];const d=['','','vingt','trente','quarante'][Math.floor(n/10)],u=n%10;return u===0?d:u===1?`${d} et un`:`${d}-${NOMBRES[u]}`;};
const pluriel=(n,mot,feminin)=>`${n===1&&feminin?'une':enLettres(n)} ${mot}${n>1?'s':''}`;
export function omerEnFrancais(k){
  const s=Math.floor(k/7),j=k%7;
  return `Aujourd’hui, ${pluriel(k,'jour')} de l’Omer${s?`, c’est-à-dire ${pluriel(s,'semaine',true)}${j?` et ${pluriel(j,'jour')}`:''}`:''}.`;
}
/** lignes : 49 textes ; chacun n'apparaît que le soir qui lui correspond */
export const compteDeLOmer=(lignes)=>lignes.flatMap((t,i)=>T(t,[['היום',omerEnFrancais(i+1)]],{si:`omer${i+1}`,cloture:true}));
export const BENEDICTION_OMER='Béni sois-Tu, Éternel, notre Dieu, Roi du monde, qui nous as sanctifiés par Tes mitsvot et nous as ordonné de compter l’Omer.';
export const OMER_SUITE='Que le Compatissant ramène le service du Temple à sa place, bientôt, de nos jours. Amen.';
export const PSAUME_67=(t)=>V(t,suite('Psalms',67,1,8));
export const anaBekoah=(lignes)=>[
  'De grâce, par la force de Ta droite puissante, délie ceux qui sont liés.',
  'Reçois le chant de Ton peuple ; élève-nous, purifie-nous, Toi le redoutable.',
  'De grâce, Tout-Puissant, garde comme la prunelle de l’œil ceux qui cherchent Ton unité.',
  'Bénis-les, purifie-les, accorde-leur toujours Ta compassion et Ta justice.',
  'Dieu puissant et saint, dans Ta grande bonté, guide Ton assemblée.',
  'Toi l’Unique, le Très-Haut, tourne-Toi vers Ton peuple, qui se souvient de Ta sainteté.',
  'Reçois notre appel et entends notre cri, Toi qui connais ce qui est caché.',
].flatMap((fr,i)=>T(lignes[i],[[PREMIERS[i],fr]])).concat(T(lignes[7],[['ברוך','Béni soit le Nom de Son règne glorieux, à tout jamais.']],{sauterDebut:true,...CHUT}));
const PREMIERS=['אנא','קבל','נא','ברכם','חסין','יחיד','שועתנו'];
export const INTRO_OMER='On compte les 49 jours entre Pessa’h et Chavouot, chaque soir après la tombée de la nuit.';
export const AIDE_OMER='Dis la bénédiction, puis compte le jour. Si tu as oublié un jour entier, continue à compter sans la bénédiction.';

/* ---------- L'Amida, la même aux trois offices à quelques passages près ---------- */
const contient=(b,mot)=>(b.si??'').split('+').includes(mot);
const si=(b,table)=>{ // remplace des conditions ; '' supprime la condition
  const s=(b.si??'').split('+').map((x)=>table[x]??x).filter(Boolean).join('+');
  const {si:_,...r}=b;return s?{...r,si:s}:r;
};
/** « Ki chém » (usage ashkénaze) ne se dit que devant l'Amida de Minha : le matin et le soir, rien ne sépare la délivrance de l'Amida (Michna Beroura 111, 10) */
const propreAMinha=(b)=>b.mots?.[0].c==='כי'&&b.mots[1].c==='שם';
/** separation : « Ata ’honantanou » ; accorde : « et accorde-nous » ; anenou : Anénou la nuit du 9 Av (usage sépharade) */
export function amidaArvit(blocs,{separation,accorde,anenou=false}){
  const r=[];
  for(const b0 of blocs){
    if(propreAMinha(b0)||contient(b0,'minyan')||b0.paix)continue; // pas de répétition à Arvit, et toujours « Chalom rav » chez les ashkénazes
    if(b0.ajout==='jeune'&&!anenou)continue;
    const b=si(b0,{jeune:'neufAv',neufAv:'nahem','!neufAv':'!nahem','!jeune':''});
    if(b.mots?.[0].c==='חננו')r.push(...separation,{...b,si:'!motsae'},{...accorde,si:'motsae',ajout:'motsae'});
    else r.push(b);
  }
  return r;
}
/** cohanim : bénédiction des Cohanim ; anenou : l'individu dit Anénou le matin (usage sépharade) ; simChalom : usage ashkénaze */
export function amidaChaharit(blocs,{cohanim,anenou=false,simChalom=false}){
  const r=[];
  for(const b0 of blocs){
    if(propreAMinha(b0))continue;
    if(b0.benediction===19)r.push(...cohanim);
    if(simChalom&&contient(b0,'!jeune'))continue;
    if(b0.paix){const {ajout,paix,...x}=b0;r.push(si(x,{jeune:''}));continue;}
    if(b0.ajout==='jeune'&&!anenou)continue;
    r.push(si(b0,{neufAv:'nahem','!neufAv':'!nahem'}));
  }
  return r;
}
