// Textes de l'appli regroupés ici pour être faciles à corriger.

export const NOM_APPLI = 'Kavana';

export const RITES = [
  { id: 'sepharade', nom: 'Sépharade' },
  { id: 'ashkenaze', nom: 'Ashkénaze' },
  { id: 'inconnu', nom: 'Je ne sais pas', detail: 'On commence en sépharade, tu pourras changer.' },
];

export const NIVEAUX = [
  { id: 'debut', nom: 'Je débute', detail: 'On avance pas à pas.' },
  { id: 'parfois', nom: 'Je prie parfois', detail: 'On t’aide à trouver ton rythme.' },
  { id: 'toujours', nom: 'Je prie tous les jours', detail: 'On te garde à l’heure.' },
];

export const CHOIX_OBJECTIFS = [
  { id: 'une', nom: 'Une prière par jour', detail: 'Pour prendre le rythme.' },
  { id: 'minha', nom: 'Ne plus rater Minha', detail: 'La plus facile à oublier en pleine journée.' },
  { id: 'tefilines', nom: 'Mettre les téfilines chaque matin', detail: 'Sauf Chabbat et fêtes.' },
  { id: 'trois', nom: 'Prier les trois prières', detail: 'Cha’harit, Minha et Arvit.' },
];

export const DELAIS = [5, 10, 15, 30, 45];

/** Explications affichées quand on touche un horaire */
export const ZMANIM = [
  { id: 'aube', groupe: 'Matin', nom: 'Aube', texte: 'Première lueur du jour. Cha’harit devient possible si tu ne peux pas attendre le lever du soleil.' },
  { id: 'tefilines', groupe: 'Matin', nom: 'Tallit et téfilines', texte: 'Il fait assez clair pour reconnaître quelqu’un à deux mètres. On peut mettre le tallit et les téfilines, avec leurs bénédictions. Selon les avis, c’est un peu plus tôt ou un peu plus tard.' },
  { id: 'lever', groupe: 'Matin', nom: 'Lever du soleil', texte: 'Le meilleur moment pour commencer l’Amida de Cha’harit.' },
  { id: 'finChemaTot', groupe: 'Matin', nom: 'Limite stricte du Chéma', texte: 'Fin de la 3e heure selon le Maguen Avraham, qui compte les heures de l’aube à la nuit noire. Lire le Chéma avant convient à tous les avis.' },
  { id: 'finChema', groupe: 'Matin', nom: 'Limite du Chéma', texte: 'Dernier moment pour lire le Chéma du matin : fin de la 3e heure solaire, selon le Gaon de Vilna.' },
  { id: 'finChaharitTot', groupe: 'Matin', nom: 'Limite stricte de Cha’harit', texte: 'Fin de la 4e heure selon le Maguen Avraham.' },
  { id: 'finChaharit', groupe: 'Matin', nom: 'Limite de Cha’harit', texte: 'Fin de la 4e heure solaire. En retard ? Tu peux encore prier jusqu’au milieu du jour.' },
  { id: 'midi', groupe: 'Après-midi', nom: 'Milieu du jour', texte: 'Le soleil est au plus haut, à mi-chemin entre son lever et son coucher.' },
  { id: 'minhaGuedola', groupe: 'Après-midi', nom: 'Minha Guedola', texte: 'Une demi-heure solaire après le milieu du jour, et jamais moins de 30 minutes. Minha peut commencer.' },
  { id: 'minhaKetana', groupe: 'Après-midi', nom: 'Minha Ketana', texte: 'Deux heures et demie solaires avant le coucher du soleil. Beaucoup préfèrent prier Minha à partir d’ici.' },
  { id: 'plag', groupe: 'Après-midi', nom: 'Plag Haminha', texte: 'Une heure et quart solaire avant le coucher du soleil. Certains prient déjà Arvit à partir d’ici.' },
  { id: 'coucher', groupe: 'Soir et nuit', nom: 'Coucher du soleil', texte: 'Limite de Minha et des téfilines. Le vendredi et les veilles de fête, c’est plus tôt : avant les bougies. Certains avis laissent encore quelques minutes à Minha : demande à ton rabbin. Au calendrier hébraïque, le jour suivant commence.' },
  { id: 'nuit', groupe: 'Soir et nuit', nom: 'Tombée de la nuit', texte: 'Trois petites étoiles sont visibles : le soleil est à 8,5° sous l’horizon. Chabbat se termine et Arvit commence. Les jeûnes finissent quelques minutes plus tôt.' },
  { id: 'rabbenouTam', groupe: 'Soir et nuit', nom: 'Nuit de Rabbénou Tam', texte: 'Un avis plus tardif sur la tombée de la nuit. Certains attendent cette heure pour finir Chabbat.' },
  { id: 'minuit', groupe: 'Soir et nuit', nom: 'Milieu de la nuit', texte: 'À mi-chemin entre le coucher et le lever du soleil. Le mieux est de dire Arvit avant.' },
];

/** À la place de « Tallit et téfilines », les jours sans téfilines */
export const TALLIT_SEUL = { nom: 'Tallit, sans téfilines', texte: 'Il fait assez clair pour reconnaître quelqu’un à deux mètres. On peut mettre le tallit, avec sa bénédiction. Pas de téfilines ce jour-là.' };

/** Ce qui s'ajoute aux horaires certains jours (voir horairesDuJour) : [explication, autre nom dans la liste] */
export const EN_PLUS = {
  Bougies: ['Allume à cette heure, et jamais après le coucher du soleil. Les téfilines et Minha se font avant.'],
  'Bougies et début du jeûne': ['Allume à cette heure, et jamais après le coucher du soleil. Minha et le dernier repas se font avant.'],
  Havdala: ['C’est la fin de Chabbat ou de la fête. La havdala se dit avant de manger.'],
  'Fin du jeûne et havdala': ['C’est la fin de Kippour. La havdala se dit avant de manger.'],
  'Début du jeûne': ['À partir d’ici, on ne mange plus et on ne boit plus.'],
  'Fin du jeûne': ['On peut de nouveau manger et boire.'],
  'Recherche du ’hamets': ['À la lumière d’une bougie, dans toute la maison, dès la tombée de la nuit.'],
  '’Hamets : dernière bouchée': ['Après cette heure, on ne mange plus de ’hamets, jusqu’à la fin de Pessa’h.'],
  '’Hamets : tout est brûlé': ['Avant cette heure, on brûle ce qui reste, et on l’annule.'],
  'Méguila du soir': ['À partir de la tombée de la nuit, et jusqu’à l’aube.', 'Début de la Méguila du soir'],
  'Méguila du jour': ['Du lever au coucher du soleil.', 'Début de la Méguila du jour'],
  'Repas et cadeaux': ['Avant cette heure, la Méguila est écoutée, les cadeaux sont donnés et le repas est commencé.', 'Limite : Méguila, cadeaux, repas'],
};

/** Mots à proposer dans la recherche, tant que rien n'est tapé */
export const IDEES_RECHERCHE = ['Chéma', 'Avocat', 'Psaume 121', 'Voyage', 'Guérison', 'Noa’h', 'Merci', 'Alénou'];

/** Autres mots qui mènent à une prière ou à une bénédiction (sans accents, orthographes courantes) */
export const MOTS_CLES = {
  reveil: 'mode ani modeh matin lever elohai nechama birkot hachahar',
  torah: 'etude etudier birkot hatorah',
  tallit: 'tefilines tefillin phylacteres tsitsit chale',
  entree: 'ma tovu adon olam synagogue',
  chema: 'ecoute israel shema israel kriat chema krichma',
  amida: 'chemone esre shmone dix huit silence debout boussole direction mizrah',
  tahanoun: 'supplication pardon vidoui confession nefilat apayim',
  avinou: 'notre pere notre roi avinu malkenu',
  hallel: 'louange roch hodech hanouka',
  'lecture-torah': 'montee appele alya aliya',
  omer: 'sefirat haomer compter',
  alenou: 'aleinu fin conclusion',
  'hatsi-kaddich': 'demi kaddich deuil kadish',
  psaumes: 'tehilim tehillim pessouke dezimra',
  'psaume-du-jour': 'tehilim tehillim chir chel yom',
  psaume: 'tehilim tehillim',
  hodou: 'tehilim tehillim',
  achre: 'tehilim psaume 145 tehila ledavid',
  ledavid: 'tehilim tehillim',
  'barkhi-nafchi': 'tehilim tehillim',
  mains: 'netila ablutions laver kvarta natla',
  pain: 'motsi hala halla matsa sandwich pizza',
  mezonot: 'gateau pates riz biscuit cereales couscous cookie',
  vin: 'kiddouch kidoush raisin pri hagefen gefen',
  arbre: 'fruit pomme orange datte amande pri haets',
  terre: 'legume tomate banane fraise melon pomme de terre pri haadama',
  chehakol: 'eau viande poulet poisson oeuf fromage lait chocolat cafe the jus boire shehakol',
  'birkat-hamazon': 'action de graces apres le repas pain birkat amazone bircat zimoun',
  'al-hamihya': 'meein chaloch gateau vin raisin figue grenade olive datte apres',
  'bore-nefachot': 'eau fruit legume viande boisson apres',
  'acher-yatsar': 'toilettes wc corps sante asher',
  'tefilat-haderekh': 'route avion train voiture trajet vacances derech',
  'chema-coucher': 'nuit dormir sommeil hamapil coucher lit soir',
  cheheheyanou: 'nouveau fruit vetement premiere fois sheheheyanu',
  parfums: 'odeur epices besamim fleur',
  nature: 'orage foudre montagne pluie',
  hagomel: 'accident maladie guerison gomel',
  mezouza: 'porte maison demenagement appartement',
  tevila: 'mikve keli ustensile assiette verre',
  bougies: 'vendredi allumage lumieres neirot fete yom tov',
  havdala: 'samedi soir motsae vin epices fin de chabbat havdalah',
  hanouka: 'hanoukia menora hanoukka miracle',
};

/** D'où viennent les textes, et ce qu'il reste à faire */
export const A_PROPOS_DES_TEXTES = {
  sources: {
    sepharade: ['Hébreu : siddour Edot HaMizrach de Torat Emet, libre de droits, publié par Sefaria.'],
    ashkenaze: [
      'Hébreu : The Metsudah Siddur, Metsudah Publications, 1981 (licence CC BY), publié par Sefaria.',
      'Pour une partie des Bérakhot : siddour ashkénaze de Daat, libre de droits, publié par Sefaria.',
    ],
  },
  psaumes: 'Psaumes et versets de la Bible en français : Bible du Rabbinat, 1899, libre de droits.',
  etude: [
    'Téhilim et Tanakh : hébreu de tanach.us et Bible du Rabbinat, 1899, libres de droits, publiés par Sefaria.',
    'Michna : hébreu de Torat Emet, traduction de Moïse Schwab (1878-1890), libres de droits, publiés par Sefaria. Elle ne couvre pas tous les traités. Les Pirké Avot et quelques passages manquants ont été traduits pour l’appli.',
    'Les parachiot racontées ont été écrites pour l’appli, d’après le texte de la Torah. Le découpage en sept parties vient de Hebcal.',
    'Les bénédictions des aliments viennent de plusieurs listes rabbiniques comparées entre elles. Quand les avis diffèrent, c’est écrit.',
  ],
  provisoire: [
    'Le reste du français a été traduit pour l’appli, et la phonétique est produite par un programme. Les deux sont une première version.',
    'Un rabbin de chaque rite doit relire l’ensemble avant la publication, avec la liste des aliments, les parachiot racontées et les hilloulot. Dans l’hébreu, des fautes de frappe de la source ont été corrigées.',
    'En attendant, garde ton siddour habituel à portée de main.',
  ],
  manque: [
    'Les offices de Chabbat et des fêtes, et le Kiddouch.',
    'Moussaf, à Roch ’Hodech et à ’Hol Hamoed.',
    'Dans Cha’harit, le passage lu le lundi et le jeudi. La paracha entière est dans Étude.',
    'Les Kinot de Ticha Béav, et la phonétique du Tanakh et de la Michna.',
    'Les Séli’hot des jours de jeûne et le Vidouï de la veille de Kippour.',
    'Des passages d’étude du matin, comme la ligature d’Its’hak.',
    'Dans Birkat hamazon, les passages de Chabbat et des fêtes.',
  ],
};

export const LIRE_LA_PHONETIQUE = [
  ['’h', 'un h raclé au fond de la gorge, comme la jota espagnole'],
  ['kh', 'le même son, comme à la fin de « baroukh »'],
  ['é', 'toujours clair, comme dans « été »'],
  ['ou', 'comme dans « loup »'],
  ['ch', 'comme dans « chat »'],
  ['g', 'toujours dur, comme dans « gare »'],
  ['én, an', 'on entend le n : « amén » finit comme « semaine »'],
];

/** Écrans pas encore construits */
export const BIENTOT = {
  communaute: {
    titre: 'Communauté', quand: 'Cet écran arrivera plus tard', progres: 0.3,
    texte: 'Trouver un minyan près de toi et t’encourager entre amis, si tu le souhaites.',
  },
};
