// Bénédictions du quotidien, rite sépharade
import './corrections.js';
import {SEF,T,V,R,suite,dire,titre,vocalise as c} from './outils.js';
import {VERITE,REDIS} from './partages.js';
import {BENI,MITSVA,F,RAHOUM,chema,GROUPES,ALIMENTS,AIDE,FR_ALIMENTS,NOMS_ALIMENTS,deuxLignes,CHOIX_AL_HAMIHYA,debutAlHamihya,finAlHamihya,fetesAlHamihya,LUMIERE,HAMAVDIL,HAMAVDIL_FIN,INTRO_HAVDALA,FETE_EN_SEMAINE,CHEHEHEYANOU,HRHM,ANGE,bougies} from './berakhot.js';
import MINHA from './minha-sepharade.js';
import CHAHARIT from './chaharit-sepharade.js';
const E=SEF['Blessings on Enjoyments'],W=SEF['Post Meal Blessing'],Q=SEF['Al Hamihya'],K=SEF['Bedtime Shema'],O=SEF['Assorted Blessings and Prayers'],H=SEF.Havdalah.Havdala,L=SEF.Hanukkah['Menorah Lighting'];
const amida=MINHA.sections.find((s)=>s.id==='amida').blocs;
const duJour=(re)=>amida.filter((b)=>re.test(b.si??'')&&!/minyan/.test(b.si));
const reveil=CHAHARIT.sections.find((s)=>s.id==='reveil').blocs;
const entre=(l,a,b)=>l.slice(l.findIndex((x)=>x.titre===a),l.findIndex((x)=>x.titre===b));
const DECALE='הַמּוֹצִיא לֶחֶם מִן הָאָרֶץ:';
const aliment=(id,t)=>({id,groupe:'avant',titre:ALIMENTS[id],nom:NOMS_ALIMENTS[id][0],he:NOMS_ALIMENTS[id][1],intro:(id==='pain'?'Pour le pain, et pour la matsa à Pessa’h. ':'')+AIDE[id],blocs:deuxLignes(t,FR_ALIMENTS[id])});
const hrhm=W[42].replace(/<[^>]+>/g,' ').split('*').map((x)=>x.trim()).filter(Boolean);
const FR_HRHM=['soit loué sur Son trône de gloire.','soit loué dans le ciel et sur la terre.','soit loué par nous de génération en génération.','relève la force de Son peuple.','soit célébré par nous pour l’éternité.','nous fasse vivre avec honneur et non dans le mépris, de façon permise et non interdite, dans la tranquillité et non dans la peine.','mette la paix entre nous.','envoie la bénédiction, l’abondance et la réussite dans tout le travail de nos mains.','fasse réussir nos chemins.','brise vite le joug de l’exil sur notre cou.','nous conduise vite, la tête haute, vers notre terre.','nous guérisse complètement, guérison de l’âme et guérison du corps.','nous ouvre Sa main généreuse.','bénisse chacun d’entre nous par Son grand Nom, comme ont été bénis nos pères, Avraham, Yits’hak et Yaakov, en tout, de tout et par tout. Qu’Il nous bénisse ainsi, tous ensemble, d’une bénédiction complète. Que telle soit Sa volonté, et disons : Amen.','étende sur nous l’abri de Sa paix.'];
const h=(t,fr,o)=>T(t,[['הרחמן',HRHM+fr,o]]);
const zim={si:'zimoun'};

export default {
 priere:'berakhot',rite:'sepharade',titre:'Bérakhot',groupes:GROUPES,
 source:'Siddour Edot HaMizrach, Torat Emet (domaine public), via Sefaria',
 sections:[
 {id:'mains',groupe:'avant',titre:'Se laver les mains',nom:'Nétilat yadayim',he:'נטילת ידים',intro:'Avant de manger du pain. Verse de l’eau avec un récipient, trois fois sur la main droite puis trois fois sur la gauche, et dis la bénédiction avant de les essuyer.',
  blocs:T(SEF['Preparatory Prayers']['Morning Blessings'][2],[['ברוך אתה',BENI],['אשר קדשנו',F.mains,{cloture:true}]])},
 aliment('pain','בָּרוּךְ אַתָּה יְהֹוָה, אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, '+DECALE),
 aliment('mezonot',E[2]),aliment('vin',E[4]),aliment('arbre',E[6]),aliment('terre',E[8]),aliment('chehakol',E[10]),
 {id:'birkat-hamazon',groupe:'apres',titre:'Après un repas avec du pain',nom:'Birkat hamazon',he:'ברכת המזון',intro:'On s’assoit pour la dire, à l’endroit où l’on a mangé, dès qu’on a mangé au moins un kazayit de pain, environ 27 g.',
  choix:[{id:'zimoun',titre:'Nous sommes trois hommes ou plus'}],blocs:[
  titre('Avant de commencer'),dire('Rince d’abord le bout de tes doigts : ce sont les maïm a’haronim, les « dernières eaux ».'),
  ...V(W[2],suite('Psalms',67,1,8)),
  ...V(W[3],[['Psalms',34,2],['Ecclesiastes',12,13],['Psalms',145,21],['Psalms',115,18],'Et il me dit : « Voici la table qui est devant l’Éternel. »']),
  titre('Le zimoun',zim),dire('Un convive invite les autres à bénir. À partir de dix, on ajoute « Élohénou » après « névarékh » et après « baroukh ».',zim),
  ...T('בִּרְשׁוּתְכֶם:',[['ברשותכם','Avec votre permission.',{role:'Celui qui invite'}]],zim),
  ...T('שָׁמַיִם:',[['שמים','Pour le Ciel.',{role:'Les autres'}]],zim),
  ...T('בִּרְשׁוּת מַלְכָּא עִלָּאָה קַדִּישָׁא וּבִרְשׁוּתְכֶם נְבָרֵךְ שֶׁאָכַלְנוּ מִשֶּׁלּוֹ:',[['ברשות','Avec la permission du Roi très haut et saint, et avec la vôtre, bénissons Celui qui nous a donné ce que nous avons mangé.',{role:'Celui qui invite'}]],zim),
  ...T(c(W[12]),[['ברוך','Béni soit Celui qui nous a donné ce que nous avons mangé et qui nous fait vivre par Sa bonté.',{role:'Les autres, puis celui qui invite'}]],zim),
  titre('Celui qui nourrit le monde'),
  ...T(W[15],[
    ['ברוך אתה',BENI],
    ['האל','Dieu qui nous nourris, nous et le monde entier, par Ta bonté, avec grâce, avec générosité, largement et avec une grande compassion.'],
    ['נתן לחם','« Il donne du pain à toute créature, car Sa bonté est éternelle. »'],
    ['ובטובו','Par Sa grande bonté, rien ne nous a jamais manqué ; que la nourriture ne nous manque jamais, à tout jamais,'],
    ['כי הוא','car Il est un Dieu qui nourrit et soutient tous les êtres. Sa table est dressée pour tous, et Il a préparé de quoi vivre pour toutes les créatures qu’Il a créées, dans Sa compassion et Sa grande bonté,'],
    ['כאמור','comme il est dit : « Tu ouvres la main et Tu rassasies avec bienveillance tout ce qui vit. »'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui nourris tous les êtres.',{cloture:true}]]),
  titre('Merci pour la terre'),
  ...T(W[16],[
    ['נודה','Nous Te remercions, Éternel notre Dieu, d’avoir donné en héritage à nos pères une terre désirable, bonne et large, l’Alliance et la Torah, la vie et la nourriture,'],
    ['על שהוצאתנו','de nous avoir fait sortir du pays d’Égypte et de nous avoir libérés de la maison d’esclavage,'],
    ['ועל בריתך','pour Ton alliance, scellée dans notre chair, pour Ta Torah, que Tu nous as enseignée, pour les lois de Ta volonté, que Tu nous as fait connaître,'],
    ['ועל חיים','et pour la vie et la nourriture que Tu nous donnes.']]),
  ...duJour(/miracles|hanouka|pourim/),
  ...T(W[21],[
    ['על הכל','Pour tout cela, Éternel notre Dieu, nous Te remercions et nous bénissons Ton Nom,'],
    ['כאמור','comme il est dit : « Tu mangeras, tu seras rassasié et tu béniras l’Éternel, ton Dieu, pour la bonne terre qu’Il t’a donnée. »'],
    ['ברוך אתה','Béni sois-Tu, Éternel, pour la terre et pour la nourriture.',{cloture:true}]]),
  titre('Jérusalem'),
  ...T(W[22],[
    ['רחם','Aie pitié, Éternel notre Dieu, de nous, d’Israël, Ton peuple, de Jérusalem, Ta ville, du mont Sion, demeure de Ta gloire, de Ton palais, de Ta résidence, de Ton sanctuaire et de la grande et sainte Maison qui porte Ton Nom.'],
    ['אבינו','Notre Père, sois notre berger, nourris-nous, fais-nous vivre, soutiens-nous, soulage-nous, vite, de toutes nos détresses.'],
    ['ונא','De grâce, Éternel notre Dieu, ne nous rends pas dépendants des dons des hommes ni de leurs prêts, mais seulement de Ta main, pleine, large, riche et ouverte.'],
    ['יהי רצון','Que ce soit Ta volonté que nous n’ayons pas honte dans ce monde et que nous ne soyons pas humiliés dans le monde à venir.'],
    ['ומלכות','Et la royauté de la maison de David, Ton messie, ramène-la à sa place, bientôt, de nos jours.']]),
  ...duJour(/yaale|rochHodech|holPessah|holSouccot/),
  ...T(c(W[34]),[['ותבנה','Reconstruis Jérusalem, Ta ville, bientôt, de nos jours.'],['ברוך אתה','Béni sois-Tu, Éternel, qui reconstruis Jérusalem. Amen.',{cloture:true,note:'Le dernier mot, « amén », se dit à voix basse.'}]]),
  titre('Le Roi bon et bienfaisant'),
  ...T(W[41],[
    ['ברוך אתה','Béni sois-Tu, Éternel, notre Dieu, Roi du monde pour toujours,'],
    ['האל','Dieu, notre Père, notre Roi, notre puissance, notre Créateur, notre libérateur, notre Saint, le Saint de Yaakov, notre berger, le berger d’Israël, le Roi bon et bienfaisant envers tous.'],
    ['שבכל','Chaque jour, Il nous a fait du bien, Il nous fait du bien, Il nous fera du bien.'],
    ['הוא גמלנו','Il nous a comblés, Il nous comble, Il nous comblera à jamais de grâce, de bonté, de compassion, de soulagement, de secours et de tout bien.']]),
  titre('Hara’haman'),
  ...hrhm.flatMap((t,i)=>h(t,FR_HRHM[i])),
  ...h(W[46],'renouvelle pour nous ce mois, pour le bien et la bénédiction.',{si:'rochHodech',ajout:'yaale'}),
  ...T(W[50],[['הרחמן','Que le Compatissant nous donne le mérite de nous asseoir dans la soucca faite de la peau du Léviathan.'],['הרחמן','Que le Compatissant répande sur nous la sainteté et la pureté des sept hôtes saints et élevés ; que leur mérite soit pour nous un bouclier et une protection.'],['הרחמן','Que le Compatissant relève pour nous la soucca de David qui est tombée.']],{si:'holSouccot',ajout:'yaale'}),
  ...h(W[52],'nous fasse arriver en paix aux prochaines fêtes.',{si:'holHamoed',ajout:'yaale'}),
  ...T(W[55],[['הרחמן','Que le Compatissant plante Sa Torah et Son amour dans notre cœur, et que Sa crainte soit sur notre visage, pour que nous ne fautions pas.'],['ויהיו','Que tous nos actes soient pour le Ciel.']]),
  dire('Tu peux ajouter ici une demande personnelle.'),
  ...h(W[57],'nous fasse vivre et nous rende dignes des jours du Messie, de la reconstruction du Temple et de la vie du monde à venir.'),
  ...T(c(W[58]).replace('מִגדול',''),[
    ['מגדיל','Il fait grandir le salut de Son roi et fait du bien à Son messie, à David et à ses enfants, à jamais.',{si:'!yaale'}]]).slice(0,1).map((b)=>({...b,mots:b.mots.slice(0,b.mots.findIndex((m)=>m.p.includes(':'))+1)})),
  ...T('מִגְדּוֹל יְשׁוּעוֹת מַלְכּוֹ. וְעֹשֶׂה חֶסֶד לִמְשִׁיחוֹ לְדָוִד וּלְזַרְעוֹ עַד עוֹלָם:',[['מגדול','Il est la tour du salut de Son roi et fait du bien à Son messie, à David et à ses enfants, à jamais.',{note:'« Migdol » au lieu de « magdil », les jours où il y a Moussaf.'}]],{si:'yaale',ajout:'yaale'}),
  ...T(c(W[58]).replace('מִגדול',''),[
    ['כפירים',R('Psalms',34,11)],['נער הייתי',R('Psalms',37,25)],['כל היום',R('Psalms',37,26)],
    ['מה שאכלנו','Que ce que nous avons mangé nous rassasie, que ce que nous avons bu nous guérisse et que ce que nous avons laissé soit une bénédiction,'],
    ['כדכתיב','comme il est écrit : « Il mit le pain devant eux, ils mangèrent et en laissèrent, selon la parole de l’Éternel. »'],
    ['ברוכים',R('Psalms',115,15)],['ברוך הגבר','Béni soit l’homme qui a confiance en l’Éternel et dont l’Éternel est l’appui.'],['יהוה עז',R('Psalms',29,11)],
    ['עושה שלום','Que Celui qui fait la paix dans Ses hauteurs fasse, dans Sa compassion, la paix sur nous et sur tout Son peuple Israël ; dites : Amen.']],{sauterDebut:true}),
 ]},
 {id:'al-hamihya',groupe:'apres',titre:'Après un gâteau, du vin ou certains fruits',nom:'Al hami’hya',he:'על המחיה',intro:'Le résumé de Birkat hamazon. Choisis ce que tu as mangé ou bu, le texte s’adapte.',
  choix:CHOIX_AL_HAMIHYA,choixDepart:['mezonot'],blocs:[
  ...T(Q[1].replace(' ,',','),[['ברוך אתה',BENI]]),...debutAlHamihya(),
  ...T(Q[5],[
    ['ועל תנובת','et pour le produit des champs, et pour la terre désirable, bonne et large, que Tu as voulu donner en héritage à nos pères, pour manger de ses fruits et se rassasier de ses biens.'],
    ['רחם','Aie pitié, Éternel notre Dieu, de nous, d’Israël, Ton peuple, de Jérusalem, Ta ville, du mont Sion, demeure de Ta gloire, de Ton autel et de Ton palais.'],
    ['ובנה','Reconstruis Jérusalem, la ville sainte, bientôt, de nos jours. Fais-nous y monter, réjouis-nous par sa reconstruction, et nous Te bénirons pour elle dans la sainteté et la pureté.']]),
  ...fetesAlHamihya('וְזָכְרֵנוּ לְטוֹבָה בְּיוֹם רֹאשׁ הַחֹדֶשׁ הַזֶּה.','וְשַׂמְּחֵנוּ בְּיוֹם חַג הַמַּצּוֹת הַזֶּה, בְּיוֹם מִקְרָא קֹדֶשׁ הַזֶּה.','וְשַׂמְּחֵנוּ בְּיוֹם חַג הַסֻּכּוֹת הַזֶּה, בְּיוֹם מִקְרָא קֹדֶשׁ הַזֶּה.'),
  ...T(Q[13],[['כי אתה','Car Tu es bon et Tu fais du bien à tous, et nous Te remercions, Éternel notre Dieu, pour la terre,']]),
  ...finAlHamihya(false)]},
 {id:'bore-nefachot',groupe:'apres',titre:'Après tout le reste',nom:'Boré néfachot',he:'בורא נפשות',intro:'Après du riz, des légumes, la plupart des fruits, de la viande, du poisson, des œufs, du lait, de l’eau ou une autre boisson. Pour le raisin, la figue, la grenade, l’olive et la datte, prends Al hami’hya.',
  blocs:T(E[12],[['ברוך אתה',BENI],['בורא','qui crées de nombreux êtres et ce qui leur manque, pour tout ce que Tu as créé pour faire vivre chaque être vivant.'],['ברוך חי','Béni soit la vie des mondes.',{cloture:true}]])},
 {id:'acher-yatsar',groupe:'journee',titre:'Après être allé aux toilettes',nom:'Achér yatsar',he:'אשר יצר',intro:'Après s’être lavé les mains. On remercie pour le corps qui fonctionne.',blocs:entre(reveil,'Achér yatsar','Élohaï néchama').filter((b)=>b.mots)},
 {id:'tefilat-haderekh',groupe:'journee',titre:'En voyage',nom:'Téfilat hadérekh',he:'תפלת הדרך',intro:'Après la sortie de la ville, quand le trajet hors de la ville dure au moins 72 minutes. Pour un trajet plus court, on la dit sans la dernière bénédiction.',blocs:[
  ...T(c(O['Traveler\'s Prayer'][2]),[
    ['יהי רצון','Que ce soit Ta volonté, Éternel notre Dieu et Dieu de nos pères, de nous conduire en paix, de guider nos pas en paix, de nous diriger en paix et de nous faire arriver en paix là où nous voulons aller.'],
    ['ותחזירנו','Ramène-nous en paix.',{note:'Seulement si tu rentres le jour même.'}],
    ['ותצילנו','Protège-nous de tout ennemi et de toute embuscade en chemin.'],
    ['ותשלח','Envoie la bénédiction dans l’œuvre de nos mains, fais que nous trouvions grâce, bonté et compassion à Tes yeux et aux yeux de tous ceux qui nous voient, et écoute la voix de nos supplications,'],
    ['כי אל','car Tu es un Dieu qui écoute les prières et les supplications.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui écoutes la prière.',{cloture:true}]]),
  titre('Des versets pour la route'),
  ...V(c(O['Traveler\'s Prayer'][4]),[['Genesis',32,2],['Genesis',32,3]]),
  ...V(O['Traveler\'s Prayer'][5],[['Genesis',35,5],['Genesis',49,18]]),
  ...V(c(O['Traveler\'s Prayer'][6]),suite('Numbers',6,24,26)),
  ...V(c(O['Traveler\'s Prayer'][7]),[['Exodus',23,20]]),
  ...V(c(O['Traveler\'s Prayer'][8]),[ANGE])]},
 {id:'chema-coucher',groupe:'journee',titre:'Avant de dormir',nom:'Chéma du coucher',he:'קריאת שמע שעל המטה',intro:'Au lit, juste avant de s’endormir.',blocs:[
  titre('Pardonner'),
  ...T(c(K[4]),[
    ['רבונו','Maître du monde, je pardonne à tous ceux qui m’ont mis en colère, qui m’ont provoqué ou qui ont fauté contre moi,'],
    ['בין בגופי','que ce soit contre mon corps, mon argent, mon honneur ou tout ce qui est à moi, sous la contrainte ou de leur plein gré, par erreur ou exprès, en parole ou en acte, dans cette vie ou dans une autre, à tout enfant d’Israël.'],
    ['ולא יענש','Que personne ne soit puni à cause de moi.'],
    ['יהי רצון','Que ce soit Ta volonté, Éternel, mon Dieu et Dieu de mes pères, que je ne faute plus. Les fautes que j’ai commises devant Toi, efface-les dans Ta grande compassion, mais pas par des souffrances ni par de graves maladies.'],
    ['יהיו לרצון','Que les paroles de ma bouche et les pensées de mon cœur Te soient agréables, Éternel, mon rocher et mon libérateur.']]),
  titre('Hamapil'),dire('Si tu te couches après le milieu de la nuit, ce siddour la donne sans le nom de D.'),
  ...T(c(K[6]),[
    ['ברוך אתה',`${BENI} qui fais tomber le sommeil sur mes yeux et la somnolence sur mes paupières, et qui éclaires la pupille de l’œil.`],
    ['יהי רצון','Que ce soit Ta volonté, Éternel, mon Dieu et Dieu de mes pères, que je me couche en paix et que je me relève pour une vie bonne et pour la paix.'],
    ['ותן','Donne-moi ma part dans Ta Torah, habitue-moi aux mitsvot et ne m’habitue pas aux fautes.'],
    ['ואל תביאני','Ne me conduis ni à la faute, ni à l’épreuve, ni à la honte. Que le bon penchant me guide et que le mauvais penchant ne me domine pas.'],
    ['ותצילני','Protège-moi du mauvais penchant et des graves maladies. Que les mauvais rêves et les mauvaises pensées ne m’effraient pas.'],
    ['ותהא','Que mon foyer soit entier devant Toi, et éclaire mes yeux, de peur que je ne m’endorme dans la mort.'],
    ['ברוך אתה','Béni sois-Tu, Éternel, qui éclaires le monde entier par Ta gloire.',{cloture:true}]]),
  titre('Chéma Israël'),
  ...chema({ecoute:K[8],baroukh:K[9],aimer:K[10],ecouter:K[11],tsitsit:c(K[12])}),
  ...T(c(K[13]),[['יהוה אלהיכם',VERITE,{note:REDIS}]]),
  titre('La protection de la nuit'),
  ...V(K[14],suite('Psalms',149,5,6)),
  ...V(K[16],suite('Numbers',6,24,26)),
  ...V(c(K[17]),[['Proverbs',3,24],['Psalms',17,8],['Psalms',3,6],['Psalms',31,6],...suite('Psalms',91,1,8),'Car Toi, Éternel, Tu es mon refuge.']),
  ...V(K[29],[['Psalms',102,14],['Psalms',31,6],'Que je m’endorme en paix et que je me réveille dans la compassion.',['Deuteronomy',33,4]])]},
 {id:'cheheheyanou',groupe:'journee',titre:'Pour quelque chose de nouveau',nom:'Chéhé’héyanou',he:'שהחיינו',intro:'Pour un fruit de saison qu’on n’a pas encore mangé cette année, un vêtement neuf qui fait plaisir, une fête qui commence.',blocs:deuxLignes(E[20],CHEHEHEYANOU)},
 {id:'parfums',groupe:'journee',titre:'Pour une bonne odeur',nom:'Bessamim',he:'בשמים',intro:'Avant de sentir un parfum naturel.',blocs:[
  titre('Un arbre ou un arbuste'),...deuxLignes(E[14],'qui crées les bois parfumés.'),titre('Une herbe ou une fleur'),...deuxLignes(E[16],'qui crées les herbes parfumées.'),titre('Dans le doute, ou pour un mélange'),...deuxLignes(E[18],'qui crées toutes sortes de parfums.')]},
 {id:'nature',groupe:'journee',titre:'Éclair, tonnerre, arc-en-ciel',nom:'Bénédictions de la nature',he:'ברקים, רעמים וקשת',intro:'Quand on les voit ou qu’on les entend.',blocs:[
  titre('Un éclair'),...deuxLignes(O['Blessings on Lighting and Thunder'][2].replace(' ,',','),'qui accomplis l’œuvre du commencement.'),
  titre('Le tonnerre'),...deuxLignes(O['Blessings on Lighting and Thunder'][4].replace(' ,',','),'dont la force et la puissance remplissent le monde.'),
  titre('Un arc-en-ciel'),dire('On le regarde un instant, sans le fixer.'),...deuxLignes(O.Rainbow[2].replace(' ,',','),'qui Te souviens de l’alliance, fidèle à Ton alliance et qui tiens parole.')]},
 {id:'hagomel',groupe:'journee',titre:'Après un danger',nom:'Birkat hagomel',he:'ברכת הגומל',intro:'Après une maladie grave dont on a guéri, un danger auquel on a échappé ou une traversée en mer. On la dit devant dix hommes, le plus souvent à la synagogue.',blocs:[
  ...deuxLignes(SEF['Shabbat Shacharit'].HaGomel[6],'qui fais du bien même à ceux qui ne le méritent pas, et qui m’as comblé de bien.'),
  ...T(SEF['Shabbat Shacharit'].HaGomel[8],[['אמן','Amen. Que Dieu, qui t’a comblé de bien, te comble de tout bien. Sélah.',{role:'Tous'}]])]},
 {id:'mezouza',groupe:'journee',titre:'Poser une mézouza',nom:'Likboa mézouza',he:'לקבוע מזוזה',intro:'À droite en entrant, au début du tiers supérieur de la porte. Dis la bénédiction juste avant de la fixer.',blocs:deuxLignes(O.Mezuza[2].replace(' ,',','),`${MITSVA} de fixer une mézouza.`)},
 {id:'tevila',groupe:'journee',titre:'Tremper sa vaisselle',nom:'Tévilat kélim',he:'טבילת כלים',intro:'Pour de la vaisselle de table ou de cuisine, en métal ou en verre, achetée à un non-juif, même neuve. Dis la bénédiction juste avant de la tremper dans un mikvé.',blocs:[
  ...deuxLignes('בָּרוּךְ אַתָּה יְהֹוָה, אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כֵּלִים:',`${MITSVA} de tremper la vaisselle.`,{note:'Pour un seul objet, on dit « kéli » au lieu de « kélim ».'})]},
 {id:'bougies',groupe:'chabbat',titre:'Allumer les bougies',nom:'Hadlakat nérot',he:'הדלקת נרות',intro:'Le vendredi et les veilles de fête, avant l’heure indiquée sur l’accueil. Chez les sépharades, beaucoup disent la bénédiction avant d’allumer.',blocs:bougies(SEF['Shabbat Candle Lighting'][2])},
 {id:'havdala',groupe:'chabbat',titre:'Havdala, à la sortie de Chabbat',nom:'Havdala',he:'הבדלה',intro:INTRO_HAVDALA,blocs:[
  dire(FETE_EN_SEMAINE),
  titre('Des versets pour bien commencer'),
  ...V(H[1],[['Isaiah',41,27],['Micah',7,8],LUMIERE,['I_Samuel',18,14],['Genesis',6,8],'Ainsi, trouvons grâce et compréhension aux yeux de Dieu et des hommes.']),
  ...V(H[2],suite('Isaiah',60,1,2)),
  dire('Prends le verre dans la main droite.'),
  ...V(H[4],[['Psalms',116,13]]),
  ...T(c(H[5]),[['אנא','De grâce, Éternel, sauve-nous !',{note:'Deux fois.'}]]),...T(c(H[6]),[['אנא','De grâce, Éternel, donne-nous la réussite !',{note:'Deux fois.'}]]),
  ...T(H[7],[
    ['הצליחנו','Fais-nous réussir, fais réussir nos chemins et nos études, et envoie la bénédiction, l’abondance et la réussite dans tout le travail de nos mains,'],
    ['כדכתיב','comme il est écrit : « Il recevra la bénédiction de l’Éternel et la justice du Dieu de son salut. »'],
    ['ליהודים',LUMIERE],['וכתיב','Et il est écrit : « David réussissait dans tous ses chemins, et l’Éternel était avec lui. »'],['כן','Qu’il en soit toujours ainsi pour nous.']]),
  titre('Le vin'),
  ...T('סַבְרֵי מָרָנָן.',[['סברי','Avec votre attention.']]),...T('לְחַיִּים.',[['לחיים','À la vie !',{role:'Tous'}]]),
  ...deuxLignes(H[9],'qui crées le fruit de la vigne.'),
  titre('Les épices'),dire('Dis la bénédiction, puis sens les épices et fais-les passer.'),
  ...deuxLignes('בָּרוּךְ אַתָּה יְהֹוָה, אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, בּוֹרֵא מִינֵי בְשָׂמִים:','qui crées toutes sortes de parfums.',{note:'Pour du myrte ou un autre arbuste, on dit « atsé » au lieu de « miné » ; pour une herbe, « issbé ».'}),
  titre('La flamme'),dire('Dis la bénédiction, puis regarde tes ongles à la lumière de la bougie.'),
  ...deuxLignes(H[13],'qui crées les lumières du feu.'),
  titre('La séparation'),
  ...T(H[14],[['ברוך אתה',BENI],['המבדיל',HAMAVDIL],['ברוך אתה',HAMAVDIL_FIN,{cloture:true}]]),
  dire('Bois le verre, puis éteins la bougie. Si tu as bu tout le verre, dis ensuite Al hami’hya, version vin.')]},
 {id:'hanouka',groupe:'chabbat',titre:'Allumer les bougies de ’Hanouka',nom:'Nérot ’Hanouka',he:'נרות חנוכה',intro:'Chaque soir de ’Hanouka, juste avant d’allumer.',blocs:[
  ...deuxLignes(L[3],`${MITSVA} d’allumer la lumière de ’Hanouka.`),
  ...deuxLignes(L[4],'qui as fait des miracles pour nos pères, en ces jours-là, à cette époque.'),
  titre('Le premier soir seulement'),...deuxLignes(L[6].replace(' ,',','),CHEHEHEYANOU),
  titre('Après la première bougie'),
  ...T(L[8].replace(/[–-]/g,' '),[
    ['הנרות הללו','Nous allumons ces lumières pour les miracles, les délivrances et les merveilles que Tu as accomplis pour nos pères par Tes saints Cohanim.'],
    ['וכל שמונת','Pendant les huit jours de ’Hanouka, ces lumières sont saintes, et nous n’avons pas le droit de nous en servir, seulement de les regarder,'],
    ['כדי','pour remercier Ton Nom de Tes miracles, de Tes merveilles et de Tes délivrances.']]),
  titre('Psaume 30'),...V(L[9],suite('Psalms',30,1,13))]},
 ]};
