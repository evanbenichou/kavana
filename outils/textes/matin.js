// Traductions du matin communes aux deux rites, et le Hallel
import {T,V,R,suite,dire,titre,sansConsignes} from './outils.js';
import {TROIS_VERSETS} from './partages.js';
export const BENI='Béni sois-Tu, Éternel, notre Dieu, Roi du monde,';
export const MITSVA='qui nous as sanctifiés par Tes mitsvot et nous as ordonné';
export const F={
 mains:`${MITSVA} de laver nos mains.`,
 yatsar:'qui as formé l’homme avec sagesse et créé en lui des ouvertures et des cavités.',
 yatsarFin:'Béni sois-Tu, Éternel, qui guéris toute chair et accomplis des merveilles.',
 ame:'Mon Dieu, l’âme que Tu m’as donnée est pure.',
 ame2:'Tu l’as créée, Tu l’as formée, Tu l’as insufflée en moi et Tu la gardes en moi.',
 ame3:'Un jour, Tu me la reprendras, et Tu me la rendras dans les temps à venir.',
 ame4:'Tant que mon âme est en moi, je Te remercie, Éternel, mon Dieu et Dieu de mes pères, Maître de toutes les œuvres, Seigneur de toutes les âmes.',
 ameFin:'Béni sois-Tu, Éternel, qui rends les âmes aux morts.',
 coq:'qui donnes au coq l’intelligence de distinguer le jour de la nuit.',
 aveugles:'qui ouvres les yeux des aveugles.',prisonniers:'qui libères les prisonniers.',courbes:'qui redresses ceux qui sont courbés.',nus:'qui habilles ceux qui sont nus.',
 fatigue:'qui donnes de la force à celui qui est fatigué.',terre:'qui étends la terre sur les eaux.',pas:'qui prépares les pas de l’homme.',besoin:'qui m’as donné tout ce dont j’ai besoin.',
 force:'qui ceins Israël de force.',splendeur:'qui couronnes Israël de splendeur.',
 goy:'qui ne m’as pas fait non-juif.',esclave:'qui ne m’as pas fait esclave.',homme:'qui ne m’as pas fait femme.',
 torah:`${MITSVA} de nous occuper des paroles de la Torah.`,
 choisis:'qui nous as choisis parmi tous les peuples et nous as donné Ta Torah.',donneTorah:'Béni sois-Tu, Éternel, qui donnes la Torah.',
 mesure:'Voici les choses qui n’ont pas de mesure fixée : le coin du champ laissé aux pauvres, les premiers fruits, la visite au Temple, la bonté et l’étude de la Torah.',
 fruits:'Voici celles dont on goûte les fruits dans ce monde, et dont le capital demeure pour le monde à venir :',
 tallit:`${MITSVA} de nous envelopper dans le tsitsit.`,tefilines:`${MITSVA} de mettre les téfilines.`,
};
/** Une bénédiction courte : [texte hébreu, traduction, options] */
export const courte=(t,fr,o={})=>T(sansConsignes(t),[['ברוך',`${BENI} ${fr}`,o]]);
export const INTRO_PSAUMES='Les cinq derniers psaumes. Chacun commence et finit par « Haléluya ».';
export const YEHI_KHEVOD=(egal)=>[['Psalms',104,31],['Psalms',113,2],['Psalms',113,3],['Psalms',113,4],['Psalms',135,13],['Psalms',103,19],['I_Chronicles',16,31],'L’Éternel règne, l’Éternel a régné, l’Éternel régnera à tout jamais.',['Psalms',10,16],['Psalms',33,10],['Proverbs',19,21],['Psalms',33,11],['Psalms',33,9],['Psalms',132,13],['Psalms',135,4],['Psalms',94,14],...egal];
export const DAVID=[['I_Chronicles',29,10],['I_Chronicles',29,11],['I_Chronicles',29,12],['I_Chronicles',29,13],'Que l’on bénisse Ton Nom glorieux, élevé au-dessus de toute bénédiction et de toute louange.',...suite('Nehemiah',9,6,11)];
export const MER_FIN=[['Psalms',22,29],'Des libérateurs monteront sur la montagne de Sion pour juger la montagne d’Essav, et la royauté sera à l’Éternel.',['Zechariah',14,9]];
export const SHABBAT=['premier','deuxième','troisième','quatrième','cinquième','sixième'];
export const PSAUMES_DU_JOUR=[[24,1,10],[48,1,15],[82,1,8],[94,1,23],[81,1,17],[93,1,5]];
export const levites=(i)=>`Aujourd’hui est le ${SHABBAT[i]} jour de la semaine. Voici le chant que les Lévites disaient au Temple :`;

/* ---------- Le Hallel ---------- */
const h=(t)=>sansConsignes(t).replace(/ - /g,' ').replace(/\|/g,' ');
/** H : texte sépharade du Hallel ; psaumes identiques dans les deux rites */
export const psaumesDuHallel=(H)=>{
  const entier={si:'hallelEntier'};const deux={note:'Deux fois.'};
  return [
    titre('Psaume 113'),...V(h(H[5]),suite('Psalms',113,1,9)),
    titre('Psaume 114'),...V(h(H[6]),suite('Psalms',114,1,8)),
    titre('Psaume 115'),...V(H[8],suite('Psalms',115,1,11),entier),...V(h(H[9]),[['Psalms',115,12],['Psalms',115,13],['Psalms',115,14],['Psalms',115,15],['Psalms',115,16],['Psalms',115,17],['Psalms',115,18]]),
    titre('Psaume 116'),...V(H[11],suite('Psalms',116,1,11),entier),...V(h(H[12]),suite('Psalms',116,12,19)),
    titre('Psaume 117'),...V(h(H[13]),suite('Psalms',117,1,2)),
    titre('Psaume 118'),dire('Avec un minyan, l’officiant dit chaque ligne et l’assemblée répond « Hodou ».',{si:'minyan'}),
    ...[1,2,3,4].flatMap((n)=>V(h(H[13+n]),[['Psalms',118,n]])),
    ...V(h(H[18]),suite('Psalms',118,5,20)),
    ...V(h(H[19]),suite('Psalms',118,21,24),deux),
    ...T(h(H[20]),[['אנא','De grâce, Éternel, sauve-nous !',deux]]),
    ...T(h(H[21]),[['אנא','De grâce, Éternel, donne-nous la réussite !',deux]]),
    ...V(h(H[22]),suite('Psalms',118,26,29),deux)];
};
export const INTRO_HALLEL='Des psaumes de joie et de remerciement, dits debout.';
export {TROIS_VERSETS,R};
