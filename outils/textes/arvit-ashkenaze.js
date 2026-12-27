// Arvit des jours de semaine, rite ashkénaze
import './corrections.js';
import {ASH,T,V,suite,dire,titre,sansConsignes} from './outils.js';
import {TROIS_VERSETS,RAHOUM,chema,MI_KHAMOKHA,kedouchaFinale,compteDeLOmer,BENEDICTION_OMER,OMER_SUITE,PSAUME_67,anaBekoah,INTRO_OMER,AIDE_OMER,amidaArvit} from './partages.js';
import MINHA from './minha-ashkenaze.js';
const M=ASH.Weekday.Maariv,Q=M['Blessings of the Shema'],C=Q.Shema,G=M['Additions for Motza\'ei Shabbat']['Viyehi Noam'],O=M['Sefirat HaOmer'];
const deMinha=(id)=>MINHA.sections.find((s)=>s.id===id);
const motsae={si:'motsae',ajout:'motsae'};
export const barekhouA=(officiant,tous)=>[
  ...T(officiant,[['ברכו','Bénissez l’Éternel, qui est béni.',{role:'Officiant'}]]),
  ...T(tous,[['ברוך','Béni soit l’Éternel, qui est béni, à tout jamais.',{role:'Tous, puis l’officiant'}]])];
export const finDeKedoucha=(a,b)=>[
  ...T(a,[
    ['ברוך הוא','Béni soit notre Dieu, qui nous a créés pour Sa gloire, nous a séparés de ceux qui s’égarent, nous a donné une Torah de vérité et a planté en nous la vie éternelle.'],
    ['הוא יפתח','Qu’Il ouvre notre cœur à Sa Torah, qu’Il y mette l’amour et la crainte de Lui, pour accomplir Sa volonté et Le servir d’un cœur entier,'],
    ['למען','afin que nous ne peinions pas pour rien et que nous n’enfantions pas pour le malheur.']]),
  ...T(b,[
    ['יהי רצון','Que ce soit Ta volonté, Éternel notre Dieu et Dieu de nos pères, que nous gardions Tes lois dans ce monde,'],
    ['ונזכה','et que nous méritions de vivre, de voir et de recevoir le bien et la bénédiction, au temps du Messie et pour la vie du monde à venir,'],
    ['למען יזמרך','afin que mon âme Te chante et ne se taise pas. Éternel, mon Dieu, je Te remercierai toujours.'],
    ['ברוך הגבר','Béni soit l’homme qui a confiance en l’Éternel et dont l’Éternel est l’appui.'],
    ['בטחו','Ayez confiance en l’Éternel à tout jamais, car l’Éternel est le rocher des mondes.'],
    ['ויבטחו','Ceux qui connaissent Ton Nom ont confiance en Toi, car Tu n’abandonnes pas ceux qui Te cherchent, Éternel.'],
    ['יהוה חפץ','L’Éternel a voulu, pour Sa justice, rendre la Torah grande et belle.']])];

export default {
 priere:'arvit',rite:'ashkenaze',titre:'Arvit',
 source:'The Metsudah Siddur, Nusach Ashkenaz, Metsudah Publications, 1981 (licence CC-BY), via Sefaria',
 sections:[
 {id:'barekhou',titre:'Barékhou',he:'ברכו',intro:'Deux versets, puis, avec un minyan, l’appel à la prière.',blocs:[
  ...T(M['Vehu Rachum'][1],[['והוא רחום',RAHOUM],['יהוה הושיעה',TROIS_VERSETS[2]]]),
  ...barekhouA(M.Barchu[1],M.Barchu[3]).map((b)=>({...b,si:'minyan'}))]},
 {id:'chema',pose:'assis',titre:'Le Chéma et ses bénédictions',he:'קריאת שמע',intro:'Deux bénédictions, les trois passages du Chéma, puis deux bénédictions.',blocs:[
  titre('Celui qui fait venir le soir'),
  ...T(Q['First Blessing before Shema'][0],[
    ['ברוך אתה','Béni sois-Tu, Éternel, notre Dieu, Roi du monde,'],
    ['אשר בדברו','qui, par Ta parole, amènes le soir. Avec sagesse, Tu ouvres les portes du ciel ; avec intelligence, Tu changes les heures et Tu fais alterner les saisons,'],
    ['ומסדר','et Tu ranges les étoiles à leur poste dans le ciel, selon Ta volonté.'],
    ['בורא','Tu crées le jour et la nuit. Tu fais reculer la lumière devant l’obscurité et l’obscurité devant la lumière.'],
    ['ומעביר','Tu fais passer le jour et venir la nuit, et Tu sépares le jour de la nuit. « Éternel des armées » est Ton Nom.'],
    ['אל חי','Que Dieu, vivant et éternel, règne toujours sur nous, à tout jamais.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui fais venir le soir.',{cloture:true}]]),
  titre('L’amour de D. pour Israël'),
  ...T(Q['Second Blessing before Shema'][0],[
    ['אהבת עולם','D’un amour éternel, Tu as aimé la maison d’Israël, Ton peuple. Tu nous as enseigné la Torah et les mitsvot, les lois et les règles.'],
    ['על כן','C’est pourquoi, Éternel notre Dieu, en nous couchant et en nous levant, nous parlerons de Tes lois,'],
    ['ונשמח','et nous trouverons notre joie dans les paroles de Ta Torah et dans Tes mitsvot, à jamais,'],
    ['כי הם','car elles sont notre vie et la longueur de nos jours, et nous y penserons jour et nuit.'],
    ['ואהבתך','N’éloigne jamais Ton amour de nous.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui aimes Ton peuple Israël.',{cloture:true}]]),
  titre('Chéma Israël'),
  ...T(C[1],[['אל מלך','Dieu, Roi fidèle.',{si:'!minyan',note:'Seulement sans minyan.'}]]),
  ...chema({ecoute:C[2],baroukh:C[4],aimer:C[5],ecouter:C[6],tsitsit:C[7],voix:'ashkenaze'}),
  ...T(C[9],[['אמת','C’est vrai,']]),
  ...T(C[11],[['יהוה אלהיכם','L’Éternel, votre Dieu, est vérité.',{si:'minyan',role:'Officiant'}]]),
  titre('La délivrance'),
  ...T(Q['First Blessing after Shema'][1],[
    ['ואמונה','et sûr, tout cela est établi pour nous : Il est l’Éternel, notre Dieu, il n’y en a pas d’autre, et nous, Israël, nous sommes Son peuple.'],
    ['הפודנו','Il nous libère de la main des rois. Il est notre Roi, qui nous délivre de la poigne de tous les tyrans,'],
    ['האל הנפרע','le Dieu qui nous rend justice face à nos oppresseurs et fait payer leurs actes à tous les ennemis de notre vie.'],
    ['העשה גדולות','Il fait de grandes choses, impossibles à sonder, et des merveilles sans nombre.'],
    ['השם נפשנו','Il garde notre âme en vie et n’a pas laissé nos pieds chanceler.'],
    ['המדריכנו','Il nous a fait marcher sur les hauteurs de nos ennemis et nous a relevés au-dessus de tous ceux qui nous haïssent.'],
    ['העשה לנו','Il a fait pour nous des miracles et nous a rendu justice contre Pharaon, par des signes et des prodiges, sur la terre des fils de ’Ham.'],
    ['המכה','Il a frappé dans Sa colère tous les premiers-nés d’Égypte et a fait sortir Israël, Son peuple, du milieu d’eux, pour une liberté éternelle.'],
    ['המעביר','Il a fait passer Ses enfants entre les murs de la mer des Joncs et a englouti dans les profondeurs ceux qui les poursuivaient et les haïssaient.'],
    ['וראו','Ses enfants ont vu Sa puissance. Ils ont loué et remercié Son Nom, et ont accepté de bon cœur Son règne sur eux.'],
    ['משה','Moché et les enfants d’Israël Te chantèrent un chant, avec une grande joie, et tous dirent :']]),
  ...T(Q['First Blessing after Shema'][2],[
    ['מי כמכה',MI_KHAMOKHA],
    ['מלכותך','Tes enfants ont vu Ton règne quand Tu as fendu la mer devant Moché. « C’est mon Dieu ! », ont-ils répondu, et ils ont dit :']]),
  ...T(Q['First Blessing after Shema'][3],[
    ['יהוה ימלך','« L’Éternel régnera à tout jamais. »'],
    ['ונאמר','Et il est dit : « Car l’Éternel a libéré Yaakov et l’a délivré d’une main plus forte que la sienne. »'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui as délivré Israël.',{cloture:true}]]),
  titre('La protection de la nuit'),
  ...T(Q['Second Blessing after Shema'][1],[
    ['השכיבנו','Fais, Éternel notre Dieu, que nous nous couchions en paix, et que nous nous relevions, notre Roi, pour la vie.'],
    ['ופרוש','Étends sur nous l’abri de Ta paix. Guide-nous par un bon conseil venu de Toi et sauve-nous, pour l’honneur de Ton Nom.'],
    ['והגן','Protège-nous et écarte de nous l’ennemi, la peste, l’épée, la faim et le chagrin.'],
    ['והסר שטן','Éloigne l’accusateur, devant nous et derrière nous, et cache-nous à l’ombre de Tes ailes,'],
    ['כי אל שומרנו','car Tu es le Dieu qui nous garde et nous sauve, un Dieu et un Roi plein de grâce et de compassion.'],
    ['ושמור','Garde nos départs et nos retours, pour la vie et pour la paix, dès maintenant et à jamais.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui gardes Ton peuple Israël à jamais.',{cloture:true}]]),
 ]},
 {id:'baroukh-leolam',pose:'assis',titre:'Baroukh Hachem léolam',he:'ברוך יהוה לעולם',si:'!israel',facultatif:'Selon ta communauté',
  intro:'Dit hors d’Israël. L’usage change d’une communauté à l’autre, surtout à la sortie de Chabbat et des fêtes : fais comme la tienne.',blocs:[
  ...V(Q['Third Blessing after Shema'][1],[['Psalms',89,53],['Psalms',135,21],['Psalms',72,18],['Psalms',72,19],['Psalms',104,31],['Psalms',113,2],['I_Samuel',12,22],['I_Kings',18,39],['Zechariah',14,9],['Psalms',33,22],['Psalms',106,47],['Psalms',86,9],['Psalms',86,10],['Psalms',79,13],
    'Béni soit l’Éternel le jour, béni soit l’Éternel la nuit, béni soit l’Éternel quand nous nous couchons, béni soit l’Éternel quand nous nous levons,',
    'car entre Tes mains sont les âmes des vivants et des morts : « Il tient dans Sa main l’âme de tout ce qui vit et le souffle de tout homme. »',
    ['Psalms',31,6],
    'Notre Dieu qui es dans les cieux, proclame l’unité de Ton Nom, maintiens Ton règne pour toujours et règne sur nous à tout jamais.']),
  ...T(Q['Third Blessing after Shema'][2],[
    ['יראו עינינו','Que nos yeux voient, que notre cœur se réjouisse et que notre âme exulte dans Ton salut véritable, quand on dira à Sion : « Ton Dieu règne. »'],
    ['יהוה מלך','L’Éternel règne, l’Éternel a régné, l’Éternel régnera à tout jamais,'],
    ['כי המלכות','car la royauté est à Toi, et Tu régneras toujours dans la gloire. Nous n’avons pas d’autre roi que Toi.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, Roi dans Ta gloire. Règne toujours sur nous, à tout jamais, et sur toutes Tes œuvres.',{cloture:true}]])]},
 {...deMinha('hatsi-kaddich'),id:'hatsi-kaddich'},
 {...deMinha('amida'),blocs:amidaArvit(deMinha('amida').blocs,{
   separation:T(M.Amidah.Knowledge[1].replace(/ו[^\u05D0-\u05EA]*\.\.\.[\s\S]*$/,''),[
    ['אתה חוננתנו','Tu nous as accordé de connaître Ta Torah et Tu nous as appris à accomplir les lois de Ta volonté.'],
    ['ותבדל','Tu as séparé, Éternel notre Dieu, le saint de l’ordinaire, la lumière de l’obscurité, Israël des autres peuples, et le septième jour des six jours de travail.'],
    ['אבינו','Notre Père, notre Roi, fais que les jours qui viennent vers nous commencent dans la paix, à l’abri de toute faute, purs de tout péché et attachés à la crainte de Ton Nom,']],motsae),
   accorde:T(M.Amidah.Knowledge[2],[['חננו','et accorde-nous, de Toi, la connaissance, l’intelligence et le discernement.',{he:'וְחָנֵּֽנוּ מֵאִתְּךָ דֵּעָה בִּינָה וְהַשְׂכֵּל:'}],['ברוך אתה',null]])[0]})},
 {...deMinha('hatsi-kaddich'),id:'hatsi-kaddich-2',si:'minyan+kadoch'},
 {id:'vihi-noam',titre:'Vihi noam',he:'ויהי נעם',si:'noam',intro:'À la sortie de Chabbat, on demande la protection de D. pour la semaine qui commence.',blocs:[
  ...T(G[0],[['ויהי נעם','Que la douceur de l’Éternel, notre Dieu, soit sur nous. Affermis pour nous l’œuvre de nos mains, oui, affermis l’œuvre de nos mains.']]),
  titre('Psaume 91'),
  ...V(G[1],[...suite('Psalms',91,1,16),['Psalms',91,16]].slice(0,(G[1].match(/:/g)??[]).length))]},
 {id:'veata-kadoch',pose:'assis',titre:'Véata kadoch',he:'ואתה קדוש',si:'kadoch',intro:'Des versets sur la sainteté de D., avec leur traduction en araméen.',blocs:[
  ...kedouchaFinale(G.slice(2,9).join(' ')),...finDeKedoucha(G[9],G[10])]},
 deMinha('kaddich-chalem'),
 {id:'omer',pose:'debout',titre:'Le compte de l’Omer',he:'ספירת העומר',si:'omer',intro:INTRO_OMER,blocs:[
  dire(AIDE_OMER),
  ...T(O[4],[['ברוך אתה',BENEDICTION_OMER]]),
  ...compteDeLOmer(Array.from({length:49},(_,i)=>O[5+i].replace(/^[\s\S]*<br\s*\/?>\s*\d+\.\s*/,''))),
  ...T(O[54],[['הרחמן',OMER_SUITE]]),
  titre('Psaume 67'),...PSAUME_67(O[55]),
  titre('Ana békoa’h'),...anaBekoah(O.slice(56,64))]},
 deMinha('alenou'),
 {id:'ledavid',pose:'libre',titre:'Psaume 27',he:'לדוד יהוה אורי',si:'ledavid',facultatif:'Selon ta communauté',intro:'De Roch ’Hodech Eloul à la fin de Souccot, beaucoup de communautés ajoutent ce psaume.',
  blocs:V(M.LeDavid[1],suite('Psalms',27,1,14))},
 deMinha('kaddich-yatom'),
 ]};
