// Cha’harit des jours de semaine, rite sépharade
import './corrections.js';
import {SEF,T,V,R,suite,dire,titre,pose,vocalise} from './outils.js';
import {INTRO_ACHRE,INTRO_KADDICH} from './commun.js';
import {TROIS_VERSETS,RAHOUM,chema,MI_KHAMOKHA,amidaChaharit,emet} from './partages.js';
import {BENI,F,courte,INTRO_PSAUMES,YEHI_KHEVOD,DAVID,MER_FIN,PSAUMES_DU_JOUR,levites,psaumesDuHallel,INTRO_HALLEL} from './matin.js';
import MINHA,{kaddich} from './minha-sepharade.js';
import ARVIT,{barekhou} from './arvit-sepharade.js';
const X=SEF['Weekday Shacharit'],B=SEF['Preparatory Prayers']['Morning Blessings'],BT=SEF['Preparatory Prayers']['Torah Blessings'];
const G=X['Morning Prayer'],H=X.Hodu,P=X['Pesukei D\'Zimra'],C=X['The Shema'],M=X.Amida,D=X.Vidui,TO=X['Torah Reading'],Z=X['Uva LeSion'],Y=X['Beit Yaakov'],J=X['Song of the Day'],K=X.Kaveh,HA=SEF['Rosh Hodesh'].Hallel;
const deMinha=(id)=>MINHA.sections.find((s)=>s.id===id);
const deArvit=(id)=>ARVIT.sections.find((s)=>s.id===id);
const apres=(blocs,t)=>blocs.slice(blocs.findIndex((b)=>b.titre?.startsWith(t)));
const c=vocalise; // enlève les consignes hébraïques
// Consignes du siddour source : debout jusqu'à « Ata hou Adonaï haÉlohim », et trois pièces pour la tsédaka à « bakol »
const david=(blocs)=>blocs.flatMap((b)=>{const mot=b.mots[0].c;
  if(mot==='ומצאת')return [pose('asseoir'),b];
  return [mot==='והעשר'?{...b,note:'À « bakol », si tu peux, mets trois pièces à la tsédaka : deux ensemble, puis la troisième.'}:b];});
const femme=(mot)=>({note:`Une femme dit « ${mot} ».`});
// Cette phrase n’a pas de voyelles dans la source : je les ai ajoutées
const LEVITES=(i)=>`הַיּוֹם יוֹם ${['אֶחָד','שֵׁנִי','שְׁלִישִׁי','רְבִיעִי','חֲמִישִׁי','הַשִּׁשִּׁי'][i]} בְּשַׁבַּת קֹדֶשׁ, הַשִּׁיר שֶׁהָיוּ הַלְוִיִּם אוֹמְרִים עַל הַדּוּכָן:`;
const achre=()=>[
  ...V(P[5],[['Psalms',84,5],['Psalms',144,15]]),
  ...V(P[6],[...suite('Psalms',145,1,21),['Psalms',115,18]])];
const special=(si,texte,n,a,b)=>[titre(`Psaume ${n}`,{si}),...V(c(texte),suite('Psalms',n,a,b),{si})];

export default {
 priere:'chaharit',rite:'sepharade',titre:'Cha’harit',
 source:'Siddour Edot HaMizrach, Torat Emet (domaine public), via Sefaria',
 sections:[
 {id:'reveil',titre:'Les bénédictions du matin',he:'ברכות השחר',intro:'Des mots pour remercier de chaque chose retrouvée au réveil. Tu peux les dire chez toi, avant la prière.',blocs:[
  titre('Modé ani'),dire('Au réveil, avant même de te laver les mains.'),
  ...T(SEF['Preparatory Prayers']['Modeh Ani'][3].replace(/<small>.*?<\/small>/,' '),[['מודה אני','Je Te remercie, Roi vivant et éternel,',femme('moda ani')],['שהחזרת','de m’avoir rendu mon âme avec compassion. Ta fidélité est grande.']]),
  titre('Le lavage des mains'),dire('Verse de l’eau avec un récipient, trois fois sur chaque main en alternant. Dis la bénédiction avant de les essuyer.'),
  dire('Aujourd’hui, Ticha Béav : ne mouille que les doigts, sans la paume.',{si:'neufAv'}),
  ...T(B[2],[['ברוך אתה',BENI],['אשר קדשנו',F.mains,{cloture:true}]]),
  titre('Achér yatsar'),dire('On la dit aussi dans la journée, après chaque passage aux toilettes.'),
  ...T(B[4],[
    ['ברוך אתה',BENI],['אשר יצר',F.yatsar],
    ['גלוי','Il est clair et connu devant Ton trône de gloire que si l’une d’elles se bouchait ou s’ouvrait, on ne pourrait pas vivre, même une seule heure.'],
    ['ברוך אתה',F.yatsarFin,{cloture:true}]]),
  titre('Élohaï néchama'),
  ...T(B[6],[['אלהי נשמה',F.ame],['אתה בראתה',F.ame2],['ואתה עתיד',F.ame3],['כל זמן',F.ame4,femme('moda ani')],['ברוך אתה',F.ameFin,{cloture:true}]]),
  titre('Merci pour ce nouveau jour'),
  ...courte(B[7],F.coq),...courte(B[8],F.aveugles),...courte(B[9],F.prisonniers),...courte(B[10],F.courbes),...courte(B[11],F.nus),...courte(B[12],F.fatigue),...courte(B[13],F.terre),...courte(B[14],F.pas),
  ...courte(B[16],F.besoin,{si:'!neufAv'}),...courte(B[17],F.force),...courte(B[18],F.splendeur),
  ...courte(B[19].replace(/<small>[\s\S]*$/,''),F.goy,femme('goya')),...courte(B[20].replace(/<small>[\s\S]*$/,''),F.esclave,femme('chif’ha')),...courte(B[22],F.homme,{role:'Un homme'}),
  ...T(B[24],[['ברוך','Béni soit Celui qui m’a faite selon Sa volonté.',{role:'Une femme'}]]),
  ...T(B[25],[
    ['ברוך אתה',`${BENI} qui retires le sommeil de mes yeux et la somnolence de mes paupières.`],
    ['ויהי רצון','Que ce soit Ta volonté, Éternel, mon Dieu et Dieu de mes pères, de m’habituer à Ta Torah et de m’attacher à Tes mitsvot.'],
    ['ואל תביאני','Ne me conduis ni à la faute, ni au péché, ni à l’épreuve, ni à la honte.'],
    ['ותרחיקני','Éloigne-moi du mauvais penchant, attache-moi au bon penchant et plie ma volonté à Ton service.'],
    ['ותנני','Fais que, aujourd’hui et chaque jour, je trouve grâce, bonté et compassion à Tes yeux et aux yeux de tous ceux qui me voient, et accorde-moi Tes bienfaits.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui accordes Tes bienfaits à Ton peuple Israël.',{cloture:true}]]),
  ...T(B[26],[
    ['יהי רצון','Que ce soit Ta volonté, Éternel, mon Dieu et Dieu de mes pères, de me protéger, aujourd’hui et chaque jour,'],
    ['מעזי','des insolents et de l’insolence, d’un homme mauvais, du mauvais penchant, d’un mauvais ami, d’un mauvais voisin, d’un accident, du mauvais œil et de la médisance,'],
    ['מדין','d’un procès dur et d’un adversaire dur, qu’il soit ou non de l’Alliance.']]),
 ]},
 {id:'torah',pose:'libre',titre:'Les bénédictions de la Torah',he:'ברכות התורה',intro:'On les dit une fois par jour, avant toute étude. Juste après, on étudie déjà quelques lignes.',blocs:[
  ...T(BT[1],[['ברוך אתה',BENI],['אשר קדשנו','qui nous as sanctifiés par Tes mitsvot et nous as confié les paroles de la Torah.',{cloture:true}]]),
  ...T(BT[2],[
    ['והערב נא','De grâce, Éternel notre Dieu, rends douces les paroles de Ta Torah dans notre bouche et dans la bouche de Ton peuple, la maison d’Israël,'],
    ['ונהיה','pour que nous, nos enfants, les enfants de nos enfants et ceux de Ton peuple, la maison d’Israël, nous connaissions tous Ton Nom et étudiions Ta Torah pour elle-même.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui enseignes la Torah à Ton peuple Israël.',{cloture:true}]]),
  ...T(BT[3],[['ברוך אתה',`${BENI} ${F.choisis}`],['ברוך אתה',F.donneTorah,{cloture:true}]]),
  titre('La bénédiction des Cohanim (Nombres 6)'),
  ...V(BT[4],suite('Numbers',6,22,27),{point:true}),
  titre('Quelques lignes d’étude'),
  ...T(G[9],[
    ['אלו דברים שאין',F.mesure],['אלו דברים',F.fruits],
    ['כבוד אב','honorer son père et sa mère, agir avec bonté, visiter les malades, accueillir les invités, aller tôt à la synagogue,'],
    ['והבאת','ramener la paix entre un homme et son prochain, entre un mari et sa femme ; et l’étude de la Torah les vaut toutes.']]),
 ]},
 {id:'tallit',titre:'Tallit et téfilines',he:'טלית ותפלין',facultatif:'Si tu les portes',intro:'Pour ceux qui les portent, avant de commencer la prière.',blocs:[
  titre('Le tallit'),pose('debout'),dire('Avant de t’envelopper dedans.'),
  ...T(X['Order of Talit'][2],[['ברוך אתה',BENI],['אשר קדשנו',F.tallit,{cloture:true}]]),
  titre('Les téfilines'),
  dire('Pas de téfilines à Chabbat ni aux fêtes : aujourd’hui, ne les mets pas et ne dis pas leur bénédiction. La suite est pour les jours de semaine.',{si:'sansTefilines'}),
  dire('Pendant ’Hol Hamoed, on ne les met pas.',{si:'holHamoed'}),dire('Le 9 Av, beaucoup de communautés ne les mettent qu’à Minha.',{si:'neufAv'}),
  dire('Commence par celle du bras : le bras gauche, ou le droit si tu es gaucher, sur le muscle, tournée vers le cœur. Dis la bénédiction en pensant aussi à celle de la tête, puis serre.',{si:'!holHamoed'}),
  ...T(X['Order of Tefillin'][2],[['ברוך אתה',BENI],['אשר קדשנו',F.tefilines,{cloture:true}]],{si:'!holHamoed'}),
  dire('Enroule la lanière sept fois autour de l’avant-bras. Sans parler entre les deux, pose celle de la tête au milieu, juste au-dessus du front, à la racine des cheveux. Finis par trois tours autour du majeur.',{si:'!holHamoed'}),
  titre('Les deux passages de la Torah (Exode 13)',{si:'!holHamoed'}),dire('Si le temps te manque, tu peux les lire à la fin.',{si:'!holHamoed'}),
  ...V(X['Order of Tefillin'][4],suite('Exodus',13,1,10),{si:'!holHamoed'}),...V(X['Order of Tefillin'][5],suite('Exodus',13,11,16),{si:'!holHamoed'}),
 ]},
 {id:'korbanot',pose:'libre',titre:'Les offrandes',he:'קרבנות',facultatif:true,intro:'Au Temple, la journée commençait par une offrande. Si le temps te manque, passe à Hodou.',blocs:[
  ...T(G[1],[
    ['לשם יחוד','Pour unir le Saint, béni soit-Il, et Sa présence, avec crainte et amour, avec amour et crainte,'],
    ['ליחדא','pour réunir les lettres de Son Nom dans une unité parfaite, au nom de tout Israël,'],
    ['הנה אנחנו','nous voici venus prier Cha’harit, la prière instituée par Avraham notre père, que la paix soit sur lui,'],
    ['עם כל','avec toutes les mitsvot qu’elle contient, pour en réparer la racine dans les mondes d’en haut,'],
    ['לעשות נחת','pour donner satisfaction à Celui qui nous a formés et accomplir la volonté de notre Créateur.'],
    ['ויהי נעם','Que la douceur de l’Éternel, notre Dieu, soit sur nous. Affermis pour nous l’œuvre de nos mains, oui, affermis l’œuvre de nos mains.'],
    ['שתי פעמים',null]]),
  ...T(G[2].replace(/"/g,''),[
    ['הריני מקבל','Je prends sur moi la mitsva « tu aimeras ton prochain comme toi-même ». J’aime chacun des enfants d’Israël comme moi-même, de tout mon être,',femme('harini mékabélét')],
    ['והריני מזמן','et je prépare ma bouche à prier devant le Roi des rois, le Saint, béni soit-Il.']]),
  ...apres(deMinha('korbanot').blocs,'L’offrande'),
 ]},
 {id:'hodou',pose:'libre',titre:'Hodou',he:'הודו',intro:'Des versets de remerciement, pris dans les Chroniques et les Psaumes.',blocs:[
  ...V(H[1],suite('I_Chronicles',16,8,22)),...V(H[2],suite('I_Chronicles',16,23,36)),
  ...V(H[3],[['Psalms',99,5],['Psalms',99,9],RAHOUM,['Psalms',40,12],['Psalms',25,6],['Psalms',68,35],['Psalms',68,36]]),
  ...V(H[4],[['Psalms',94,1],['Psalms',94,2],['Psalms',3,9],...TROIS_VERSETS,['Psalms',28,9],['Psalms',33,20],['Psalms',33,21],['Psalms',33,22],['Psalms',85,8],['Psalms',44,27],['Psalms',81,11],['Psalms',144,15],['Psalms',13,6]]),
  titre('Psaume 30'),...V(H[5],suite('Psalms',30,2,13)),
  ...T(c(H[7]),[['יהוה הוא','L’Éternel est Dieu, l’Éternel est Dieu.',{note:'Debout. Deux fois.'}]],{si:'techouva',ajout:'techouva'}),
  ...T(c(H[9]),[['יהוה מלך','L’Éternel règne, l’Éternel a régné, l’Éternel régnera à tout jamais.',{note:'Debout. Deux fois.'}]]),
  ...V(H[10],[['Zechariah',14,9]]),...V(H[11],[['Psalms',106,47],['Psalms',106,48],['Psalms',150,6]]),
  titre('Psaume 67'),...V(H[14],suite('Psalms',67,1,8)),
 ]},
 {id:'baroukh-cheamar',pose:'debout',titre:'Baroukh chéamar',he:'ברוך שאמר',intro:'La bénédiction qui ouvre les Pessouké dézimra, les versets de louange.',blocs:[
  dire('À partir d’ici, on ne parle plus jusqu’à la fin de l’Amida.'),
  ...T(c(P[1]),[
    ['ברוך שאמר','Béni soit Celui qui a parlé, et le monde fut. Béni soit-Il. Béni soit Celui qui dit et qui fait. Béni soit Celui qui décide et accomplit.'],
    ['ברוך עושה','Béni soit l’auteur du commencement. Béni soit Celui qui a pitié de la terre. Béni soit Celui qui a pitié des créatures. Béni soit Celui qui récompense ceux qui Le craignent.'],
    ['ברוך חי','Béni soit Celui qui vit à jamais et existe pour l’éternité. Béni soit Celui qui libère et qui sauve. Béni soit Son Nom.'],
    ['ברוך אתה',`${BENI} Dieu, Père plein de compassion, loué par la bouche de Ton peuple, célébré par la langue de Tes fidèles et de Tes serviteurs.`],
    ['ובשירי','Par les chants de David, Ton serviteur, nous Te louerons, Éternel notre Dieu. Par des louanges et des mélodies,'],
    ['ונגדלך','nous dirons Ta grandeur, nous T’honorerons, nous Te célébrerons, nous Te reconnaîtrons pour Roi et nous rappellerons Ton Nom, notre Roi, notre Dieu,'],
    ['יחיד','unique, vie des mondes, Roi loué et célébré, dont le grand Nom est à jamais.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, Roi loué par des louanges.',{cloture:true}]]),
  titre('Psaume 100'),...V(P[2],suite('Psalms',100,1,5)),
  titre('Yéhi khévod'),pose('asseoir'),
  ...V(c(P[4]),YEHI_KHEVOD([RAHOUM,TROIS_VERSETS[2]])),
 ]},
 {id:'achre',pose:'assis',titre:'Achré',he:'אשרי',intro:INTRO_ACHRE,blocs:achre(),avant:deMinha('achre').avant},
 {id:'psaumes',pose:'assis',titre:'Les psaumes de louange',he:'הללויה',intro:INTRO_PSAUMES,blocs:[
  ...[[146,10,7],[147,20,8],[148,14,9],[149,9,10],[150,6,11]].flatMap(([n,v,i])=>[titre(`Psaume ${n}`),...V(P[i],suite('Psalms',n,1,v))]),
  ...V(P[12],[['Psalms',89,53],['Psalms',135,21],['Psalms',72,18],['Psalms',72,19]]),
 ]},
 {id:'chant-mer',pose:'debout',titre:'Le chant de la mer',he:'אז ישיר',intro:'David remercie l’Éternel, puis Israël chante après la traversée de la mer.',blocs:[
  titre('Vayvarekh David'),
  ...david(V(c(P[14]),DAVID)),
  titre('Az yachir (Exode 14 et 15)'),
  ...V(P[15],suite('Exodus',14,30,31)),
  ...V(P[16],[...suite('Exodus',15,1,18),R('Exodus',15,18).replace(/\s*»$/,''),'Le règne de l’Éternel est établi à tout jamais.',['Exodus',15,19]]),
  ...V(P[17],MER_FIN),
 ]},
 {id:'yichtabah',pose:'libre',titre:'Yichtaba’h',he:'ישתבח',intro:'La bénédiction qui ferme les Pessouké dézimra.',blocs:[
  ...T(P[18],[
    ['ישתבח','Que Ton Nom soit loué à jamais, notre Roi, Dieu, Roi grand et saint, dans le ciel et sur la terre.'],
    ['כי לך','Car c’est à Toi, Éternel notre Dieu et Dieu de nos pères, que reviennent à jamais'],
    ['שיר','le chant et la louange, le Hallel et la mélodie, la force et le pouvoir, la victoire, la grandeur et la puissance, la gloire et la splendeur, la sainteté et la royauté,'],
    ['ברכות','les bénédictions et les remerciements à Ton grand et saint Nom. De toujours à toujours, Tu es Dieu.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, Roi grand et loué par des louanges, Dieu des remerciements, Maître des merveilles,'],
    ['בורא','Créateur de toutes les âmes, Seigneur de toutes les œuvres, qui choisis les chants et les mélodies, Roi, Dieu, vie des mondes. Amen.',{cloture:true}]]),
  titre('Psaume 130',{si:'techouva'}),...V(P[20],suite('Psalms',130,1,8),{si:'techouva',ajout:'techouva'}),
 ]},
 {...deMinha('hatsi-kaddich')},
 {id:'barekhou',titre:'Barékhou',he:'ברכו',si:'minyan',intro:'L’appel à la prière.',blocs:barekhou(P[23],P[24])},
 {id:'chema',pose:'assis',titre:'Le Chéma et ses bénédictions',he:'קריאת שמע',intro:'Deux bénédictions, les trois passages du Chéma, puis la bénédiction de la délivrance.',blocs:[
  titre('Celui qui crée la lumière'),
  ...T(C[1].normalize('NFD').replace('אֶל בָּרוּךְ גָּדוֹל'.normalize('NFD'),'אֵל בָּרוּךְ גָּדוֹל'),[ // faute de frappe de la source
    ['ברוך אתה',BENI],
    ['יוצר אור','qui formes la lumière et crées l’obscurité, qui fais la paix et crées toutes choses.'],
    ['המאיר','Avec compassion, Tu éclaires la terre et ceux qui l’habitent. Dans Ta bonté, Tu renouvelles chaque jour, toujours, l’œuvre du commencement.'],
    ['מה רבו','Que Tes œuvres sont nombreuses, Éternel ! Tu les as toutes faites avec sagesse ; la terre est remplie de Tes créations.'],
    ['המלך','Roi, seul élevé depuis toujours, loué, célébré et honoré depuis les premiers jours du monde,'],
    ['אלהי עולם','Dieu éternel, dans Ta grande compassion, aie pitié de nous : Maître de notre force, rocher qui nous protège, bouclier de notre salut, notre refuge.'],
    ['אל ברוך','Dieu béni, grand par la connaissance, Tu as préparé et créé l’éclat du soleil. Dans Ta bonté, Tu as formé la gloire pour Ton Nom et placé des lumières autour de Ta puissance.'],
    ['פינות','Les chefs des armées saintes, qui élèvent le Tout-Puissant, racontent sans cesse la gloire de Dieu et Sa sainteté.'],
    ['תתברך','Sois béni, Éternel notre Dieu, en haut dans le ciel et en bas sur la terre, pour toute l’œuvre magnifique de Tes mains et pour les lumières que Tu as formées : elles Te célèbrent. Sélah.']]),
  ...T(C[2],[
    ['תתברך','Sois béni pour l’éternité, notre rocher, notre Roi et notre libérateur, Créateur des êtres saints. Que Ton Nom soit loué à jamais, notre Roi, qui formes les anges,'],
    ['ואשר','Tes serviteurs, qui se tiennent tous au sommet du monde et font entendre ensemble, avec crainte, d’une seule voix, les paroles du Dieu vivant, Roi du monde.'],
    ['כלם אהובים','Tous sont aimés, tous sont purs, tous sont puissants, tous sont saints, tous accomplissent avec crainte et respect la volonté de leur Maître.'],
    ['וכלם פותחים','Tous ouvrent la bouche avec sainteté et pureté, avec des chants et des mélodies. Ils bénissent, louent, célèbrent, sanctifient, révèrent et couronnent'],
    ['את שם','le Nom de Dieu, le Roi grand, puissant et redoutable. Il est saint.'],
    ['וכלם מקבלים','Tous acceptent les uns des autres le joug du règne des cieux, et se donnent l’un à l’autre la permission de sanctifier Celui qui les a formés, dans le calme,'],
    ['בשפה','d’une parole claire et d’une douce mélodie. Tous ensemble, ils répondent avec crainte et disent avec respect :']]),
  ...T(C[4],[
    ['קדוש קדוש','Saint, saint, saint est l’Éternel des armées ! Toute la terre est pleine de Sa gloire.'],
    ['והאופנים','Les Ofanim et les saintes ’Hayot, dans un grand fracas, s’élèvent face aux Séraphins. Face à eux, ils louent et disent :'],
    ['ברוך כבוד','Bénie soit la gloire de l’Éternel depuis Sa demeure.']]),
  ...T(C[5],[
    ['לאל ברוך','Au Dieu béni, ils offrent de douces mélodies ; au Roi, Dieu vivant et éternel, ils disent des chants et font entendre des louanges,'],
    ['כי הוא','car Lui seul est élevé et saint. Il accomplit des exploits, fait du nouveau, mène les combats, sème la justice, fait fleurir le salut et crée les guérisons. Il est redoutable et digne de louanges, Maître des merveilles.'],
    ['המחדש','Dans Sa bonté, Il renouvelle chaque jour, toujours, l’œuvre du commencement, comme il est dit : « Il a fait les grands luminaires, car Sa bonté est éternelle. »'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui formes les lumières.',{cloture:true}]]),
  titre('L’amour de D. pour Israël'),
  ...T(C[6],[
    ['אהבת עולם','D’un amour éternel, Tu nous as aimés, Éternel notre Dieu ; Tu nous as témoigné une compassion grande et immense.'],
    ['אבינו מלכנו','Notre Père, notre Roi, pour Ton grand Nom et pour nos pères, qui ont eu confiance en Toi et à qui Tu as appris des lois de vie, pour accomplir Ta volonté d’un cœur entier,'],
    ['כן','accorde-nous la même grâce, notre Père, Père plein de compassion. Toi qui as pitié, aie pitié de nous,'],
    ['ותן','et mets dans notre cœur l’intelligence de comprendre, de saisir, d’écouter, d’apprendre et d’enseigner, de garder, d’accomplir et de faire vivre toutes les paroles de Ta Torah, avec amour.']]),
  ...T(C[7],[
    ['והאר','Éclaire nos yeux par Ta Torah, attache notre cœur à Tes mitsvot et unis notre cœur dans l’amour et la crainte de Ton Nom.'],
    ['לא נבוש','Que nous n’ayons jamais honte, que nous ne soyons jamais humiliés et que nous ne trébuchions jamais,'],
    ['כי בשם','car nous avons confiance en Ton saint Nom, grand, puissant et redoutable. Nous nous réjouirons, heureux de Ton salut.'],
    ['ורחמיך','Que Ta compassion, Éternel notre Dieu, et Tes nombreux bienfaits ne nous quittent jamais. Sélah.']]),
  ...T(c(C[8]),[
    ['מהר','Hâte-Toi de faire venir sur nous la bénédiction et la paix, des quatre coins de la terre.',{note:'Rassemble les quatre coins de ton tsitsit dans la main gauche, près du cœur.'}],
    ['ושבר','Brise le joug des peuples sur notre cou et conduis-nous vite, la tête haute, vers notre terre,'],
    ['כי אל','car Tu es un Dieu qui accomplit le salut. Tu nous as choisis parmi tous les peuples et toutes les langues,'],
    ['וקרבתנו','et Tu nous as rapprochés de Ton grand Nom, notre Roi, avec amour, pour Te remercier, proclamer Ton unité, craindre et aimer Ton Nom.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui choisis Ton peuple Israël avec amour.',{cloture:true}]]),
  titre('Chéma Israël'),
  ...chema({ecoute:C[10],baroukh:C[11],aimer:C[12],ecouter:C[13],tsitsit:c(C[14]),voix:'sepharade',gestes:true}),
  ...emet(c(C[15])),
  titre('La délivrance'),
  ...T(C[16],[['ויציב','et solide, sûr, durable, droit, fidèle, aimé, cher, désiré, agréable, redoutable, puissant, juste, accepté, bon et beau : voilà ce qu’est cette parole pour nous, à tout jamais.']]),
  ...T(c(C[17]),[
    ['אמת אלהי','C’est vrai : le Dieu du monde est notre Roi, le rocher de Yaakov est le bouclier de notre salut. De génération en génération, Il demeure, Son Nom demeure, Son trône est solide, Son règne et Sa fidélité demeurent à jamais.'],
    ['ודבריו','Ses paroles sont vivantes et durables, fidèles et désirables, à jamais et pour toujours,',{note:'À « laad », embrasse tes tsitsit, puis lâche-les.'}],
    ['על אבותינו','pour nos pères, pour nous, pour nos enfants, pour nos générations et pour toutes les générations d’Israël, Tes serviteurs.'],
    ['על הראשונים','Pour les premiers comme pour les derniers, c’est une parole bonne et durable, dans la vérité et la foi, une loi qui ne passera pas.'],
    ['אמת שאתה','C’est vrai : Tu es l’Éternel, notre Dieu et le Dieu de nos pères, notre Roi et le Roi de nos pères, notre libérateur et le libérateur de nos pères,'],
    ['יוצרנו','Celui qui nous a formés, le rocher de notre salut, qui nous libère et nous sauve. Tel est Ton Nom depuis toujours, et nous n’avons pas d’autre Dieu que Toi. Sélah.']]),
  ...T(C[18],[
    ['עזרת','L’aide de nos pères, c’est Toi, depuis toujours, bouclier et sauveur pour eux et pour leurs enfants après eux, à chaque génération.'],
    ['ברום','Ta demeure est au sommet du monde, et Tes jugements et Ta justice vont jusqu’au bout de la terre.'],
    ['אמת אשרי','C’est vrai : heureux l’homme qui écoute Tes mitsvot et garde Ta Torah et Ta parole dans son cœur.'],
    ['אמת שאתה','C’est vrai : Tu es le Maître de Ton peuple et un Roi puissant pour défendre la cause des pères et des enfants.'],
    ['אמת אתה','C’est vrai : Tu es le premier et Tu es le dernier, et sans Toi nous n’avons ni roi, ni libérateur, ni sauveur.'],
    ['אמת ממצרים','C’est vrai : Tu nous as délivrés d’Égypte, Éternel notre Dieu, et Tu nous as libérés de la maison d’esclavage.'],
    ['כל בכוריהם','Tu as fait mourir tous leurs premiers-nés et délivré Israël, Ton premier-né. Tu as fendu pour eux la mer des Joncs, englouti les orgueilleux, et Tes bien-aimés ont traversé la mer.',{corr:[['סוֹף','סוּף']]}],
    ['ויכסו','Les eaux ont recouvert leurs oppresseurs ; il n’en est pas resté un seul.'],
    ['על זאת','Pour cela, les bien-aimés ont loué et exalté Dieu. Ils ont offert des mélodies, des chants et des louanges, des bénédictions et des remerciements au Roi, Dieu vivant et éternel.'],
    ['רם ונשא','Haut et élevé, grand et redoutable, Il abaisse les orgueilleux jusqu’à terre et relève les humbles jusqu’aux hauteurs. Il fait sortir les prisonniers, libère les humbles, aide les pauvres et répond à Son peuple Israël quand il crie vers Lui.']]),
  pose('debout'),dire('L’Amida commence juste après cette bénédiction, sans s’interrompre.'),
  ...T(C[20],[
    ['תהילות','Louanges au Dieu très haut, leur libérateur ; béni soit-Il, et béni. Moché et les enfants d’Israël Te chantèrent un chant, avec une grande joie, et tous dirent :'],
    ['מי כמכה',MI_KHAMOKHA],
    ['שירה חדשה','Les délivrés ont loué Ton grand Nom par un chant nouveau, au bord de la mer. Tous ensemble, ils T’ont remercié et reconnu pour Roi, et ils ont dit : « L’Éternel régnera à tout jamais. »'],
    ['ונאמר','Et il est dit : « Notre libérateur, l’Éternel des armées est Son Nom, le Saint d’Israël. »'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui as délivré Israël.',{cloture:true}]]),
 ]},
 {...deMinha('amida'),blocs:amidaChaharit(deMinha('amida').blocs,{anenou:true,cohanim:[
   titre('La bénédiction des Cohanim',{si:'minyan'}),dire('Pendant la répétition. Les Cohanim bénissent l’assemblée ; on répond « Amén ».',{si:'minyan'}),
   ...T(c(M[54]),[['ברוך אתה',`${BENI} qui nous as sanctifiés de la sainteté d’Aharon et nous as ordonné de bénir Ton peuple Israël avec amour.`,{role:'Les Cohanim',rep:'Amén'}]],{si:'minyan'}),
   ...[24,25,26].flatMap((v,i)=>V(c(M[56+i]),[['Numbers',6,v]],{si:'minyan',role:'Les Cohanim',rep:'Amén'})),
   dire('Sans Cohanim, l’officiant dit ce passage à leur place, et on répond « Kén yéhi ratson ».',{si:'minyan'}),
   ...T(c(M[60]),[['אלהינו','Notre Dieu et Dieu de nos pères, bénis-nous par la triple bénédiction de la Torah, écrite par Moché, Ton serviteur, et dite par Aharon et ses fils, les Cohanim, avec Tes saints, comme il est dit :',{role:'Officiant'}]],{si:'minyan'}),
   ...[24,25,26].flatMap((v,i)=>V(c(M[61+i]).replace(/[,.]?\s*$/,':'),[['Numbers',6,v]],{si:'minyan',role:'Officiant',rep:'Kén yéhi ratson'})),
 ]})},
 deMinha('avinou'),
 {id:'hallel',pose:'debout',titre:'Hallel',he:'הלל',si:'hallel',intro:INTRO_HALLEL,blocs:[
  ...T(HA[4],[['ברוך אתה',BENI],['אשר קדשנו','qui nous as sanctifiés par Tes mitsvot et nous as ordonné de dire tout le Hallel.',{cloture:true}]],{si:'hallelEntier'}),
  dire('Aujourd’hui, le Hallel est abrégé. Ce siddour le donne sans bénédiction ; certaines communautés la disent.',{si:'!hallelEntier'}),
  ...psaumesDuHallel(HA),
  ...T(HA[24],[
    ['יהללוך','Que toutes Tes œuvres Te louent, Éternel notre Dieu. Tes fidèles, les justes qui font Ta volonté, et Ton peuple, la maison d’Israël,'],
    ['כלם','tous, avec joie, remercieront, béniront, loueront et célébreront Ton Nom glorieux,'],
    ['כי לך','car il est bon de Te remercier et doux de chanter Ton Nom. De toujours à toujours, Tu es Dieu.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, Roi loué par des louanges. Amen.',{cloture:true}]],{si:'hallelEntier'}),
 ]},
 {...deMinha('yehi-chem')},
 {...deMinha('tahanoun'),blocs:[...deMinha('tahanoun').blocs,
  titre('Le lundi et le jeudi',{si:'lundiJeudi'}),dire('Ces deux jours, on ajoute de longues demandes de pardon. À la synagogue, on y joint aussi des poèmes et les treize attributs, qui ne sont pas encore ici.',{si:'lundiJeudi'}),
  ...lundiJeudi(D)]},
 {...deMinha('hatsi-kaddich'),id:'hatsi-kaddich-2'},
 {id:'lecture-torah',titre:'La lecture de la Torah',he:'קריאת התורה',si:'minyan+lectureTorah',intro:'Aujourd’hui, on lit la Torah à la synagogue. Voici ce que dit la personne appelée. Le texte de la lecture n’est pas encore dans l’appli.',blocs:[
  ...T(c(TO[12]),[['ברכו','Bénissez l’Éternel, qui est béni.',{role:'La personne appelée'}]]),
  ...T(c(TO[13]),[['ברוך','Béni soit l’Éternel, qui est béni, à tout jamais.',{role:'Tous, puis la personne appelée'}]]),
  titre('Avant la lecture'),
  ...T(c(TO[16]),[['ברוך אתה',`${BENI} ${F.choisis}`],['ברוך אתה',F.donneTorah,{cloture:true,rep:'Amén'}]]),
  titre('Après la lecture'),
  ...T(c(TO[18]),[['ברוך אתה',`${BENI} qui nous as donné Ta Torah, une Torah de vérité, et as planté en nous la vie éternelle.`],['ברוך אתה',F.donneTorah,{cloture:true,rep:'Amén'}]]),
 ]},
 {id:'ouva-letsion',pose:'assis',titre:'Achré et Ouva létsion',he:'ובא לציון',intro:'Encore une fois Achré, puis des versets d’espoir et de sainteté.',blocs:[
  ...V(X.Ashrei[1],[['Psalms',33,22]]),
  titre('Achré'),...achre(),
  titre('Psaume 20',{si:'lamnatseah'}),...V(X.Ashrei[5],suite('Psalms',20,1,10),{si:'lamnatseah'}),
  titre('Ouva létsion'),
  ...T(Z[1],[
    ['ובא לציון','Un libérateur viendra pour Sion, et pour ceux de Yaakov qui reviennent de leurs fautes, dit l’Éternel.'],
    ['ואני','« Et Moi, voici Mon alliance avec eux, dit l’Éternel : Mon esprit qui est sur toi, et Mes paroles que J’ai mises dans ta bouche,'],
    ['לא ימושו','ne quitteront ni ta bouche, ni celle de tes enfants, ni celle des enfants de tes enfants, dit l’Éternel, dès maintenant et à jamais. »'],['ואתה קדוש',null]]),
  ...deArvit('veata-kadoch').blocs,
  dire('Si tu es pressé, tu peux enlever tes téfilines à partir d’ici. Beaucoup les gardent jusqu’à la fin.',{si:'tefilines+!minyan'}),
 ],avant:deMinha('achre').avant},
 deMinha('kaddich-titkabal'),
 {id:'beit-yaakov',pose:'libre',titre:'Bét Yaakov',he:'בית יעקב',blocs:[
  titre('Psaume 86',{si:'tahanoun'}),...V(Y[2],suite('Psalms',86,1,17),{si:'tahanoun'}),
  titre('Maison de Yaakov'),
  ...T(Y[3],[
    ['בית יעקב','Maison de Yaakov, venez, marchons à la lumière de l’Éternel.'],
    ['כי כל','Tous les peuples marchent chacun au nom de son dieu ; nous, nous marcherons au nom de l’Éternel, notre Dieu, à tout jamais.'],
    ['יהי יהוה','Que l’Éternel, notre Dieu, soit avec nous comme Il a été avec nos pères ; qu’Il ne nous quitte pas et ne nous abandonne pas.'],
    ['להטות','Qu’Il incline notre cœur vers Lui, pour marcher dans tous Ses chemins et garder Ses mitsvot, Ses lois et Ses règles, qu’Il a données à nos pères.'],
    ['ויהיו','Que ces paroles que j’adresse à l’Éternel soient proches de l’Éternel, notre Dieu, jour et nuit,'],
    ['לעשות','pour qu’Il rende justice à Son serviteur et à Son peuple Israël, jour après jour,'],
    ['למען','afin que tous les peuples de la terre sachent que l’Éternel est Dieu, et qu’il n’y en a pas d’autre.']]),
  titre('Psaume 124'),...V(Y[4],suite('Psalms',124,1,8)),
 ]},
 {id:'psaume-du-jour',pose:'libre',titre:'Le psaume du jour',he:'שיר של יום',intro:'Au Temple, les Lévites chantaient un psaume différent chaque jour de la semaine.',blocs:[
  ...PSAUMES_DU_JOUR.flatMap(([n,a,b],i)=>[
    titre(`Psaume ${n}`,{si:`jour${i}`}),
    ...T(LEVITES(i),[['היום',levites(i)]],{si:`jour${i}`}),
    ...V(c(J[3+2*i]),suite('Psalms',n,a,b),{si:`jour${i}`})]),
  ...special('psaume83',J[15],83,1,19),...special('lendemainKippour',J[17],85,1,14),...special('hanouka',J[19],30,1,13),...special('psaume22',J[21],22,1,32),...special('dixSeptTamouz',J[23],79,1,13),
  titre('Pour terminer'),
  ...V(J[26],[['Psalms',106,47],['Psalms',106,48],['Psalms',135,21],['Psalms',72,18],['Psalms',72,19]]),
 ]},
 deMinha('kaddich-chelama'),
 {id:'kave',pose:'libre',titre:'Kavé et l’encens',he:'קוה',intro:'Les derniers passages avant Alénou.',blocs:[
  ...V(K[1],[['Psalms',27,14],['I_Samuel',2,2],['Psalms',18,32]]),
  titre('En kÉlohénou'),
  ...T(K[2],[
    ['אין כאלהינו','Nul n’est comme notre Dieu, nul n’est comme notre Maître, nul n’est comme notre Roi, nul n’est comme notre sauveur.'],
    ['מי כאלהינו','Qui est comme notre Dieu, qui est comme notre Maître, qui est comme notre Roi, qui est comme notre sauveur ?'],
    ['נודה','Remercions notre Dieu, remercions notre Maître, remercions notre Roi, remercions notre sauveur.'],
    ['ברוך אלהינו','Béni soit notre Dieu, béni soit notre Maître, béni soit notre Roi, béni soit notre sauveur.'],
    ['אתה הוא','C’est Toi notre Dieu, c’est Toi notre Maître, c’est Toi notre Roi, c’est Toi notre sauveur.'],
    ['אתה תושיענו','C’est Toi qui nous sauveras. Tu Te lèveras et Tu auras pitié de Sion, car il est temps de lui faire grâce, car le moment est venu.']]),
  ...apres(deMinha('korbanot').blocs,'L’encens'),
  titre('L’étude et la paix'),
  ...T(K[11],[
    ['תנא','On a enseigné à l’école d’Éliyahou : celui qui étudie des halakhot chaque jour est assuré d’avoir part au monde à venir,'],
    ['שנאמר','car il est dit : « Ses chemins sont éternels. » Ne lis pas « halikhot », les chemins, mais « halakhot », les lois.'],
    ['אמר רבי','Rabbi Élazar dit au nom de Rabbi ’Hanina : les sages augmentent la paix dans le monde,'],
    ['שנאמר','car il est dit : « Tous tes enfants seront les élèves de l’Éternel, et grande sera la paix de tes enfants. » Ne lis pas « banayikh », tes enfants, mais « bonayikh », tes bâtisseurs.'],
    ['יהי שלום',R('Psalms',122,7)],['למען אחי',R('Psalms',122,8)],['למען בית',R('Psalms',122,9)],['וראה',R('Psalms',128,6)],['שלום רב',R('Psalms',119,165)],['יהוה עז',R('Psalms',29,11)]]),
 ]},
 {id:'kaddich-israel',titre:'Kaddich Al Israël',he:'קדיש על ישראל',si:'minyan',intro:INTRO_KADDICH,blocs:[
  ...kaddich(K[13]),
  ...T(K[14],[
    ['על ישראל','Pour Israël, pour nos maîtres, pour leurs élèves et pour tous les élèves de leurs élèves,'],
    ['דעסקין','qui s’occupent de la sainte Torah, ici et en tout lieu,'],
    ['יהא','qu’il y ait pour nous, pour eux et pour vous la grâce, la bonté et la compassion, de la part du Maître du ciel et de la terre ; dites : Amen.',{rep:'Amén'}],['+אמן',null]]),
  ...deMinha('kaddich-chelama').blocs.slice(-2),
 ]},
 {id:'barekhou-fin',titre:'Barékhou',he:'ברכו',si:'minyan',facultatif:'Selon ta communauté',intro:'L’officiant le redit, pour ceux qui sont arrivés en retard.',blocs:barekhou(P[23],P[24])},
 deMinha('alenou'),
 ]};

function lundiJeudi(D){
  const si={si:'lundiJeudi'};
  return [
   ...V(D[26].replace(/מַעֲשִׂים\./,'מַעֲשִׂים'),[RAHOUM,['Psalms',40,12],['Psalms',106,47],['Psalms',130,3],['Psalms',130,4],'Ne nous traite pas selon nos péchés et ne nous rends pas selon nos fautes.','Si nos fautes témoignent contre nous, Éternel, agis pour l’honneur de Ton Nom.',['Psalms',25,6],['Psalms',20,2],TROIS_VERSETS[2],'Notre Père, notre Roi, accorde-nous Ta grâce et réponds-nous, car nous n’avons pas de mérites ; agis envers nous avec bonté, selon Ta grande compassion, et sauve-nous pour l’honneur de Ton Nom.'],si),
   ...V(D[27],[
     'Et maintenant, Seigneur notre Dieu, Toi qui as fait sortir Ton peuple du pays d’Égypte d’une main forte et T’es fait un Nom comme en ce jour, nous avons fauté, nous avons fait le mal.',
     'Seigneur, selon toute Ta justice, que Ta colère et Ta fureur se détournent de Ta ville, Jérusalem, Ta sainte montagne ; car par nos fautes et par celles de nos pères, Jérusalem et Ton peuple sont devenus la honte de nos voisins.',
     'Maintenant, écoute, notre Dieu, la prière de Ton serviteur et ses supplications. Fais briller Ton visage sur Ton sanctuaire dévasté, pour Toi, Seigneur.',
     'Tends l’oreille, mon Dieu, et écoute ; ouvre les yeux et vois nos ruines et la ville qui porte Ton Nom. Ce n’est pas pour nos mérites que nous déposons devant Toi nos supplications, mais pour Ta grande compassion.',
     'Seigneur, écoute ! Seigneur, pardonne ! Seigneur, sois attentif et agis, ne tarde pas, pour Toi, mon Dieu, car Ta ville et Ton peuple portent Ton Nom.'],si),
   ...T(D[28],[
     ['אבינו אב','Notre Père, Père plein de compassion, montre-nous un bon signe et rassemble nos dispersés des quatre coins de la terre.'],
     ['יכירו','Que tous les peuples reconnaissent et sachent que Toi, Éternel, Tu es notre Père. Nous sommes l’argile et Tu es notre potier ; nous sommes tous l’œuvre de Tes mains.']],si),
   ...T(D[29].replace(/ - /g,' '),[
     ['אבינו מלכנו','Notre Père, notre Roi, notre rocher et notre libérateur, épargne Ton peuple, Éternel, et ne livre pas Ton héritage à la honte et à la domination des nations.'],
     ['למה','Pourquoi dirait-on parmi les peuples : « Où est leur Dieu ? »'],
     ['ידענו','Nous savons, Éternel, que nous avons fauté, et personne ne peut se lever pour nous ; que Ton grand Nom nous assiste au temps de la détresse.'],
     ['וכרחם','Comme un père a pitié de ses enfants, aie pitié de nous. Épargne Ton peuple et prends en pitié Ton héritage.'],
     ['חוסה נא','Épargne-nous, selon Ta grande compassion ; accorde-nous Ta grâce, notre Roi, et réponds-nous. À Toi, Éternel, est la justice, Toi qui fais des merveilles à chaque instant.'],
     ['הבט','Regarde et sauve les brebis de Ton troupeau. Que la colère ne nous domine pas, car à Toi, Éternel, est le salut ; en Toi est notre espoir.'],
     ['אלוה','Dieu des pardons, pardonne, car Tu es un Dieu bon, qui pardonne.']],si),
   ...T(D[30],[
     ['אנא מלך','De grâce, Roi de compassion et de grâce, souviens-Toi et regarde l’alliance conclue avec Avraham. Que la ligature du fils unique apparaisse devant Toi.'],
     ['ולמען','Pour Israël notre père, ne nous délaisse pas, notre Père ; ne nous abandonne pas, notre Roi ; ne nous oublie pas, Toi qui nous as formés.'],
     ['ואל תעש','Ne nous détruis pas dans notre exil, car Tu es un Dieu et un Roi plein de grâce et de compassion.']],si),
   ...T(D[31],[
     ['אין כמוך','Nul n’est comme Toi, plein de grâce et de compassion, notre Dieu. Nul n’est comme Toi, Dieu lent à la colère, plein de bonté et de vérité.'],
     ['הושיענו','Sauve-nous et aie pitié de nous ; du fracas et de la colère, délivre-nous.'],
     ['זכור','Souviens-Toi de Tes serviteurs, Avraham, Yits’hak et Yaakov. Ne regarde pas l’obstination de ce peuple, ni son mal, ni sa faute.'],
     ['שוב','Reviens de Ta colère ardente et renonce au malheur dont Tu menaces Ton peuple.'],
     ['והסר','Éloigne de nous la plaie de la mort, car Tu es plein de compassion ; tel est Ton chemin, donner Ta bonté gratuitement, à chaque génération.'],
     ['אנא יהוה הושיעה','De grâce, Éternel, sauve-nous ! De grâce, Éternel, donne-nous la réussite ! De grâce, Éternel, réponds-nous le jour où nous T’appelons !'],
     ['לך יהוה קוינו','C’est Toi, Éternel, que nous espérons ; c’est Toi, Éternel, que nous attendons ; en Toi, Éternel, nous mettons notre espoir. Ne garde pas le silence.'],
     ['כי נאמו','Car les nations ont dit : « Leur espoir est perdu. » Que tout genou plie devant Toi et que tous ceux qui sont debout se prosternent devant Toi.']],si),
   ...T(D[32],[
     ['הפותח','Toi qui ouvres la main au repentir pour accueillir les coupables et les pécheurs, notre âme est bouleversée par la grandeur de notre peine. Ne nous oublie pas pour toujours ; lève-Toi et sauve-nous.'],
     ['אל תשפוך','Ne déverse pas Ta colère sur nous, car nous sommes Ton peuple, les enfants de Ton alliance.'],
     ['אל הביטה','Dieu, regarde : notre honneur est tombé bien bas parmi les nations, et l’on nous tient pour impurs.'],
     ['עד מתי','Jusqu’à quand Ta force sera-t-elle captive et Ta splendeur aux mains de l’oppresseur ? Qu’ils voient, qu’ils aient honte et qu’ils perdent leur puissance.'],
     ['עוררה','Réveille Ta puissance et sauve-nous, pour l’honneur de Ton Nom. Que nos souffrances ne soient pas petites à Tes yeux ; que Ta compassion vienne vite à nous au temps de notre détresse.'],
     ['לא למעננו','Non pour nous, mais pour Toi, agis, et ne détruis pas le souvenir de ce qui reste de nous.'],
     ['כי לך','Car nos yeux espèrent en Toi, car Tu es un Dieu et un Roi plein de grâce et de compassion. Souviens-Toi du témoignage que nous disons deux fois par jour, avec amour :'],
     ['שמע ישראל','Écoute, Israël : l’Éternel est notre Dieu, l’Éternel est un.']],si)];
}
