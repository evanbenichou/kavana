// Les bénédictions du quotidien : ce qui est commun aux deux rites
import {T,mots,dire,titre} from './outils.js';
import {BENI,MITSVA,F} from './matin.js';
import {RAHOUM,chema} from './partages.js';
export {BENI,MITSVA,F,RAHOUM,chema};
/** Bénédiction courte en deux lignes : le début, toujours le même, puis la fin */
export const deuxLignes=(t,fr,o={})=>T(t,[['ברוך אתה',BENI],[finDe(t),fr,{cloture:true,...o}]]);
const finDe=(t)=>{const m=mots(t).map((x)=>x.cs[0]);return m[m.indexOf('העולם')+1];}; // premier mot après « Roi du monde »

export const GROUPES=[
 {id:'avant',titre:'Avant de manger ou de boire'},
 {id:'apres',titre:'Après avoir mangé'},
 {id:'journee',titre:'Dans la journée'},
 {id:'chabbat',titre:'Chabbat et fêtes'},
];
export const ALIMENTS={
 pain:'Le pain',mezonot:'Gâteaux, pâtes, riz',vin:'Vin et jus de raisin',arbre:'Fruits des arbres',terre:'Légumes et fruits de la terre',chehakol:'Viande, poisson, lait, eau',
};
export const AIDE={
 pain:'Lave-toi d’abord les mains avec la bénédiction, puis dis celle-ci sans parler entre les deux.',
 mezonot:'Pour ce qui est fait avec les cinq céréales (blé, orge, épeautre, avoine, seigle) sans être du pain : gâteaux, biscuits, pâtes, semoule. Et pour le riz.',
 vin:'Seulement pour le vin et le jus de raisin.',
 arbre:'Pomme, orange, raisin, datte, amande… Les fruits d’un arbre qui reste d’une année sur l’autre.',
 terre:'Carotte, tomate, pomme de terre… et les fruits qui repoussent chaque année, comme la banane, la fraise ou le melon.',
 chehakol:'Pour ce qui ne pousse pas de la terre (viande, poisson, œufs, lait, fromage, eau) et pour les boissons, sauf le vin et le jus de raisin.',
};
export const FR_ALIMENTS={
 pain:'qui fais sortir le pain de la terre.',mezonot:'qui crées toutes sortes de nourritures.',vin:'qui crées le fruit de la vigne.',arbre:'qui crées le fruit de l’arbre.',terre:'qui crées le fruit de la terre.',chehakol:'par la parole de qui tout existe.',
};
export const NOMS_ALIMENTS={pain:['Hamotsi','המוציא'],mezonot:['Boré miné mézonot','בורא מיני מזונות'],vin:['Boré péri haguéfén','בורא פרי הגפן'],arbre:['Boré péri haéts','בורא פרי העץ'],terre:['Boré péri haadama','בורא פרי האדמה'],chehakol:['Chéhakol','שהכל']};
export const CHOIX_AL_HAMIHYA=[{id:'mezonot',titre:'Gâteau, pâtes, biscuit'},{id:'vin',titre:'Vin ou jus de raisin'},{id:'sept',titre:'Raisin, figue, grenade, olive ou datte'}];
/** Al hami’hya : les lignes qui dépendent de ce qu'on a mangé. Le « et » du début n'apparaît que si une ligne précède. */
export const debutAlHamihya=()=>[
 ...T('עַל הַמִּחְיָה וְעַל הַכַּלְכָּלָה,',[['על','pour la subsistance et pour la nourriture,']],{si:'mezonot'}),
 ...T('עַל הַגֶּפֶן וְעַל פְּרִי הַגֶּפֶן,',[['על','pour la vigne et pour le fruit de la vigne,']],{si:'vin+!mezonot'}),
 ...T('וְעַל הַגֶּפֶן וְעַל פְּרִי הַגֶּפֶן,',[['ועל','et pour la vigne et pour le fruit de la vigne,']],{si:'vin+mezonot'}),
 ...T('עַל הָעֵץ וְעַל פְּרִי הָעֵץ,',[['על','pour l’arbre et pour le fruit de l’arbre,']],{si:'sept+!mezonot+!vin'}),
 ...T('וְעַל הָעֵץ וְעַל פְּרִי הָעֵץ,',[['ועל','et pour l’arbre et pour le fruit de l’arbre,']],{si:'sept+dejaUn'})];
export const finAlHamihya=(long)=>[
 ...T('וְעַל הַמִּחְיָה וְעַל הַכַּלְכָּלָה.',[['ועל','pour la subsistance et pour la nourriture.']],{si:'mezonot'}),
 ...T('וְעַל פְּרִי הַגֶּפֶן.',[['ועל','pour le fruit de la vigne.']],{si:'vin'}),
 ...T('וְעַל הַפֵּרוֹת.',[['ועל','pour les fruits.']],{si:'sept'}),
 ...T('בָּרוּךְ אַתָּה יְהֹוָה, עַל הָאָרֶץ',[['ברוך אתה','Béni sois-Tu, Éternel, pour la terre',{cloture:true}]]),
 ...T(long?'וְעַל הַמִּחְיָה וְעַל הַכַּלְכָּלָה:':'וְעַל הַמִּחְיָה:',[['ועל',long?'et pour la subsistance et la nourriture.':'et pour la subsistance.',{cloture:true}]],{si:'mezonot'}),
 ...T('וְעַל פְּרִי הַגֶּפֶן:',[['ועל','et pour le fruit de la vigne.',{cloture:true}]],{si:'vin'}),
 ...T('וְעַל הַפֵּרוֹת:',[['ועל','et pour les fruits.',{cloture:true}]],{si:'sept'}),
 dire('Pour un produit d’Israël, la fin change : « mi’hyata » au lieu de « hami’hya », « gafna » au lieu de « haguéfén », « pérotéha » au lieu de « hapérot ».')];
export const fetesAlHamihya=(rh,p,s)=>[
 ...T(rh,[['וזכרנו','Souviens-Toi de nous pour le bien, en ce jour de Roch ’Hodech.']],{si:'rochHodech',ajout:'yaale'}),
 ...T(p,[['ושמחנו','Réjouis-nous en ce jour de la fête de Pessa’h.']],{si:'holPessah',ajout:'yaale'}),
 ...T(s,[['ושמחנו','Réjouis-nous en ce jour de la fête de Souccot.']],{si:'holSouccot',ajout:'yaale'})];
export const LUMIERE='Pour les Juifs, il y eut la lumière, la joie, l’allégresse et l’honneur.';
export const HAMAVDIL='qui sépares le saint de l’ordinaire, la lumière de l’obscurité, Israël des autres peuples, et le septième jour des six jours de travail.';
export const HAMAVDIL_FIN='Béni sois-Tu, Éternel, qui sépares le saint de l’ordinaire.';
export const INTRO_HAVDALA='À la sortie de Chabbat, après la tombée de la nuit et avant de manger. Prépare un verre de vin, des épices et une bougie à plusieurs mèches.';
export const FETE_EN_SEMAINE='À la sortie d’une fête qui n’est pas un Chabbat, on dit seulement le vin et la séparation. À la sortie de Kippour, on garde aussi la lumière. Si Ticha Béav commence à la sortie de Chabbat, on dit seulement la flamme ce soir-là ; le lendemain, après le jeûne, le vin et la séparation.';
export const CHEHEHEYANOU='qui nous as fait vivre, nous as maintenus et nous as fait arriver à ce moment.';
export const HRHM='Que le Compatissant ';
export const ANGE='Que l’ange qui m’a délivré de tout mal bénisse ces enfants. Que mon nom soit rappelé par eux, avec celui de mes pères, Avraham et Yits’hak, et qu’ils se multiplient sur la terre.';
/** Ce qu'on dit ensuite : proposé au bas de la page */
export const SUITES={
 mains:{id:'pain',titre:'Puis la bénédiction du pain'},
 pain:{id:'birkat-hamazon',titre:'Après le repas : Birkat hamazon'},
 mezonot:{id:'al-hamihya',titre:'Après avoir mangé : Al hami’hya',choix:'mezonot'},
 vin:{id:'al-hamihya',titre:'Après avoir bu : Al hami’hya',choix:'vin'},
 arbre:{id:'bore-nefachot',titre:'Après avoir mangé : Boré néfachot'},
 terre:{id:'bore-nefachot',titre:'Après avoir mangé : Boré néfachot'},
 chehakol:{id:'bore-nefachot',titre:'Ensuite : Boré néfachot'},
 havdala:{id:'al-hamihya',titre:'Après le vin : Al hami’hya',choix:'vin'},
};
/** Allumage : la formule change pour une fête */
const DEBUT_ALLUMAGE='בָּרוּךְ אַתָּה יְהֹוָה, אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו, וְצִוָּנוּ לְהַדְלִיק נֵר ';
export const bougies=(chabbat)=>[
 titre('Pour Chabbat'),...deuxLignes(chabbat,`${MITSVA} d’allumer la lumière de Chabbat.`),
 titre('Pour une fête'),...deuxLignes(DEBUT_ALLUMAGE+'שֶׁל יוֹם טוֹב:',`${MITSVA} d’allumer la lumière de la fête.`),
 titre('Pour une fête qui tombe un Chabbat'),...deuxLignes(DEBUT_ALLUMAGE+'שֶׁל שַׁבָּת וְשֶׁל יוֹם טוֹב:',`${MITSVA} d’allumer la lumière de Chabbat et de la fête.`),
 dire('Ajouter ou non Chéhé’héyanou à l’allumage d’une fête dépend de l’usage de ta famille.'),
 titre('Pour Kippour'),dire('Certaines familles allument sans bénédiction : suis ton usage.'),...deuxLignes(DEBUT_ALLUMAGE+'שֶׁל יוֹם הַכִּפּוּרִים:',`${MITSVA} d’allumer la lumière de Kippour.`),
 titre('Pour Kippour, quand c’est Chabbat'),...deuxLignes(DEBUT_ALLUMAGE+'שֶׁל שַׁבָּת וְשֶׁל יוֹם הַכִּפּוּרִים:',`${MITSVA} d’allumer la lumière de Chabbat et de Kippour.`),
];
