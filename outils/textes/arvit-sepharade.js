// Arvit des jours de semaine, rite sépharade
import './corrections.js';
import {SEF,T,V,suite,dire,titre,sansConsignes} from './outils.js';
import {INTRO_KADDICH} from './commun.js';
import {TROIS_VERSETS,RAHOUM,chema,MI_KHAMOKHA,kedouchaFinale,compteDeLOmer,BENEDICTION_OMER,OMER_SUITE,PSAUME_67,anaBekoah,INTRO_OMER,AIDE_OMER,amidaArvit} from './partages.js';
import MINHA,{kaddich} from './minha-sepharade.js';
const N=SEF['Weekday Arvit'].Barchu,C=SEF['Weekday Arvit']['The Shema'],M=SEF['Weekday Arvit'].Amidah,O=SEF['Counting of the Omer'];
const deMinha=(id)=>MINHA.sections.find((s)=>s.id===id);
const motsae={si:'motsae',ajout:'motsae'};
export const barekhou=(officiant,tous)=>[
  ...T(sansConsignes(officiant),[['ברכו','Bénissez l’Éternel, qui est béni.',{role:'Officiant'}]]),
  ...T(sansConsignes(tous),[['ברוך','Béni soit l’Éternel, qui est béni, à tout jamais.',{role:'Tous, puis l’officiant'}]])];
const emet=(texte)=>T(sansConsignes(texte).replace(/^[\s\S]*<br\s*\/?>/,''),[['אמת','C’est vrai,'],['יהוה אלהיכם','L’Éternel, votre Dieu, est vérité.',{si:'minyan',role:'Officiant'}]]);

export default {
 priere:'arvit',rite:'sepharade',titre:'Arvit',
 source:'Siddour Edot HaMizrach, Torat Emet (domaine public), via Sefaria',
 sections:[
 {id:'barkhi-nafchi',titre:'Psaume 104',he:'ברכי נפשי',si:'rochHodech',facultatif:'Selon ta communauté',intro:'Ce soir commence Roch ’Hodech. Beaucoup de communautés disent ce psaume avant Arvit.',
  blocs:V(N[2],suite('Psalms',104,1,35))},
 {id:'ouverture',titre:'Avant Arvit',he:'לשם יחוד',facultatif:true,intro:'Quelques lignes pour se préparer. Si le temps te manque, commence à Barékhou.',blocs:[
  ...T(N[3],[
    ['לשם יחוד','Pour unir le Saint, béni soit-Il, et Sa présence, avec crainte et amour, avec amour et crainte,'],
    ['ליחדא','pour réunir les lettres de Son Nom dans une unité parfaite, au nom de tout Israël,'],
    ['הנה אנחנו','nous voici venus prier Arvit, la prière instituée par Yaakov notre père, que la paix soit sur lui,'],
    ['עם כל','avec toutes les mitsvot qu’elle contient, pour en réparer la racine dans les mondes d’en haut,'],
    ['לעשות נחת','pour donner satisfaction à Celui qui nous a formés et accomplir la volonté de notre Créateur.'],
    ['ויהי נעם','Que la douceur de l’Éternel, notre Dieu, soit sur nous. Affermis pour nous l’œuvre de nos mains, oui, affermis l’œuvre de nos mains.'],
    ['שתי פעמים',null]]),
  ...V(N[4],TROIS_VERSETS)]},
 {id:'hatsi-kaddich',titre:'’Hatsi Kaddich',he:'חצי קדיש',si:'minyan',intro:INTRO_KADDICH,blocs:kaddich(N[6])},
 {id:'barekhou',titre:'Barékhou',he:'ברכו',intro:'Deux versets, puis, avec un minyan, l’appel à la prière.',blocs:[
  ...T(N[7],[['והוא רחום',RAHOUM],['יהוה הושיעה',TROIS_VERSETS[2]]]),
  ...barekhou(N[8],N[9]).map((b)=>({...b,si:'minyan'}))]},
 {id:'chema',titre:'Le Chéma et ses bénédictions',he:'קריאת שמע',intro:'Deux bénédictions, les trois passages du Chéma, puis deux bénédictions.',blocs:[
  titre('Celui qui fait venir le soir'),
  ...T(C[1],[
    ['ברוך אתה','Béni sois-Tu, Éternel, notre Dieu, Roi du monde,'],
    ['אשר בדברו','qui, par Ta parole, amènes le soir avec sagesse, ouvres les portes du ciel avec intelligence, changes les heures et fais alterner les saisons,'],
    ['ומסדר','et ranges les étoiles à leur poste dans le ciel, selon Ta volonté.'],
    ['בורא','Tu crées le jour et la nuit. Tu fais reculer la lumière devant l’obscurité et l’obscurité devant la lumière.'],
    ['המעביר','Tu fais passer le jour et venir la nuit, et Tu sépares le jour de la nuit. « Éternel des armées » est Ton Nom.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui fais venir le soir.',{cloture:true}]]),
  titre('L’amour de D. pour Israël'),
  ...T(C[2],[
    ['אהבת עולם','D’un amour éternel, Tu as aimé la maison d’Israël, Ton peuple. Tu nous as enseigné la Torah et les mitsvot, les lois et les règles.'],
    ['על כן','C’est pourquoi, Éternel notre Dieu, en nous couchant et en nous levant, nous parlerons de Tes lois,'],
    ['ונשמח','et nous trouverons notre joie dans l’étude de Ta Torah, dans Tes mitsvot et dans Tes lois, à jamais,'],
    ['כי הם','car elles sont notre vie et la longueur de nos jours, et nous y penserons jour et nuit.'],
    ['ואהבתך','Que Ton amour ne s’éloigne jamais de nous.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui aimes Ton peuple Israël.',{cloture:true}]]),
  titre('Chéma Israël'),
  ...chema({ecoute:C[4],baroukh:C[5],aimer:C[6],ecouter:C[7],tsitsit:sansConsignes(C[8]).replace(/<br[\s\S]*$/,''),voix:'sepharade'}),
  ...emet(C[8]),
  titre('La délivrance'),
  ...T(C[9],[
    ['ואמונה','et sûr, tout cela est établi pour nous : Il est l’Éternel, notre Dieu, il n’y en a pas d’autre, et nous, Israël, nous sommes Son peuple.'],
    ['הפודנו','Il nous libère de la main des rois. Il est notre Roi, qui nous délivre de la poigne de tous les tyrans,'],
    ['האל הנפרע','le Dieu qui nous rend justice face à nos oppresseurs et fait payer leurs actes à tous les ennemis de notre vie.'],
    ['השם נפשנו','Il garde notre âme en vie et n’a pas laissé nos pieds chanceler.'],
    ['המדריכנו','Il nous a fait marcher sur les hauteurs de nos ennemis et nous a relevés au-dessus de tous ceux qui nous haïssent.'],
    ['האל העשה','Il nous a rendu justice contre Pharaon, par des signes et des prodiges, sur la terre des fils de ’Ham.'],
    ['המכה','Il a frappé dans Sa colère tous les premiers-nés d’Égypte et a fait sortir Israël, Son peuple, du milieu d’eux, pour une liberté éternelle.'],
    ['המעביר','Il a fait passer Ses enfants entre les murs de la mer des Joncs et a englouti dans les profondeurs ceux qui les poursuivaient et les haïssaient.'],
    ['ראו בנים','Ses enfants ont vu Sa puissance. Ils ont loué et remercié Son Nom, et ont accepté de bon cœur Son règne sur eux.'],
    ['משה','Moché et les enfants d’Israël Te chantèrent un chant, avec une grande joie, et tous dirent :'],
    ['מי כמכה',MI_KHAMOKHA],
    ['מלכותך','Tes enfants ont vu Ton règne, Éternel notre Dieu, sur la mer. Tous ensemble, ils T’ont remercié et reconnu pour Roi, et ils ont dit : « L’Éternel régnera à tout jamais. »'],
    ['ונאמר','Et il est dit : « Car l’Éternel a libéré Yaakov et l’a délivré d’une main plus forte que la sienne. »'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui as délivré Israël.',{cloture:true}]]),
  titre('La protection de la nuit'),
  ...T(C[10],[
    ['השכיבנו','Fais, notre Père, que nous nous couchions en paix, et que nous nous relevions, notre Roi, pour une vie bonne et pour la paix.'],
    ['ופרש','Étends sur nous l’abri de Ta paix. Guide-nous, notre Roi, par un bon conseil venu de Toi, et sauve-nous vite, pour l’honneur de Ton Nom.'],
    ['והגן','Protège-nous et écarte de nous les coups de l’ennemi, la peste, l’épée, la maladie, la détresse, le malheur, la faim, le chagrin, la destruction et l’épidémie.'],
    ['שבר','Brise et éloigne l’accusateur, devant nous et derrière nous, et cache-nous à l’ombre de Tes ailes.'],
    ['ושמר','Garde nos départs et nos retours, pour une vie bonne et pour la paix, dès maintenant et à jamais,'],
    ['כי אל','car Tu es le Dieu qui nous garde et nous sauve de tout mal et des peurs de la nuit.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui gardes Ton peuple Israël à jamais. Amen.',{cloture:true}]]),
 ]},
 {...deMinha('hatsi-kaddich'),id:'hatsi-kaddich-2'},
 {...deMinha('amida'),blocs:amidaArvit(deMinha('amida').blocs,{anenou:true,
   separation:T(M[9].replace(/ו[^\u05D0-\u05EA]*\.\.\.[\s\S]*$/,''),[
    ['אתה חוננתנו','Tu nous as accordé, Éternel notre Dieu, la connaissance et l’intelligence.'],
    ['אתה אמרת','Tu as dit de séparer le saint de l’ordinaire, la lumière de l’obscurité, Israël des autres peuples, et le septième jour des six jours de travail.'],
    ['כשם','De même que Tu nous as séparés, Éternel notre Dieu, des peuples des autres pays et des familles de la terre,'],
    ['כך','libère-nous et sauve-nous de tout accusateur, de tout malheur et de tous les décrets durs et mauvais qui menacent le monde,']],motsae),
   accorde:T(M[10],[['חננו','et accorde-nous, de Toi, la sagesse, l’intelligence et la connaissance.',{he:'וְחָנֵּנוּ מֵאִתְּךָ חָכְמָה בִּינָה וָדָעַת.'}],['ברוך אתה',null]])[0]})},
 {id:'yehi-chem',titre:'Yéhi Chem',he:'יהי שם',intro:'Quatre versets, après l’Amida.',blocs:deMinha('yehi-chem').blocs},
 {...deMinha('hatsi-kaddich'),id:'hatsi-kaddich-3',si:'minyan+kadoch'},
 {id:'vihi-noam',titre:'Vihi noam',he:'ויהי נעם',si:'noam',intro:'À la sortie de Chabbat, on demande la protection de D. pour la semaine qui commence.',blocs:[
  dire('Cette semaine, il y a une fête : certaines communautés ne disent pas ce passage.',{si:'noamSelon'}),
  dire('Debout, jusqu’à la fin du psaume 91.'),
  ...V(M[57],suite('Psalms',90,13,17)),
  titre('Psaume 91'),
  ...V(sansConsignes(M[58]),suite('Psalms',91,1,16))]},
 {id:'veata-kadoch',titre:'Véata kadoch',he:'ואתה קדוש',si:'kadoch',intro:'Des versets sur la sainteté de D., avec leur traduction en araméen.',blocs:[
  ...kedouchaFinale(M[59]),
  ...T(sansConsignes(M[60]),[
    ['ברוך אלהינו','Béni soit notre Dieu, qui nous a créés pour Sa gloire, nous a séparés de ceux qui s’égarent, nous a donné une Torah de vérité et a planté en nous la vie éternelle.'],
    ['הוא יפתח','Qu’Il ouvre notre cœur à Sa Torah, qu’Il y mette l’amour et la crainte de Lui, pour accomplir Sa volonté et Le servir d’un cœur entier.'],
    ['לא ניגע','Ainsi, nous ne peinerons pas pour rien et nous n’enfanterons pas pour le malheur.'],
    ['יהי רצון','Que ce soit Ta volonté, Éternel notre Dieu et Dieu de nos pères, que nous gardions Tes lois et Tes mitsvot dans ce monde,'],
    ['ונזכה','et que nous méritions de vivre et de recevoir le bien et la bénédiction, pour la vie du monde à venir,'],
    ['למען יזמרך','afin que mon âme Te chante et ne se taise pas. Éternel, mon Dieu, je Te remercierai toujours.'],
    ['יהוה חפץ','L’Éternel a voulu, pour Sa justice, rendre la Torah grande et belle.'],
    ['ויבטחו','Ceux qui connaissent Ton Nom ont confiance en Toi, car Tu n’abandonnes pas ceux qui Te cherchent, Éternel.'],
    ['יהוה אדנינו','Éternel, notre Maître, que Ton Nom est puissant sur toute la terre !'],
    ['חזקו','Soyez forts, que votre cœur soit courageux, vous tous qui espérez en l’Éternel.']])]},
 deMinha('kaddich-titkabal'),
 {id:'omer',titre:'Le compte de l’Omer',he:'ספירת העומר',si:'omer',intro:INTRO_OMER,blocs:[
  dire(AIDE_OMER),
  ...T(O[3],[['ברוך אתה',BENEDICTION_OMER]]),
  ...compteDeLOmer(Array.from({length:49},(_,i)=>O[5+3*i].replace(/&[lg]t;/g,''))),
  ...T(O[151],[['הרחמן',OMER_SUITE]]),
  titre('Psaume 67'),...PSAUME_67(O[152]),
  titre('Ana békoa’h'),...anaBekoah([...O.slice(153,160),O[160].replace(/<small>ואומר[^<]*<\/small>/,'')])]},
 {id:'psaume',titre:'Le psaume de conclusion',he:'מזמור',intro:'Psaume 121.',blocs:V(M[66],suite('Psalms',121,1,8))},
 {...deMinha('kaddich-chelama'),blocs:[...deMinha('kaddich-chelama').blocs,titre('Barékhou'),...barekhou(M[70],M[71])]},
 deMinha('alenou'),
 ]};
