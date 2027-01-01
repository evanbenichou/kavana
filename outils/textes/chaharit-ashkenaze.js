// Cha’harit des jours de semaine, rite ashkénaze
import './corrections.js';
import {ASH,SEF,T,V,R,suite,dire,titre,pose} from './outils.js';
import {INTRO_ACHRE,POTEAH} from './commun.js';
import {TROIS_VERSETS,RAHOUM,ECOUTE,chema,MI_KHAMOKHA,kedouchaFinale,amidaChaharit} from './partages.js';
import {BENI,F,courte,INTRO_PSAUMES,YEHI_KHEVOD,DAVID,MER_FIN,PSAUMES_DU_JOUR,levites,psaumesDuHallel,INTRO_HALLEL} from './matin.js';
import MINHA from './minha-ashkenaze.js';
import {barekhouA,finDeKedoucha} from './arvit-ashkenaze.js';
const X=ASH.Weekday.Shacharit,N=X['Preparatory Prayers'],B=N['Morning Blessings'],P=X['Pesukei Dezimra'],Q=X['Blessings of the Shema'],C=Q.Shema,L=Q['Blessing after Shema'],Y1=Q['First Blessing before Shema'];
const D=X['Post Amidah'].Tachanun,TO=X['Torah Reading']['Reading from Sefer']['Birkat HaTorah'],E=X['Concluding Prayers'],Z=E['Uva Letzion'],J=E['Song of the Day'];
const deMinha=(id)=>MINHA.sections.find((s)=>s.id===id);
const femme=(mot)=>({note:`Une femme dit « ${mot} ».`});
const lj={si:'lundiJeudi'};
const taha=deMinha('tahanoun').blocs,gardien=taha.findIndex((b)=>b.titre==='Gardien d’Israël');
const POUR_NOM='pour l’honneur de Ton Nom';
const REVIENS='Éternel, Dieu d’Israël, reviens de Ta colère ardente et renonce au malheur dont Tu menaces Ton peuple.';
const PAS_OUBLIE='Et malgré tout cela, nous n’avons pas oublié Ton Nom. De grâce, ne nous oublie pas.';
const TRESOR='De grâce, reviens de Ta colère et aie pitié du trésor que Tu as choisi.';

const vehouRahoum=[
 titre('Véhou ra’houm',lj),pose('debout',lj),dire('Le lundi et le jeudi, on ajoute ces longues demandes de pardon.',lj),
 ...V(D['For Monday and Thursday'][1],[RAHOUM,
  'Toi, Éternel, ne nous refuse pas Ta compassion ; que Ta bonté et Ta vérité nous protègent toujours.',['Psalms',106,47],['Psalms',130,3],['Psalms',130,4],
  'Ne nous traite pas selon nos péchés et ne nous rends pas selon nos fautes.',`Si nos fautes témoignent contre nous, Éternel, agis ${POUR_NOM}.`,['Psalms',25,6],
  'Que l’Éternel nous réponde au jour de la détresse, que le Nom du Dieu de Yaakov nous protège.',TROIS_VERSETS[2],
  `Notre Père, notre Roi, accorde-nous Ta grâce et réponds-nous, car nous n’avons pas de mérites ; agis envers nous avec bonté, ${POUR_NOM}.`,
  `Notre Maître, notre Dieu, écoute la voix de nos supplications, souviens-Toi pour nous de l’alliance de nos pères et sauve-nous, ${POUR_NOM}.`,
  'Et maintenant, Seigneur notre Dieu, Toi qui as fait sortir Ton peuple du pays d’Égypte d’une main forte et T’es fait un Nom comme en ce jour, nous avons fauté, nous avons fait le mal.',
  'Seigneur, selon toute Ta justice, que Ta colère et Ta fureur se détournent de Ta ville, Jérusalem, Ta sainte montagne ; car par nos fautes et par celles de nos pères, Jérusalem et Ton peuple sont devenus la honte de nos voisins.',
  'Maintenant, écoute, notre Dieu, la prière de Ton serviteur et ses supplications. Fais briller Ton visage sur Ton sanctuaire dévasté, pour Toi, Seigneur.'],lj),
 ...V(D['For Monday and Thursday'][2],[
  'Tends l’oreille, mon Dieu, et écoute ; ouvre les yeux et vois nos ruines et la ville qui porte Ton Nom. Ce n’est pas pour nos mérites que nous déposons devant Toi nos supplications, mais pour Ta grande compassion.',
  'Seigneur, écoute ! Seigneur, pardonne ! Seigneur, sois attentif et agis, ne tarde pas.','Pour Toi, mon Dieu, car Ta ville et Ton peuple portent Ton Nom.',
  'Notre Père, Père plein de compassion, montre-nous un bon signe et rassemble nos dispersés des quatre coins de la terre.',
  'Que tous les peuples reconnaissent et sachent que Toi, Éternel, Tu es notre Dieu.',
  'Et maintenant, Éternel, Tu es notre Père. Nous sommes l’argile et Tu es notre potier ; nous sommes tous l’œuvre de Tes mains.',
  `Sauve-nous ${POUR_NOM}, notre rocher, notre Roi et notre libérateur.`,
  'Épargne Ton peuple, Éternel, et ne livre pas Ton héritage à la honte et à la domination des nations.','Pourquoi dirait-on parmi les peuples : « Où est leur Dieu ? »',
  'Nous savons que nous avons fauté, et personne ne peut se lever pour nous ; que Ton grand Nom nous assiste au temps de la détresse.',
  `Nous savons que nous n’avons pas de mérites ; agis envers nous avec bonté, ${POUR_NOM}.`,
  `Comme un père a pitié de ses enfants, aie pitié de nous, Éternel, et sauve-nous ${POUR_NOM}.`,
  'Épargne Ton peuple, prends en pitié Ton héritage ; épargne-nous selon Ta grande compassion, accorde-nous Ta grâce et réponds-nous, car à Toi, Éternel, est la justice, Toi qui fais des merveilles à chaque instant.'],lj),
 ...V(D['For Monday and Thursday'][3],[
  `Regarde, aie pitié de Ton peuple, vite, ${POUR_NOM}.`,
  'Dans Ta grande compassion, Éternel notre Dieu, épargne-nous, aie pitié de nous et sauve les brebis de Ton troupeau. Que la colère ne nous domine pas, car nos yeux sont tournés vers Toi.',
  `Sauve-nous ${POUR_NOM} ; aie pitié de nous, pour Ton alliance.`,'Regarde et réponds-nous au temps de la détresse, car à Toi, Éternel, est le salut.',
  'En Toi est notre espoir, Dieu des pardons. Pardonne, Dieu bon qui pardonnes, car Tu es un Dieu et un Roi plein de grâce et de compassion.'],lj),
 ...V(D['For Monday and Thursday'][4],[
  'De grâce, Roi plein de grâce et de compassion, souviens-Toi et regarde l’alliance conclue avec Avraham ; que la ligature du fils unique apparaisse devant Toi, pour Israël.',
  'Notre Père, notre Roi, accorde-nous Ta grâce et réponds-nous, car nous portons Ton grand Nom. Toi qui fais des merveilles à chaque instant, agis envers nous selon Ta bonté.',
  'Toi qui es plein de grâce et de compassion, regarde et réponds-nous au temps de la détresse, car à Toi, Éternel, est le salut.',
  'Notre Père, notre Roi, notre refuge, ne nous traite pas selon le mal de nos actes.',
  'Souviens-Toi, Éternel, de Ta compassion et de Tes bontés ; dans Ta grande bonté, sauve-nous et épargne-nous, car nous n’avons pas d’autre Dieu que Toi, notre rocher.',
  'Ne nous abandonne pas, Éternel notre Dieu, ne T’éloigne pas de nous, car notre âme n’en peut plus de l’épée, de la captivité, de la peste, de l’épidémie, de toute détresse et de tout chagrin.',
  `Délivre-nous, car nous espérons en Toi. Ne nous humilie pas, Éternel notre Dieu ; fais briller Ton visage sur nous, souviens-Toi pour nous de l’alliance de nos pères et sauve-nous, ${POUR_NOM}.`,
  'Vois nos détresses et écoute notre prière, car Tu écoutes la prière de toute bouche.'],lj),
 ...V(D['For Monday and Thursday'][5],[
  'Dieu plein de compassion et de grâce, aie pitié de nous et de toutes Tes œuvres, car nul n’est comme Toi, Éternel notre Dieu.','De grâce, pardonne nos fautes.',
  'Notre Père, notre Roi, notre rocher et notre libérateur, Dieu vivant et éternel, plein de force, fidèle et bon envers toutes Tes œuvres, car Tu es l’Éternel, notre Dieu.',
  `Dieu lent à la colère et plein de compassion, agis envers nous selon Ta grande compassion et sauve-nous, ${POUR_NOM}.`,
  'Écoute, notre Roi, notre prière, et délivre-nous de la main de nos ennemis.','Écoute, notre Roi, notre prière, et délivre-nous de toute détresse et de tout chagrin.',
  'Notre Père, notre Roi, c’est Toi, et nous portons Ton Nom : ne nous laisse pas.',
  'Ne nous délaisse pas, notre Père ; ne nous abandonne pas, notre Créateur ; ne nous oublie pas, Toi qui nous as formés, car Tu es un Dieu et un Roi plein de grâce et de compassion.'],lj),
 ...V(D['For Monday and Thursday'][6],[
  'Nul n’est comme Toi, plein de grâce et de compassion, Éternel notre Dieu. Nul n’est comme Toi, Dieu lent à la colère, plein de bonté et de vérité.',
  'Sauve-nous dans Ta grande compassion ; du fracas et de la colère, délivre-nous.',
  'Souviens-Toi de Tes serviteurs, Avraham, Yits’hak et Yaakov. Ne regarde pas notre obstination, ni notre mal, ni notre faute.',
  'Reviens de Ta colère ardente et renonce au malheur dont Tu menaces Ton peuple. Éloigne de nous la plaie de la mort, car Tu es plein de compassion ; tel est Ton chemin, donner Ta bonté gratuitement, à chaque génération.',
  'Épargne Ton peuple, Éternel, délivre-nous de Ta colère, éloigne de nous l’épidémie et les décrets durs, car Tu es le gardien d’Israël.',
  'À Toi, Seigneur, est la justice, et à nous la honte.','De quoi nous plaindre ? Que dire, de quoi parler, comment nous justifier ?',
  'Examinons nos chemins, sondons-les et revenons à Toi, car Ta droite est tendue pour accueillir ceux qui reviennent.',
  'De grâce, Éternel, sauve-nous !','De grâce, Éternel, donne-nous la réussite !','De grâce, Éternel, réponds-nous le jour où nous T’appelons !',
  'C’est Toi, Éternel, que nous attendons ; c’est Toi, Éternel, que nous espérons ; en Toi, Éternel, nous mettons notre espoir.',
  'Ne garde pas le silence et ne nous laisse pas souffrir, car les nations ont dit : « Leur espoir est perdu. »','Que tout genou et tous ceux qui sont debout se prosternent devant Toi seul.'],lj),
 ...V(D['For Monday and Thursday'][7],[
  'Toi qui ouvres la main au repentir pour accueillir les coupables et les pécheurs, notre âme est bouleversée par la grandeur de notre peine. Ne nous oublie pas pour toujours.',
  'Lève-Toi et sauve-nous, car nous nous réfugions en Toi.',
  'Notre Père, notre Roi, si nous n’avons ni mérites ni bonnes actions, souviens-Toi pour nous de l’alliance de nos pères et de notre témoignage de chaque jour : l’Éternel est un.',
  'Regarde notre misère, car nos douleurs sont nombreuses, et les détresses de notre cœur.',
  'Épargne-nous, Éternel, dans le pays de notre captivité, et ne déverse pas Ta colère sur nous, car nous sommes Ton peuple, les enfants de Ton alliance.',
  'Dieu, regarde : notre honneur est tombé bien bas parmi les nations, et l’on nous tient pour impurs.','Jusqu’à quand Ta force sera-t-elle captive et Ta splendeur aux mains de l’oppresseur ?',
  'Réveille Ta puissance et Ton ardeur contre Tes ennemis. Qu’ils aient honte et qu’ils perdent leur puissance. Que nos souffrances ne soient pas petites à Tes yeux.',
  'Que Ta compassion vienne vite à nous au jour de notre détresse. Si ce n’est pour nous, agis pour Toi, et ne détruis pas le souvenir de ce qui reste de nous.',
  'Accorde Ta grâce au peuple qui proclame Ton unité deux fois par jour, toujours, avec amour, et qui dit :',ECOUTE],lj),
];
const dieuDIsrael=[
 titre('Éternel, D. d’Israël',lj),
 ...V(D['God of Israel'].join(' '),[REVIENS,
  'Regarde du haut du ciel et vois : nous sommes devenus la moquerie et la risée des nations.','On nous a traités comme des moutons menés à l’abattoir, pour nous tuer, nous détruire, nous frapper et nous humilier.',PAS_OUBLIE,REVIENS,
  'Des étrangers disent : « Il n’y a plus ni attente ni espoir. »','Accorde Ta grâce au peuple qui espère en Ton Nom.','Toi qui es pur, rapproche notre salut. Nous sommes épuisés et l’on ne nous a pas laissé de repos.','Que Ta compassion l’emporte sur Ta colère envers nous.',TRESOR,REVIENS,
  'Épargne-nous, Éternel, dans Ta compassion, et ne nous livre pas aux mains des cruels.','Pourquoi les nations diraient-elles : « Où donc est leur Dieu ? » Pour Toi, agis envers nous avec bonté et ne tarde pas.',TRESOR,REVIENS,
  'Écoute notre voix et accorde-nous Ta grâce. Ne nous abandonne pas aux mains de nos ennemis, qui veulent effacer notre nom.','Souviens-Toi de ce que Tu as juré à nos pères : « Je multiplierai vos enfants comme les étoiles du ciel. » Et maintenant, de nombreux que nous étions, nous restons peu.',PAS_OUBLIE,REVIENS,
  `Aide-nous, Dieu de notre salut, pour la gloire de Ton Nom ; sauve-nous et pardonne nos fautes, ${POUR_NOM}.`,REVIENS],lj)];

export default {
 priere:'chaharit',rite:'ashkenaze',titre:'Cha’harit',
 source:'The Metsudah Siddur, Nusach Ashkenaz, Metsudah Publications, 1981 (licence CC-BY), via Sefaria',
 sections:[
 {id:'reveil',titre:'Les bénédictions du matin',he:'ברכות השחר',intro:'Des mots pour remercier de chaque chose retrouvée au réveil. Tu peux les dire chez toi, avant la prière.',blocs:[
  titre('Modé ani'),dire('Au réveil, avant même de te laver les mains.'),
  ...T(N['Modeh Ani'][0],[['מודה אני','Je Te remercie, Roi vivant et éternel,',femme('moda ani')],['שהחזרת','de m’avoir rendu mon âme avec compassion. Ta fidélité est grande.']]),
  titre('Le lavage des mains'),dire('Verse de l’eau avec un récipient, trois fois sur chaque main en alternant. Dis la bénédiction avant de les essuyer.'),
  dire('Aujourd’hui, Ticha Béav : ne mouille que les doigts, sans la paume.',{si:'neufAv'}),
  ...T(N['Netilat Yadayim'][0],[['ברוך אתה',BENI],['אשר קדשנו',F.mains,{cloture:true}]]),
  titre('Achér yatsar'),dire('On la dit aussi dans la journée, après chaque passage aux toilettes.'),
  ...T(N['Asher Yatzar'][0],[
    ['ברוך אתה',BENI],['אשר יצר',F.yatsar],
    ['גלוי','Il est clair et connu devant Ton trône de gloire que si l’une d’elles s’ouvrait ou se bouchait, on ne pourrait pas vivre et se tenir devant Toi, même une seule heure.'],
    ['ברוך אתה',F.yatsarFin,{cloture:true}]]),
  titre('Élohaï néchama'),
  ...T(N['Elokai Neshama'][0],[['אלהי נשמה',F.ame],['אתה בראתה',F.ame2],['ואתה עתיד',F.ame3],['כל זמן',F.ame4,femme('moda ani')],['ברוך אתה',F.ameFin,{cloture:true}]]),
  titre('Merci pour ce nouveau jour'),
  ...courte(B[0],F.coq),...courte(B[1],F.goy),...courte(B[2],F.esclave),...courte(B[3],F.homme,{role:'Un homme'}),
  ...T(B[4].replace(/<small>.*?<\/small>/,' '),[['ברוך אתה',`${BENI} qui m’as faite selon Ta volonté.`,{role:'Une femme'}]]),
  ...courte(B[5],F.aveugles),...courte(B[6],F.nus),...courte(B[7],F.prisonniers),...courte(B[8],F.courbes),...courte(B[9],F.terre),...courte(B[10],F.besoin),...courte(B[11],F.pas),
  ...courte(B[12],F.force),...courte(B[13],F.splendeur),...courte(B[14],F.fatigue),
  ...courte(B[15],'qui retires le sommeil de mes yeux et la somnolence de mes paupières.'),
  ...T(B[16],[
    ['ויהי רצון','Que ce soit Ta volonté, Éternel notre Dieu et Dieu de nos pères, de nous habituer à Ta Torah et de nous attacher à Tes mitsvot.'],
    ['ואל תביאנו','Ne nous conduis ni à la faute, ni à la transgression, ni au péché, ni à l’épreuve, ni à la honte.'],
    ['ואל ישלט','Que le mauvais penchant ne nous domine pas. Éloigne-nous d’un homme mauvais et d’un mauvais ami ; attache-nous au bon penchant et aux bonnes actions, et plie notre volonté à Ton service.'],
    ['ותננו','Fais que, aujourd’hui et chaque jour, nous trouvions grâce, bonté et compassion à Tes yeux et aux yeux de tous ceux qui nous voient, et accorde-nous Tes bienfaits.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui accordes Tes bienfaits à Ton peuple Israël.',{cloture:true}]]),
  ...T(B[17],[
    ['יהי רצון','Que ce soit Ta volonté, Éternel, mon Dieu et Dieu de mes pères, de me protéger, aujourd’hui et chaque jour,'],
    ['מעזי','des insolents et de l’insolence, d’un homme mauvais, d’un mauvais ami, d’un mauvais voisin, d’un accident et de l’accusateur qui détruit,'],
    ['מדין','d’un procès dur et d’un adversaire dur, qu’il soit ou non de l’Alliance.']]),
 ]},
 {id:'torah',pose:'libre',titre:'Les bénédictions de la Torah',he:'ברכות התורה',intro:'On les dit une fois par jour, avant toute étude. Juste après, on étudie déjà quelques lignes.',blocs:[
  ...T(N['Torah Blessings'][0],[['ברוך אתה',BENI],['אשר קדשנו',F.torah,{cloture:true}]]),
  ...T(N['Torah Blessings'][1].replace(/\([^)]*\)/g,' '),[
    ['והערב נא','De grâce, Éternel notre Dieu, rends douces les paroles de Ta Torah dans notre bouche et dans la bouche de Ton peuple, la maison d’Israël,'],
    ['ונהיה','pour que nous, nos enfants et ceux de Ton peuple, la maison d’Israël, nous connaissions tous Ton Nom et étudiions Ta Torah pour elle-même.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui enseignes la Torah à Ton peuple Israël.',{cloture:true}]]),
  ...T(N['Torah Blessings'][2],[['ברוך אתה',`${BENI} ${F.choisis}`],['ברוך אתה',F.donneTorah,{cloture:true}]]),
  titre('La bénédiction des Cohanim (Nombres 6)'),...V(N['Torah Study'][0],suite('Numbers',6,24,26)),
  titre('Quelques lignes d’étude'),
  ...T(N['Torah Study'][2],[
    ['אלו דברים שאין',F.mesure],['אלו דברים',F.fruits],
    ['כבוד אב','honorer son père et sa mère, agir avec bonté, aller tôt à la maison d’étude, matin et soir, accueillir les invités, visiter les malades, aider la mariée, accompagner les morts, prier avec attention,'],
    ['והבאת','ramener la paix entre un homme et son prochain, entre un mari et sa femme ; et l’étude de la Torah les vaut toutes.']]),
 ]},
 {id:'tallit',titre:'Tallit et téfilines',he:'טלית ותפלין',facultatif:'Si tu les portes',intro:'Pour ceux qui les portent, avant de commencer la prière.',blocs:[
  titre('Le tallit'),pose('debout'),...V(N.Tallit[0],suite('Psalms',104,1,2)),
  ...T(N.Tallit[3],[['ברוך אתה',BENI],['אשר קדשנו',F.tallit,{cloture:true}]]),
  dire('Quand le tallit est sur toi.'),...V(N.Tallit[4],suite('Psalms',36,8,11)),
  titre('Les téfilines'),
  dire('Pas de téfilines à Chabbat ni aux fêtes : aujourd’hui, ne les mets pas et ne dis pas leur bénédiction. La suite est pour les jours de semaine.',{si:'sansTefilines'}),
  dire('Pendant ’Hol Hamoed, l’usage change selon les communautés ; en Israël, on ne les met pas.',{si:'holHamoed'}),dire('Le 9 Av, on ne les met qu’à Minha.',{si:'neufAv'}),
  dire('Commence par celle du bras : le bras gauche, ou le droit si tu es gaucher, sur le muscle, tournée vers le cœur. Dis la bénédiction, puis serre la lanière et enroule-la sept fois autour de l’avant-bras.'),
  ...T(N.Tefillin[2],[['ברוך אתה',BENI],['אשר קדשנו',F.tefilines,{cloture:true}]]),
  dire('Sans parler entre les deux, pose celle de la tête au milieu, juste au-dessus du front, à la racine des cheveux. Dis la bénédiction, serre, puis dis « Baroukh chém ».'),
  ...T(N.Tefillin[4],[['ברוך אתה',BENI],['אשר קדשנו','qui nous as sanctifiés par Tes mitsvot et nous as ordonné la mitsva des téfilines.',{cloture:true}]]),
  ...T(N.Tefillin[6],[['ברוך','Béni soit le Nom de Son règne glorieux, à tout jamais.']]),
  dire('En enroulant la lanière autour des doigts.'),
  ...V(N.Tefillin[9],[['Hosea',2,21],['Hosea',2,22]]),
  titre('Les deux passages de la Torah (Exode 13)'),dire('Si le temps te manque, tu peux les lire à la fin.'),
  ...V(N.Tefillin[11],suite('Exodus',13,1,10)),...V(N.Tefillin[12],suite('Exodus',13,11,16)),
 ]},
 {id:'entree',pose:'libre',titre:'Ma tovou et Adon olam',he:'מה טובו',facultatif:true,intro:'En entrant à la synagogue, ou avant de prier chez toi.',blocs:[
  titre('Ma tovou'),
  ...V(N['Ma Tovu'][0],[['Numbers',24,5],['Psalms',5,8],['Psalms',26,8],'Et moi, je me prosternerai, je m’inclinerai et je plierai le genou devant l’Éternel, qui m’a fait.',['Psalms',69,14]]),
  titre('Adon olam'),
  ...N['Adon Olam'].flatMap((t,i)=>V(t,[['Maître du monde, qui régnait avant que rien ne soit créé :','quand tout fut fait selon Sa volonté, alors Son Nom fut proclamé Roi.','Et quand tout aura pris fin, Lui seul, redoutable, régnera.','Il était, Il est, et Il sera, dans la splendeur.','Il est un, et il n’y en a pas de second à Lui comparer ou à Lui associer.','Sans commencement et sans fin, à Lui sont la force et le pouvoir.','Il est mon Dieu, mon libérateur vivant, le rocher de ma peine au temps de la détresse.','Il est mon étendard et mon refuge, la part de ma coupe le jour où j’appelle.','Dans Sa main, je remets mon âme, quand je dors et quand je m’éveille,','et avec mon âme, mon corps : l’Éternel est avec moi, je n’ai pas peur.'][i]])),
 ]},
 {id:'korbanot',pose:'libre',titre:'L’offrande du matin',he:'קרבנות',facultatif:true,intro:'Au Temple, la journée commençait par une offrande. On en lit le récit. Si le temps te manque, passe à Baroukh chéamar.',blocs:[
  titre('L’offrande de chaque jour (Nombres 28)'),
  ...V(N.Korbanot['Korban HaTamid'][2],suite('Numbers',28,1,8)),...V(N.Korbanot['Korban HaTamid'][3],[['Leviticus',1,11]]),
  ...T(N.Korbanot['Korban HaTamid'][4],[['יהי רצון','Que ce soit Ta volonté, Éternel notre Dieu et Dieu de nos pères, que cette lecture compte et soit reçue devant Toi comme si nous avions apporté l’offrande en son temps et à sa place.']]),
 ]},
 {id:'baroukh-cheamar',titre:'Baroukh chéamar',he:'ברוך שאמר',intro:'La bénédiction qui ouvre les Pessouké dézimra, les versets de louange.',blocs:[
  titre('Psaume 30'),...V(P['Introductory Psalm'][1],suite('Psalms',30,1,13)),
  titre('Baroukh chéamar'),pose('debout'),dire('À partir d’ici, on ne parle plus jusqu’à la fin de l’Amida.'),
  ...T(P['Barukh She\'amar'][1],[
    ['ברוך שאמר','Béni soit Celui qui a parlé, et le monde fut. Béni soit-Il. Béni soit l’auteur du commencement. Béni soit Celui qui dit et qui fait. Béni soit Celui qui décide et accomplit.'],
    ['ברוך מרחם','Béni soit Celui qui a pitié de la terre. Béni soit Celui qui a pitié des créatures. Béni soit Celui qui récompense ceux qui Le craignent.'],
    ['ברוך חי','Béni soit Celui qui vit à jamais et existe pour l’éternité. Béni soit Celui qui libère et qui sauve. Béni soit Son Nom.'],
    ['ברוך אתה',`${BENI} Dieu, Père plein de compassion, loué par la bouche de Ton peuple, célébré par la langue de Tes fidèles et de Tes serviteurs, et par les chants de David, Ton serviteur.`],
    ['נהללך','Nous Te louerons, Éternel notre Dieu. Par des louanges et des mélodies,'],
    ['נגדלך','nous dirons Ta grandeur, nous T’honorerons, nous Te célébrerons, nous rappellerons Ton Nom et nous Te reconnaîtrons pour Roi, notre Roi, notre Dieu,'],
    ['יחיד','unique, vie des mondes, Roi loué et célébré, dont le grand Nom est à jamais.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, Roi loué par des louanges.',{cloture:true}]]),
 ]},
 {id:'hodou',pose:'asseoir',titre:'Hodou et Yéhi khévod',he:'הודו',intro:'Des versets de remerciement, pris dans les Chroniques et les Psaumes.',blocs:[
  ...V(P.Hodu[0],suite('I_Chronicles',16,8,26)),...V(P.Hodu[1],[...suite('I_Chronicles',16,27,36),['Psalms',99,5],['Psalms',99,9]]),
  ...V(P.Hodu[2],[RAHOUM,['Psalms',40,12],['Psalms',25,6],['Psalms',68,35],['Psalms',68,36],['Psalms',94,1],['Psalms',94,2],['Psalms',3,9],...TROIS_VERSETS]),
  ...V(P.Hodu[3],[['Psalms',28,9],['Psalms',33,20],['Psalms',33,21],['Psalms',33,22],['Psalms',85,8],['Psalms',44,27],['Psalms',81,11],['Psalms',144,15],['Psalms',13,6]]),
  titre('Psaume 100',{si:'!sansLetoda'}),...V(P['Mizmor Letoda'][1].replace(/<small>\(.*?\)<\/small>|\(.*?\)/g,' '),suite('Psalms',100,1,5),{si:'!sansLetoda'}),
  titre('Yéhi khévod'),...V(P['Yehi Chevod'][1],YEHI_KHEVOD([RAHOUM,TROIS_VERSETS[2]])),
 ]},
 {id:'achre',pose:'assis',titre:'Achré',he:'אשרי',intro:INTRO_ACHRE,blocs:V(P.Ashrei[1],[['Psalms',84,5],['Psalms',144,15],...suite('Psalms',145,1,21),['Psalms',115,18]]),avant:{16:dire(`${POTEAH.ashkenaze} Si tu portes tes téfilines, beaucoup les touchent à ce moment.`)}},
 {id:'psaumes',pose:'assis',titre:'Les psaumes de louange',he:'הללויה',intro:INTRO_PSAUMES,blocs:[
  ...[[146,10],[147,20],[148,14],[149,9]].flatMap(([n,v])=>[titre(`Psaume ${n}`),...V(P[`Psalm ${n}`][0],suite('Psalms',n,1,v))]),
  titre('Psaume 150'),...V(P['Psalm 150'][0],[...suite('Psalms',150,1,6),['Psalms',150,6]]),
  ...V(P['Closing Verses'][1],[['Psalms',89,53],['Psalms',135,21],['Psalms',72,18],['Psalms',72,19]]),
 ]},
 {id:'chant-mer',pose:'debout',titre:'Le chant de la mer',he:'אז ישיר',intro:'David remercie l’Éternel, puis Israël chante après la traversée de la mer.',blocs:[
  titre('Vayvarekh David'),
  ...V(P['Vayevarech David'][2],DAVID.slice(0,4)).map((b)=>(b.mots[0].c==='והעשר'?{...b,note:'Beaucoup mettent ici une pièce à la tsédaka.'}:b)),
  ...T(P['Ata Hu'].join(' '),[['אתה הוא יהוה לבדך',R('Nehemiah',9,6)],['אתה הוא יהוה האלהים',R('Nehemiah',9,7)],['ומצאת',R('Nehemiah',9,8)],['ותרא',R('Nehemiah',9,9)],['ותתן',R('Nehemiah',9,10)],['והים',R('Nehemiah',9,11)]]),
  titre('Az yachir (Exode 14 et 15)'),
  ...V(P['Az Yashir'][1],suite('Exodus',14,30,31)),
  ...V(P['Az Yashir'][2],[...suite('Exodus',15,1,18),R('Exodus',15,18).replace(/\s*»$/,''),'Le règne de l’Éternel est établi à tout jamais.',['Exodus',15,19],...MER_FIN]),
 ]},
 {id:'yichtabah',pose:'debout',titre:'Yichtaba’h',he:'ישתבח',intro:'La bénédiction qui ferme les Pessouké dézimra.',blocs:[
  ...T(P.Yishtabach[0],[
    ['ישתבח','Que Ton Nom soit loué à jamais, notre Roi, Dieu, Roi grand et saint, dans le ciel et sur la terre.'],
    ['כי לך','Car c’est à Toi, Éternel notre Dieu et Dieu de nos pères, que reviennent'],
    ['שיר','le chant et la louange, le Hallel et la mélodie, la force et le pouvoir, la victoire, la grandeur et la puissance, la gloire et la splendeur, la sainteté et la royauté,'],
    ['ברכות','les bénédictions et les remerciements, dès maintenant et à jamais.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, Dieu, Roi grand par les louanges, Dieu des remerciements, Maître des merveilles, qui choisis les chants et les mélodies, Roi, Dieu, vie des mondes.',{cloture:true}]]),
  titre('Psaume 130',{si:'techouva'}),...V(P['Psalm 130'][1],suite('Psalms',130,1,8),{si:'techouva',ajout:'techouva'}),
 ]},
 deMinha('hatsi-kaddich'),
 {id:'barekhou',pose:'debout',titre:'Barékhou',he:'ברכו',si:'minyan',intro:'L’appel à la prière.',blocs:barekhouA(Q.Barchu[2],Q.Barchu[4])},
 {id:'chema',pose:'assis',titre:'Le Chéma et ses bénédictions',he:'קריאת שמע',intro:'Deux bénédictions, les trois passages du Chéma, puis la bénédiction de la délivrance.',blocs:[
  titre('Celui qui crée la lumière'),
  ...T(Y1[0],[['ברוך אתה',BENI],['יוצר אור','qui formes la lumière et crées l’obscurité, qui fais la paix et crées toutes choses.']]),
  ...T(Y1[1],[
    ['המאיר','Avec compassion, Tu éclaires la terre et ceux qui l’habitent. Dans Ta bonté, Tu renouvelles chaque jour, toujours, l’œuvre du commencement.'],
    ['מה רבו','Que Tes œuvres sont nombreuses, Éternel ! Tu les as toutes faites avec sagesse ; la terre est remplie de Tes créations.'],
    ['המלך','Roi, seul élevé depuis toujours, loué, célébré et honoré depuis les premiers jours du monde,'],
    ['אלהי עולם','Dieu éternel, dans Ta grande compassion, aie pitié de nous : Maître de notre force, rocher qui nous protège, bouclier de notre salut, notre refuge.'],
    ['אל ברוך','Dieu béni, grand par la connaissance, Tu as préparé et créé l’éclat du soleil. Dans Ta bonté, Tu as formé la gloire pour Ton Nom et placé des lumières autour de Ta puissance.'],
    ['פנות','Les chefs de Tes armées sont des êtres saints, qui élèvent le Tout-Puissant et racontent sans cesse la gloire de Dieu et Sa sainteté.'],
    ['תתברך','Sois béni, Éternel notre Dieu, pour l’œuvre magnifique de Tes mains et pour les lumières que Tu as faites : elles Te célèbrent. Sélah.']]),
  ...T(Y1[2],[
    ['תתברך','Sois béni, notre rocher, notre Roi et notre libérateur, Créateur des êtres saints. Que Ton Nom soit loué à jamais, notre Roi, qui formes les anges,'],
    ['ואשר','Tes serviteurs, qui se tiennent tous au sommet du monde et font entendre ensemble, avec crainte, d’une seule voix, les paroles du Dieu vivant, Roi du monde.'],
    ['כלם אהובים','Tous sont aimés, tous sont purs, tous sont puissants, et tous accomplissent avec crainte et respect la volonté de leur Maître.'],
    ['וכלם פותחים','Tous ouvrent la bouche avec sainteté et pureté, avec des chants et des mélodies. Ils bénissent, louent, célèbrent, révèrent, sanctifient et couronnent']]),
  ...T(Y1[3],[
    ['את שם','le Nom de Dieu, le Roi grand, puissant et redoutable. Il est saint.'],
    ['וכלם מקבלים','Tous acceptent les uns des autres le joug du règne des cieux, et se donnent l’un à l’autre la permission de sanctifier Celui qui les a formés, dans le calme,'],
    ['בשפה','d’une parole claire et d’une douce mélodie. Tous ensemble, ils proclament la sainteté et disent avec respect :']]),
  ...T(Y1[4],[['קדוש קדוש','Saint, saint, saint est l’Éternel des armées ! Toute la terre est pleine de Sa gloire.']]),
  ...T(Y1[5],[['והאופנים','Les Ofanim et les saintes ’Hayot, dans un grand fracas, s’élèvent face aux Séraphins. Face à eux, ils louent et disent :']]),
  ...T(Y1[6],[['ברוך כבוד','Bénie soit la gloire de l’Éternel depuis Sa demeure.']]),
  ...T(Y1[7],[
    ['לאל ברוך','Au Dieu béni, ils offrent de douces mélodies ; au Roi, Dieu vivant et éternel, ils disent des chants et font entendre des louanges,'],
    ['כי הוא','car Lui seul accomplit des exploits, fait du nouveau, mène les combats, sème la justice, fait fleurir le salut et crée les guérisons. Il est redoutable et digne de louanges, Maître des merveilles.'],
    ['המחדש','Dans Sa bonté, Il renouvelle chaque jour, toujours, l’œuvre du commencement, comme il est dit : « Il a fait les grands luminaires, car Sa bonté est éternelle. »'],
    ['אור חדש','Fais briller une lumière nouvelle sur Sion, et que nous ayons tous bientôt le bonheur de sa clarté.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui formes les lumières.',{cloture:true}]]),
  titre('L’amour de D. pour Israël'),
  ...T(Q['Second Blessing before Shema'][0],[
    ['אהבה רבה','D’un grand amour, Tu nous as aimés, Éternel notre Dieu ; Tu nous as témoigné une compassion grande et immense.'],
    ['אבינו מלכנו','Notre Père, notre Roi, pour nos pères, qui ont eu confiance en Toi et à qui Tu as appris des lois de vie,'],
    ['כן','accorde-nous la même grâce et enseigne-nous.'],
    ['אבינו האב','Notre Père, Père plein de compassion, Toi qui as pitié, aie pitié de nous,'],
    ['ותן','et mets dans notre cœur de comprendre, de saisir, d’écouter, d’apprendre et d’enseigner, de garder, d’accomplir et de faire vivre toutes les paroles de Ta Torah, avec amour.'],
    ['והאר','Éclaire nos yeux par Ta Torah, attache notre cœur à Tes mitsvot et unis notre cœur dans l’amour et la crainte de Ton Nom.'],
    ['ולא נבוש','Que nous n’ayons jamais honte, car nous avons confiance en Ton saint Nom, grand et redoutable. Nous nous réjouirons, heureux de Ton salut.'],
    ['והביאנו','Ramène-nous en paix des quatre coins de la terre et conduis-nous, la tête haute, vers notre terre,',{note:'Rassemble les quatre coins de ton tsitsit dans la main gauche.'}],
    ['כי אל','car Tu es un Dieu qui accomplit le salut. Tu nous as choisis parmi tous les peuples et toutes les langues,'],
    ['וקרבתנו','et Tu nous as rapprochés de Ton grand Nom, Sélah, en vérité, pour Te remercier et proclamer Ton unité avec amour.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui choisis Ton peuple Israël avec amour.',{cloture:true}]]),
  titre('Chéma Israël'),
  ...T(C[1],[['אל מלך','Dieu, Roi fidèle.',{si:'!minyan',note:'Seulement sans minyan.'}]]),
  ...chema({ecoute:C[2],baroukh:C[4],aimer:C[5],ecouter:C[6],tsitsit:C[7],voix:'ashkenaze',gestes:true}),
  ...T(C[9],[['אמת','C’est vrai,']]),...T(C[11],[['יהוה אלהיכם','L’Éternel, votre Dieu, est vérité.',{si:'minyan',role:'Officiant'}]]),
  titre('La délivrance'),
  ...T(L[1],[
    ['ויציב','et solide, sûr, durable, droit, fidèle, aimé, cher, désiré, agréable, redoutable, puissant, juste, accepté, bon et beau : voilà ce qu’est cette parole pour nous, à tout jamais.'],
    ['אמת אלהי','C’est vrai : le Dieu du monde est notre Roi, le rocher de Yaakov est le bouclier de notre salut. De génération en génération, Il demeure, Son Nom demeure, Son trône est solide, Son règne et Sa fidélité demeurent à jamais.'],
    ['ודבריו','Ses paroles sont vivantes et durables, fidèles et désirables, à jamais et pour toujours,',{note:'À « laad », embrasse tes tsitsit, puis lâche-les.'}],
    ['על אבותינו','pour nos pères et pour nous, pour nos enfants, pour nos générations et pour toutes les générations d’Israël, Tes serviteurs.']]),
  ...T(L[2],[
    ['על הראשונים','Pour les premiers comme pour les derniers, c’est une parole bonne et durable, à tout jamais, vraie et sûre, une loi qui ne passera pas.'],
    ['אמת שאתה','C’est vrai : Tu es l’Éternel, notre Dieu et le Dieu de nos pères, notre Roi et le Roi de nos pères, notre libérateur et le libérateur de nos pères,'],
    ['יוצרנו','Celui qui nous a formés, le rocher de notre salut, qui nous libère et nous sauve : tel est Ton Nom depuis toujours. Il n’y a pas d’autre Dieu que Toi.']]),
  ...T(L[3],[
    ['עזרת','L’aide de nos pères, c’est Toi, depuis toujours, bouclier et sauveur pour leurs enfants après eux, à chaque génération.'],
    ['ברום','Ta demeure est au sommet du monde, et Tes jugements et Ta justice vont jusqu’au bout de la terre.'],
    ['אשרי איש','Heureux l’homme qui écoute Tes mitsvot et garde Ta Torah et Ta parole dans son cœur.'],
    ['אמת אתה הוא אדון','C’est vrai : Tu es le Maître de Ton peuple et un Roi puissant pour défendre sa cause.'],
    ['אמת אתה הוא ראשון','C’est vrai : Tu es le premier et Tu es le dernier, et sans Toi nous n’avons ni roi, ni libérateur, ni sauveur.'],
    ['ממצרים','Tu nous as délivrés d’Égypte, Éternel notre Dieu, et Tu nous as libérés de la maison d’esclavage.'],
    ['כל בכוריהם','Tu as fait mourir tous leurs premiers-nés et délivré Ton premier-né. Tu as fendu la mer des Joncs, englouti les orgueilleux et fait passer Tes bien-aimés. Les eaux ont recouvert leurs oppresseurs ; il n’en est pas resté un seul.'],
    ['על זאת','Pour cela, les bien-aimés ont loué et exalté Dieu. Ils ont offert des mélodies, des chants et des louanges, des bénédictions et des remerciements au Roi, Dieu vivant et éternel.'],
    ['רם ונשא','Haut et élevé, grand et redoutable, Il abaisse les orgueilleux et relève les humbles. Il fait sortir les prisonniers, libère les humbles, aide les pauvres et répond à Son peuple quand il crie vers Lui.']]),
  pose('debout'),dire('L’Amida commence juste après cette bénédiction, sans s’interrompre.'),
  ...T(L[4],[['תהלות','Louanges au Dieu très haut ; béni soit-Il, et béni. Moché et les enfants d’Israël Te chantèrent un chant, avec une grande joie, et tous dirent :']]),
  ...T(L[5],[['מי כמכה',MI_KHAMOKHA]]),
  ...T(L[6],[['שירה חדשה','Les délivrés ont loué Ton Nom par un chant nouveau, au bord de la mer. Tous ensemble, ils T’ont remercié et reconnu pour Roi, et ils ont dit :']]),
  ...T(L[7],[['יהוה ימלך','« L’Éternel régnera à tout jamais. »']]),
  ...T(L[8],[
    ['צור ישראל','Rocher d’Israël, lève-Toi à l’aide d’Israël et libère Yéhouda et Israël, comme Tu l’as promis.'],
    ['גאלנו','« Notre libérateur, l’Éternel des armées est Son Nom, le Saint d’Israël. »'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui as délivré Israël.',{cloture:true}]]),
 ]},
 {...deMinha('amida'),blocs:amidaChaharit(deMinha('amida').blocs,{simChalom:true,cohanim:[
   titre('La bénédiction des Cohanim',{si:'minyan'}),dire('Pendant la répétition. L’officiant dit ce passage et on répond « Kén yéhi ratson ».',{si:'minyan'}),
   ...T(X.Amidah['Birkat Kohanim'][2],[['אלהינו','Notre Dieu et Dieu de nos pères, bénis-nous par la triple bénédiction de la Torah, écrite par Moché, Ton serviteur, et dite par Aharon et ses fils, les Cohanim, Ton peuple saint, comme il est dit :',{role:'Officiant'}]],{si:'minyan'}),
   ...[24,25,26].flatMap((v,i)=>V(X.Amidah['Birkat Kohanim'][3+i],[['Numbers',6,v]],{si:'minyan',role:'Officiant',rep:'Kén yéhi ratson'})),
 ]})},
 deMinha('avinou'),
 {id:'hallel',pose:'debout',titre:'Hallel',he:'הלל',si:'hallel',intro:INTRO_HALLEL,sansMarques:true,blocs:[
  // Le Hallel manque dans la source ashkénaze : psaumes pris dans l'autre siddour, bénédictions vérifiées dans la Haggada
  ...T('בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְרֹא אֶת הַהַלֵּל:',[['ברוך אתה',BENI],['אשר קדשנו','qui nous as sanctifiés par Tes mitsvot et nous as ordonné de dire le Hallel.',{cloture:true}]]),
  dire('Aujourd’hui, le Hallel est abrégé : deux passages ne se disent pas.',{si:'!hallelEntier'}),
  ...psaumesDuHallel(SEF['Rosh Hodesh'].Hallel),
  ...T('יְהַלְלוּךָ יְהֹוָה אֱלֹהֵינוּ כָּל מַעֲשֶׂיךָ, וַחֲסִידֶיךָ צַדִּיקִים עוֹשֵׂי רְצוֹנֶךָ, וְכָל עַמְּךָ בֵּית יִשְׂרָאֵל בְּרִנָּה יוֹדוּ וִיבָרְכוּ, וִישַׁבְּחוּ וִיפָאֲרוּ, וִירוֹמְמוּ וְיַעֲרִיצוּ, וְיַקְדִּישׁוּ וְיַמְלִיכוּ, אֶת שִׁמְךָ מַלְכֵּנוּ. כִּי לְךָ טוֹב לְהוֹדוֹת וּלְשִׁמְךָ נָאֶה לְזַמֵּר, כִּי מֵעוֹלָם וְעַד עוֹלָם אַתָּה אֵל. בָּרוּךְ אַתָּה יְהֹוָה, מֶלֶךְ מְהֻלָּל בַּתִּשְׁבָּחוֹת:',[
    ['יהללוך','Que toutes Tes œuvres Te louent, Éternel notre Dieu. Tes fidèles, les justes qui font Ta volonté, et tout Ton peuple, la maison d’Israël,'],
    ['ברנה','avec joie, remercieront, béniront, loueront, célébreront, exalteront, révéreront, sanctifieront et couronneront Ton Nom, notre Roi,'],
    ['כי לך','car il est bon de Te remercier et beau de chanter Ton Nom ; de toujours à toujours, Tu es Dieu.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, Roi loué par des louanges.',{cloture:true}]]),
 ]},
 {...deMinha('tahanoun'),pose:undefined,intro:'On demande pardon. Dans une pièce où se trouve un séfer Torah, on pose la tête sur le bras : le droit si les téfilines sont à gauche, sinon le gauche.',blocs:[...vehouRahoum,titre('Néfilat apayim',lj),pose('assis'),...taha.slice(0,gardien),...dieuDIsrael,...taha.slice(gardien)]},
 {...deMinha('hatsi-kaddich'),id:'hatsi-kaddich-2'},
 {id:'lecture-torah',titre:'La lecture de la Torah',he:'קריאת התורה',si:'minyan+lectureTorah',intro:'Aujourd’hui, on lit la Torah à la synagogue. Voici ce que dit la personne appelée. Le texte de la lecture n’est pas encore dans l’appli.',blocs:[
  ...T(TO[1],[['ברכו','Bénissez l’Éternel, qui est béni.',{role:'La personne appelée'}]]),
  ...T(TO[3],[['ברוך','Béni soit l’Éternel, qui est béni, à tout jamais.',{role:'Tous, puis la personne appelée'}]]),
  titre('Avant la lecture'),...T(TO[5],[['ברוך אתה',`${BENI} ${F.choisis}`],['ברוך אתה',F.donneTorah,{cloture:true,rep:'Amén'}]]),
  titre('Après la lecture'),...T(TO[7],[['ברוך אתה',`${BENI} qui nous as donné une Torah de vérité et as planté en nous la vie éternelle.`],['ברוך אתה',F.donneTorah,{cloture:true,rep:'Amén'}]]),
 ]},
 {id:'ouva-letsion',pose:'assis',titre:'Achré et Ouva létsion',he:'ובא לציון',intro:'Encore une fois Achré, puis des versets d’espoir et de sainteté.',blocs:[
  titre('Achré'),...V(E.Ashrei[0],[['Psalms',84,5],['Psalms',144,15],...suite('Psalms',145,1,21),['Psalms',115,18]]),
  titre('Psaume 20',{si:'lamnatseah'}),...V(E['Lamenatze\'ach'][1],suite('Psalms',20,1,10),{si:'lamnatseah'}),
  titre('Ouva létsion'),
  ...T(Z[1],[
    ['ובא לציון','Un libérateur viendra pour Sion, et pour ceux de Yaakov qui reviennent de leurs fautes, dit l’Éternel.'],
    ['ואני','« Et Moi, voici Mon alliance avec eux, dit l’Éternel : Mon esprit qui est sur toi, et Mes paroles que J’ai mises dans ta bouche,'],
    ['לא ימושו','ne quitteront ni ta bouche, ni celle de tes enfants, ni celle des enfants de tes enfants, dit l’Éternel, dès maintenant et à jamais. »']]),
  ...kedouchaFinale(Z.slice(2,9).join(' ')),...finDeKedoucha(Z[9],Z[10]),
  dire('Si tu es pressé, tu peux enlever tes téfilines à partir d’ici. Beaucoup les gardent jusqu’à la fin.',{si:'tefilines+!minyan'}),
 ],avant:{16:dire(POTEAH.ashkenaze)}},
 deMinha('kaddich-chalem'),
 deMinha('alenou'),
 deMinha('kaddich-yatom'),
 {id:'psaume-du-jour',pose:'libre',titre:'Le psaume du jour',he:'שיר של יום',intro:'Au Temple, les Lévites chantaient un psaume différent chaque jour de la semaine.',blocs:[
  ...PSAUMES_DU_JOUR.flatMap(([n,a,b],i)=>[
    titre(`Psaume ${n}`,{si:`jour${i}`}),
    ...T(J[2+3*i],[['היום',levites(i)]],{si:`jour${i}`}),
    ...V(J[3+3*i],[...suite('Psalms',n,a,b),...(i===3?suite('Psalms',95,1,3):[])],{si:`jour${i}`})]),
  titre('Psaume 104, pour Roch ’Hodech',{si:'rochHodech'}),...V(E['Barchi Nafshi'].slice(1,8).join(' '),suite('Psalms',104,1,35),{si:'rochHodech'}),
 ]},
 {id:'ledavid',pose:'libre',titre:'Psaume 27',he:'לדוד יהוה אורי',si:'ledavid',facultatif:'Selon ta communauté',intro:'De Roch ’Hodech Eloul à la fin de Souccot, beaucoup de communautés ajoutent ce psaume.',blocs:V(E.LeDavid[1],suite('Psalms',27,1,14))},
 ]};
