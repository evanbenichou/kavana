// Bénédictions du quotidien, rite ashkénaze. Birkat hamazon et Chéma du coucher : siddour Metsudah. Le reste : siddour Daat (domaine public).
import './corrections.js';
import {ASH,SEF,DAAT,T,V,R,suite,dire,titre,vocalise} from './outils.js';
import {BENI,MITSVA,F,RAHOUM,chema,GROUPES,ALIMENTS,AIDE,FR_ALIMENTS,NOMS_ALIMENTS,deuxLignes,CHOIX_AL_HAMIHYA,debutAlHamihya,finAlHamihya,fetesAlHamihya,LUMIERE,HAMAVDIL,HAMAVDIL_FIN,INTRO_HAVDALA,FETE_EN_SEMAINE,CHEHEHEYANOU,HRHM,ANGE,bougies} from './berakhot.js';
import MINHA from './minha-ashkenaze.js';
import ARVIT from './arvit-ashkenaze.js';
import CHAHARIT from './chaharit-ashkenaze.js';
/** Daat écrit le Nom « יי » : on remet l'écriture des autres textes, et on enlève les consignes */
const d=(t)=>vocalise(t.replace(/\u2011/g,'').replace(/לַיי/g,'לַיהֹוָה').replace(/(?<![\u0590-\u05FF])י\u05B0?י\u05B8?(?![\u0590-\u05FF])/g,'יְהֹוָה'));
const W=ASH.Berachot['Birkat HaMazon'],K=ASH.Weekday.Maariv['Keri\'at Shema al Hamita'],GO=ASH.Weekday.Shacharit['Torah Reading']['Reading from Sefer']['Birkat Hagomel'];
const E=DAAT.Berachot['Birkat Hanehenin'].Eating,PR=E['Barachot Rishonot'],AH=E['Brachot Achronot']['Al Hamichyah'],BN=E['Brachot Achronot']['Borei Nefashot'],VU=DAAT.Berachot['Birkat Hanehenin']['Blessings on Sights Sounds and Smells'],MI=DAAT.Berachot['Birkhot Hamitzvot'],DE=DAAT.Berachot['Tefillat HaDerech'],H=DAAT.Shabbat.Havdalah,L=DAAT.Festivals.Chanukah['Service for Lighting Chanukah Candles'],LB=L['Blessings on Chanukah Candles'];
const amida=MINHA.sections.find((s)=>s.id==='amida').blocs;
const duJour=(re)=>amida.filter((b)=>re.test(b.si??'')&&!/minyan/.test(b.si));
const reveil=CHAHARIT.sections.find((s)=>s.id==='reveil').blocs,entree=CHAHARIT.sections.find((s)=>s.id==='entree').blocs,arvitChema=ARVIT.sections.find((s)=>s.id==='chema').blocs;
const entre=(l,a,b)=>l.slice(l.findIndex((x)=>x.titre===a),b?l.findIndex((x)=>x.titre===b):undefined);
const aliment=(id,t)=>({id,groupe:'avant',titre:ALIMENTS[id],nom:NOMS_ALIMENTS[id][0],he:NOMS_ALIMENTS[id][1],intro:(id==='pain'?'Pour le pain et la matsa. ':'')+AIDE[id],sansMarques:true,blocs:deuxLignes(d(t),FR_ALIMENTS[id])});
const zim={si:'zimoun'};
const sans=(t)=>t.replace(/\([^)]*\)/g,' ');
const h=(t,fr,o)=>T(vocalise(t),[['הרחמן',HRHM+fr,o]]);

export default {
 priere:'berakhot',rite:'ashkenaze',titre:'Bérakhot',groupes:GROUPES,
 source:'The Metsudah Siddur, Nusach Ashkenaz, Metsudah Publications, 1981 (licence CC-BY), et Siddour Daat Ashkenaz (domaine public), via Sefaria',
 sections:[
 {id:'mains',groupe:'avant',titre:'Se laver les mains',nom:'Nétilat yadayim',he:'נטילת ידים',intro:'Avant de manger du pain. Verse de l’eau avec un récipient, deux ou trois fois sur chaque main, et dis la bénédiction avant de les essuyer.',
  blocs:T(ASH.Weekday.Shacharit['Preparatory Prayers']['Netilat Yadayim'][0],[['ברוך אתה',BENI],['אשר קדשנו',F.mains,{cloture:true}]])},
 aliment('pain',PR[1]),aliment('mezonot',PR[2]),aliment('vin',PR[3]),aliment('arbre',PR[4]),aliment('terre',PR[5]),aliment('chehakol',PR[6]),
 {id:'birkat-hamazon',groupe:'apres',titre:'Après un repas avec du pain',nom:'Birkat hamazon',he:'ברכת המזון',intro:'On s’assoit pour la dire, à l’endroit où l’on a mangé, dès qu’on a mangé au moins un kazayit de pain, environ 30 g.',
  choix:[{id:'zimoun',titre:'Nous sommes trois hommes ou plus'}],blocs:[
  dire('Beaucoup rincent d’abord le bout de leurs doigts : ce sont les maïm a’haronim, les « dernières eaux ».'),
  titre('Psaume 126',{si:'!tahanoun'}),dire('On commence par ce psaume les jours de fête et les jours sans Ta’hanoun.',{si:'!tahanoun'}),
  ...V(W[3],suite('Psalms',126,1,6),{si:'!tahanoun'}),
  titre('Le zimoun',zim),dire('Un convive invite les autres à bénir. À partir de dix, on ajoute « Élohénou » après « névarékh » et après « baroukh ».',zim),
  ...T(W[6],[['רבותי','Mes amis, bénissons !',{role:'Celui qui invite'}]],zim),
  ...V(W[8],[['Psalms',113,2]],{...zim,role:'Les autres, puis celui qui invite'}),
  ...T(sans(W[12]),[['ברשות','Avec la permission de nos maîtres et de tous, bénissons Celui qui nous a donné ce que nous avons mangé.',{role:'Celui qui invite'}]],zim),
  ...T(sans(W[14]),[['ברוך','Béni soit Celui qui nous a donné ce que nous avons mangé et qui nous fait vivre par Sa bonté.',{role:'Les autres, puis celui qui invite'}]],zim),
  titre('Celui qui nourrit le monde'),
  ...T(W[21],[
    ['ברוך אתה',BENI],['הזן את','qui nourris le monde entier par Ta bonté, avec grâce, bonté et compassion.'],
    ['הוא נותן','« Il donne du pain à toute créature, car Sa bonté est éternelle. »'],
    ['ובטובו','Par Sa grande bonté, rien ne nous a jamais manqué ; que la nourriture ne nous manque jamais, à tout jamais, pour l’honneur de Son grand Nom,'],
    ['כי הוא','car Il est un Dieu qui nourrit et soutient tous les êtres, fait du bien à tous et prépare la nourriture de toutes les créatures qu’Il a créées.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui nourris tous les êtres.',{cloture:true}]]),
  titre('Merci pour la terre'),
  ...T(W[23],[
    ['נודה','Nous Te remercions, Éternel notre Dieu, d’avoir donné en héritage à nos pères une terre désirable, bonne et large,'],
    ['ועל שהוצאתנו','de nous avoir fait sortir, Éternel notre Dieu, du pays d’Égypte et de nous avoir libérés de la maison d’esclavage,'],
    ['ועל בריתך','pour Ton alliance, scellée dans notre chair, pour Ta Torah, que Tu nous as enseignée, pour Tes lois, que Tu nous as fait connaître,'],
    ['ועל חיים','pour la vie, la grâce et la bonté que Tu nous as accordées, et pour la nourriture que Tu nous donnes toujours, chaque jour, à chaque instant et à chaque heure.']]),
  ...duJour(/miracles|hanouka|pourim/),
  ...T(W[30],[
    ['ועל הכל','Pour tout cela, Éternel notre Dieu, nous Te remercions et nous Te bénissons. Que Ton Nom soit béni par la bouche de tout ce qui vit, toujours, à tout jamais,'],
    ['ככתוב','comme il est écrit : « Tu mangeras, tu seras rassasié et tu béniras l’Éternel, ton Dieu, pour la bonne terre qu’Il t’a donnée. »'],
    ['ברוך אתה','Béni sois-Tu, Éternel, pour la terre et pour la nourriture.',{cloture:true}]]),
  titre('Jérusalem'),
  ...T(W[32],[
    ['רחם','Aie pitié, Éternel notre Dieu, d’Israël, Ton peuple, de Jérusalem, Ta ville, de Sion, demeure de Ta gloire, de la royauté de la maison de David, Ton messie, et de la grande et sainte Maison qui porte Ton Nom.'],
    ['אלהינו אבינו','Notre Dieu, notre Père, sois notre berger, nourris-nous, fais-nous vivre, soutiens-nous, soulage-nous, vite, Éternel notre Dieu, de toutes nos détresses.'],
    ['ונא','De grâce, Éternel notre Dieu, ne nous rends pas dépendants des dons des hommes ni de leurs prêts, mais seulement de Ta main, pleine, ouverte, sainte et large,'],
    ['שלא נבוש','pour que nous n’ayons jamais honte et que nous ne soyons jamais humiliés.']]),
  ...duJour(/yaale|rochHodech|holPessah|holSouccot/),
  ...T(W[46],[['ובנה','Reconstruis Jérusalem, la ville sainte, bientôt, de nos jours.'],['ברוך אתה','Béni sois-Tu, Éternel, qui, dans Ta compassion, reconstruis Jérusalem. Amen.',{cloture:true}]]),
  titre('Le Roi bon et bienfaisant'),
  ...T(W[48],[
    ['ברוך אתה',BENI],
    ['האל','Dieu, notre Père, notre Roi, notre puissance, notre Créateur, notre libérateur, Celui qui nous a formés, notre Saint, le Saint de Yaakov, notre berger, le berger d’Israël, le Roi bon et bienfaisant envers tous.'],
    ['שבכל','Chaque jour, Il nous a fait du bien, Il nous fait du bien, Il nous fera du bien.'],
    ['הוא גמלנו','Il nous a comblés, Il nous comble, Il nous comblera à jamais de grâce, de bonté, de compassion, de soulagement, de secours et de réussite,'],
    ['ברכה','de bénédiction et de salut, de consolation, de subsistance et de soutien, de compassion, de vie, de paix et de tout bien. Qu’aucun bien ne nous manque jamais.']]),
  titre('Hara’haman'),
  ...h(W[49],'règne sur nous à tout jamais.'),...h(W[50],'soit béni dans le ciel et sur la terre.'),
  ...h(W[51],'soit loué de génération en génération. Qu’Il soit célébré par nous à jamais et pour l’éternité, et honoré par nous à tout jamais.'),
  ...h(W[52],'nous fasse vivre avec honneur.'),...h(W[53],'brise le joug sur notre cou et nous conduise, la tête haute, vers notre terre.'),
  ...h(W[54],'nous envoie une grande bénédiction dans cette maison et sur cette table où nous avons mangé.'),
  ...h(W[55],'nous envoie le prophète Éliyahou, dont on se souvient en bien, pour nous annoncer de bonnes nouvelles, le salut et la consolation.'),
  ...T(W[57].replace(/[()]/g,''),[['הרחמן','Que le Compatissant bénisse mon père, mon maître, le maître de cette maison, et ma mère, qui m’a enseigné, la maîtresse de cette maison,',{role:'Chez tes parents'}],['אותם','eux, leur foyer, leurs enfants et tout ce qui est à eux,',{role:'Chez tes parents'}]]),
  ...T(sans(W[59]).replace(/\.\s*$/,','),[['הרחמן','Que le Compatissant me bénisse, moi et tout ce qui est à moi,',{role:'Chez toi'}]]),
  ...T(W[60],[
    ['אותנו','nous et tout ce qui est à nous, comme ont été bénis nos pères, Avraham, Yits’hak et Yaakov, en tout, de tout et par tout.'],
    ['כן','Qu’Il nous bénisse ainsi, tous ensemble, d’une bénédiction complète, et disons : Amen.']]),
  ...T(W[63],[
    ['במרום','Que, dans les hauteurs, on plaide leur cause et la nôtre, pour que la paix nous garde.'],
    ['ונשא','Que nous recevions la bénédiction de l’Éternel et la justice du Dieu de notre salut, et que nous trouvions grâce et compréhension aux yeux de Dieu et des hommes.']]),
  ...h(W[67],'renouvelle pour nous ce mois, pour le bien et la bénédiction.',{si:'rochHodech',ajout:'yaale'}),
  ...h(W[73],'relève pour nous la soucca de David qui est tombée.',{si:'holSouccot',ajout:'yaale'}),
  ...((l)=>[l[0],{...l[1],si:'!yaale'},
    ...T('מִגְדּוֹל יְשׁוּעוֹת מַלְכּוֹ, וְעֹשֶׂה חֶסֶד לִמְשִׁיחוֹ לְדָוִד וּלְזַרְעוֹ עַד עוֹלָם:',[['מגדול','Il est la tour du salut de Son roi et fait du bien à Son messie, à David et à ses enfants, à jamais.',{note:'« Migdol » au lieu de « magdil », les jours où il y a Moussaf.'}]],{si:'yaale',ajout:'yaale'}),
    ...l.slice(2)])(T(sans(W[74]),[
    ['הרחמן','Que le Compatissant nous rende dignes des jours du Messie et de la vie du monde à venir.'],
    ['מגדיל','Il fait grandir le salut de Son roi et fait du bien à Son messie, à David et à ses enfants, à jamais.'],
    ['עשה שלום','Que Celui qui fait la paix dans Ses hauteurs fasse la paix sur nous et sur tout Israël ; dites : Amen.']])),
  ...V(W[75],[['Psalms',34,10],['Psalms',34,11],['Psalms',118,1],['Psalms',145,16],'Béni soit l’homme qui a confiance en l’Éternel et dont l’Éternel est l’appui.',['Psalms',37,25],['Psalms',29,11]]),
 ]},
 {id:'al-hamihya',groupe:'apres',titre:'Après un gâteau, du vin ou certains fruits',nom:'Al hami’hya',he:'על המחיה',intro:'Le résumé de Birkat hamazon. Choisis ce que tu as mangé ou bu, le texte s’adapte.',sansMarques:true,
  choix:CHOIX_AL_HAMIHYA,choixDepart:['mezonot'],blocs:[
  ...T('בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם,',[['ברוך אתה',BENI]]),...debutAlHamihya(),
  ...T(d(sans(AH[3])+'.'),[
    ['ועל תנובת','et pour le produit des champs, et pour la terre désirable, bonne et large, que Tu as voulu donner en héritage à nos pères, pour manger de ses fruits et se rassasier de ses biens.'],
    ['רחם','Aie pitié, Éternel notre Dieu, d’Israël, Ton peuple, de Jérusalem, Ta ville, de Sion, demeure de Ta gloire, de Ton autel et de Ton palais.'],
    ['ובנה','Reconstruis Jérusalem, la ville sainte, bientôt, de nos jours. Fais-nous y monter et réjouis-nous par sa reconstruction.'],
    ['ונאכל','Nous mangerons de ses fruits, nous nous rassasierons de ses biens, et nous Te bénirons pour elle dans la sainteté et la pureté.']]),
  ...fetesAlHamihya('וְזָכְרֵנוּ לְטוֹבָה בְּיוֹם רֹאשׁ חֹדֶשׁ הַזֶּה.','וְשַׂמְּחֵנוּ בְּיוֹם חַג הַמַּצּוֹת הַזֶּה.','וְשַׂמְּחֵנוּ בְּיוֹם חַג הַסֻּכּוֹת הַזֶּה.'),
  ...T(d(AH[6]),[['כי אתה','Car Tu es bon et Tu fais du bien à tous, et nous Te remercions, Éternel notre Dieu, pour la terre,']]),
  ...finAlHamihya(true)]},
 {id:'bore-nefachot',groupe:'apres',titre:'Après tout le reste',nom:'Boré néfachot',he:'בורא נפשות',intro:'Après du riz, des légumes, la plupart des fruits, de la viande, du poisson, des œufs, du lait, de l’eau ou une autre boisson. Pour le raisin, la figue, la grenade, l’olive et la datte, prends Al hami’hya.',sansMarques:true,
  blocs:T(d(BN[4].replace(/<em>.*?<\/em>/g,' ')),[['ברוך אתה',BENI],['בורא','qui crées de nombreux êtres et ce qui leur manque, pour tout ce que Tu as créé pour faire vivre chaque être vivant.'],['ברוך חי','Béni soit la vie des mondes.',{cloture:true}]])},
 {id:'acher-yatsar',groupe:'journee',titre:'Après être allé aux toilettes',nom:'Achér yatsar',he:'אשר יצר',intro:'Après s’être lavé les mains. On remercie pour le corps qui fonctionne.',blocs:entre(reveil,'Achér yatsar','Élohaï néchama').filter((b)=>b.mots)},
 {id:'tefilat-haderekh',groupe:'journee',titre:'En voyage',nom:'Téfilat hadérekh',he:'תפלת הדרך',intro:'Après la sortie de la ville, pour un trajet d’au moins 4 km environ. On la dit une fois par jour de voyage.',sansMarques:true,blocs:[
  ...T(d(DE[0].replace(' אל ',' אֵל ')),[
    ['יהי רצון','Que ce soit Ta volonté, Éternel notre Dieu et Dieu de nos pères, de nous conduire en paix, de guider nos pas en paix, de nous diriger en paix, de nous soutenir en paix et de nous faire arriver là où nous voulons aller, vivants, dans la joie et dans la paix.'],
    ['ותחזירנו','Ramène-nous en paix.',{note:'Seulement si tu rentres le jour même.'}],
    ['ותצילנו','Protège-nous de tout ennemi, des embuscades, des voleurs et des animaux sauvages en chemin, et de tous les malheurs qui peuvent survenir dans le monde.'],
    ['ותתננו','Fais que nous trouvions grâce, bonté et compassion à Tes yeux et aux yeux de tous ceux qui nous voient,'],
    ['כי אל','car Tu es un Dieu qui écoute les prières et les supplications.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui écoutes la prière.',{cloture:true}]]),
  titre('Des versets pour la route'),
  ...V(d(DE[1]),[['Psalms',91,11],['Psalms',121,8]]),
  ...T(d(DE[2]),[['ויעקב',R('Genesis',32,2)],['ויאמר',R('Genesis',32,3)]]),
  ...[0,1,2].flatMap((i)=>V(d(DE[3+i]),[['Numbers',6,24+i]]))]},
 {id:'chema-coucher',groupe:'journee',titre:'Avant de dormir',nom:'Chéma du coucher',he:'קריאת שמע על המטה',intro:'Au lit, juste avant de s’endormir.',blocs:[
  titre('Pardonner'),
  ...T(K[0],[
    ['רבונו','Maître du monde, je pardonne à tous ceux qui m’ont mis en colère, qui m’ont provoqué ou qui ont fauté contre moi,'],
    ['בין בגופי','que ce soit contre mon corps, mon argent, mon honneur ou tout ce qui est à moi, sous la contrainte ou de leur plein gré, par erreur ou exprès, en parole, en acte ou en pensée, dans cette vie ou dans une autre, à tout enfant d’Israël.'],
    ['ולא יענש','Que personne ne soit puni à cause de moi.'],
    ['יהי רצון','Que ce soit Ta volonté, Éternel, mon Dieu et Dieu de mes pères, que je ne faute plus. Les fautes que j’ai commises devant Toi, efface-les dans Ta grande compassion, mais pas par des souffrances ni par de graves maladies.'],
    ['יהיו לרצון','Que les paroles de ma bouche et les pensées de mon cœur Te soient agréables, Éternel, mon rocher et mon libérateur.']]),
  titre('Hamapil'),
  ...T(K[1],[
    ['ברוך אתה',`${BENI} qui fais tomber le sommeil sur mes yeux et la somnolence sur mes paupières.`],
    ['ויהי רצון','Que ce soit Ta volonté, Éternel, mon Dieu et Dieu de mes pères, que je me couche en paix et que je me relève en paix.'],
    ['ואל יבהלוני','Que mes pensées, les mauvais rêves et les mauvaises idées ne m’effraient pas. Que mon foyer soit entier devant Toi, et éclaire mes yeux, de peur que je ne m’endorme dans la mort,'],
    ['כי אתה','car c’est Toi qui éclaires la pupille de l’œil.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui éclaires le monde entier par Ta gloire.',{cloture:true}]]),
  titre('Chéma Israël'),
  ...T(K[2],[['אל מלך','Dieu, Roi fidèle.']]),
  ...chema({ecoute:K[3],baroukh:K[5],aimer:K[6],ecouter:K[7],tsitsit:K[8]}),
  titre('Psaume 91'),
  ...T(K[9],[['ויהי נעם','Que la douceur de l’Éternel, notre Dieu, soit sur nous. Affermis pour nous l’œuvre de nos mains, oui, affermis l’œuvre de nos mains.']]),
  ...V(K[10],[...suite('Psalms',91,1,16),['Psalms',91,16]].slice(0,(K[10].match(/:/g)??[]).length)),
  titre('Psaume 3'),...V(K[11],suite('Psalms',3,2,9)),
  titre('La protection de la nuit'),
  ...entre(arvitChema,'La protection de la nuit').slice(1).filter((b)=>!b.cloture),
  ...V(K[15],[ANGE]),
  ...T(K[20],[['יברכך',R('Numbers',6,24)],['יאר',R('Numbers',6,25)],['ישא',R('Numbers',6,26)]]),
  ...V(K[21],[['Psalms',121,4]]),
  ...T(K[23],[['בשם','Au Nom de l’Éternel, Dieu d’Israël : à ma droite Mikhaël, à ma gauche Gavriel, devant moi Ouriel, derrière moi Raphaël, et au-dessus de ma tête, la présence de Dieu.']]),
  ...V(K[26],[['Psalms',4,5]]),
  ...entre(entree,'Adon olam')]},
 {id:'cheheheyanou',groupe:'journee',titre:'Pour quelque chose de nouveau',nom:'Chéhé’héyanou',he:'שהחיינו',intro:'Pour un fruit de saison qu’on n’a pas encore mangé cette année, un vêtement neuf qui fait plaisir, une fête qui commence.',sansMarques:true,blocs:deuxLignes(d(LB[7]+' '+LB[8]),CHEHEHEYANOU)},
 {id:'parfums',groupe:'journee',titre:'Pour une bonne odeur',nom:'Bessamim',he:'בשמים',intro:'Avant de sentir un parfum naturel, des épices par exemple.',sansMarques:true,blocs:deuxLignes(d(VU[2]),'qui crées toutes sortes de parfums.')},
 {id:'nature',groupe:'journee',titre:'Éclair, tonnerre, arc-en-ciel',nom:'Bénédictions de la nature',he:'ברקים, רעמים וקשת',intro:'Quand on les voit ou qu’on les entend.',sansMarques:true,blocs:[
  titre('Un éclair, une haute montagne, un désert'),...deuxLignes(d(VU[6]),'qui accomplis l’œuvre du commencement.'),
  titre('Le tonnerre'),...deuxLignes(d(VU[14]),'dont la force et la puissance remplissent le monde.'),
  titre('Un arc-en-ciel'),dire('On le regarde un instant, sans le fixer.'),...deuxLignes(d(VU[10]),'qui Te souviens de l’alliance, fidèle à Ton alliance et qui tiens parole.')]},
 {id:'hagomel',groupe:'journee',titre:'Après un danger',nom:'Birkat hagomel',he:'ברכת הגומל',intro:'Après une maladie grave dont on a guéri, un danger auquel on a échappé ou une traversée en mer. On la dit devant dix hommes, le plus souvent à la synagogue.',blocs:[
  ...deuxLignes(GO[1],'qui fais du bien même à ceux qui ne le méritent pas, et qui m’as comblé de tout bien.'),
  ...T(vocalise(GO[2]),[['מי שגמלך','Que Celui qui t’a comblé de bien te comble de tout bien. Sélah.',{role:'Tous'}]])]},
 {id:'mezouza',groupe:'journee',titre:'Poser une mézouza',nom:'Likboa mézouza',he:'לקבוע מזוזה',intro:'À droite en entrant, au début du tiers supérieur de la porte. Dis la bénédiction juste avant de la fixer.',sansMarques:true,blocs:deuxLignes(d(MI[8]),`${MITSVA} de fixer une mézouza.`)},
 {id:'tevila',groupe:'journee',titre:'Tremper sa vaisselle',nom:'Tévilat kélim',he:'טבילת כלים',intro:'Pour de la vaisselle de table ou de cuisine, en métal ou en verre, achetée à un non-juif, même neuve. Dis la bénédiction juste avant de la tremper dans un mikvé.',sansMarques:true,blocs:[
  ...deuxLignes('בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כֵּלִים:',`${MITSVA} de tremper la vaisselle.`,{note:'Pour un seul objet, on dit « kéli » au lieu de « kélim ».'})]},
 {id:'bougies',groupe:'chabbat',titre:'Allumer les bougies',nom:'Hadlakat nérot',he:'הדלקת נרות',intro:'Le vendredi et les veilles de fête, avant l’heure indiquée sur l’accueil. Chez les ashkénazes, on allume, on se couvre les yeux, puis on dit la bénédiction.',sansMarques:true,blocs:bougies(SEF['Shabbat Candle Lighting'][2])},
 {id:'havdala',groupe:'chabbat',titre:'Havdala, à la sortie de Chabbat',nom:'Havdala',he:'הבדלה',intro:INTRO_HAVDALA,sansMarques:true,blocs:[
  dire(FETE_EN_SEMAINE),
  titre('Des versets pour bien commencer'),dire('Prends le verre dans la main droite.'),
  ...[['Isaiah',12,2],['Isaiah',12,3],['Psalms',3,9]].flatMap((r,i)=>V(d(H[i]),[r])),
  ...T(d(H[3]),[['יהוה צבאות','L’Éternel des armées est avec nous, le Dieu de Yaakov est notre forteresse. Sélah.']]),
  ...T(d(H[4]),[['יהוה צבאות','Éternel des armées, heureux l’homme qui a confiance en Toi.']]),
  ...T(d(H[5]),[['יהוה הושיעה','Éternel, sauve-nous ! Que le Roi nous réponde le jour où nous L’appelons.']]),
  ...T(d(H[6]),[['ליהודים',LUMIERE]]),...T('כֵּן תִּהְיֶה לָּנוּ:',[['כן','Qu’il en soit ainsi pour nous.']]),
  ...V(d(H[8]),[['Psalms',116,13]]),
  titre('Le vin'),...deuxLignes('בָּרוּךְ אַתָּה יְהֹוָה אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, בּוֹרֵא פְּרִי הַגָּפֶן:','qui crées le fruit de la vigne.'),
  titre('Les épices'),dire('Dis la bénédiction, puis sens les épices et fais-les passer.'),...deuxLignes(d(H[12]),'qui crées toutes sortes de parfums.'),
  titre('La flamme'),dire('Dis la bénédiction, puis regarde tes ongles à la lumière de la bougie.'),...deuxLignes(d(H[14]),'qui crées les lumières du feu.'),
  titre('La séparation'),...T(d(H[16]),[['ברוך אתה',BENI],['המבדיל',HAMAVDIL],['ברוך אתה',HAMAVDIL_FIN,{cloture:true}]]),
  dire('Bois le verre, puis éteins la bougie. Si tu as bu tout le verre, dis ensuite Al hami’hya, version vin.')]},
 {id:'hanouka',groupe:'chabbat',titre:'Allumer les bougies de ’Hanouka',nom:'Nérot ’Hanouka',he:'נרות חנוכה',intro:'Chaque soir de ’Hanouka, juste avant d’allumer.',sansMarques:true,blocs:[
  ...deuxLignes(d(LB[1]+' '+LB[2].replace(/<small>|<\/small>/g,'')),`${MITSVA} d’allumer la lumière de ’Hanouka.`),
  ...deuxLignes(d(LB[3]+' '+LB[4]),'qui as fait des miracles pour nos pères, en ces jours-là, à cette époque.'),
  titre('Le premier soir seulement'),...deuxLignes(d(LB[7]+' '+LB[8]),CHEHEHEYANOU),
  titre('Après l’allumage'),
  ...T(L['Hanerot Hallalu'][0],[
    ['הנרות הללו','Nous allumons ces lumières pour les miracles, les merveilles, les délivrances et les combats que Tu as menés pour nos pères, en ces jours-là, à cette époque, par Tes saints Cohanim.'],
    ['וכל שמונת','Pendant les huit jours de ’Hanouka, ces lumières sont saintes, et nous n’avons pas le droit de nous en servir, seulement de les regarder,'],
    ['כדי','pour remercier et louer Ton grand Nom de Tes miracles, de Tes merveilles et de Tes délivrances.']])]},
 ]};
