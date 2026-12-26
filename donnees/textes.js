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
  { id: 'tefilines', nom: 'Mettre les téfilines chaque matin', detail: 'Sauf Chabbat et fêtes. Suivi avec Cha’harit pour l’instant.' },
  { id: 'trois', nom: 'Prier les trois prières', detail: 'Cha’harit, Minha et Arvit.' },
];

export const DELAIS = [5, 10, 15, 30, 45];

/** Explications affichées quand on touche un horaire */
export const ZMANIM = [
  { id: 'aube', nom: 'Aube', texte: 'Première lueur du jour. Cha’harit devient possible si tu ne peux pas attendre le lever du soleil. Le tallit et les téfilines se mettent un peu plus tard, quand il fait assez clair pour reconnaître quelqu’un.' },
  { id: 'lever', nom: 'Lever du soleil', texte: 'Le meilleur moment pour commencer l’Amida de Cha’harit.' },
  { id: 'finChema', nom: 'Limite du Chéma', texte: 'Dernier moment pour lire le Chéma du matin : fin de la 3e heure solaire, selon le Gaon de Vilna.' },
  { id: 'finChaharit', nom: 'Limite de Cha’harit', texte: 'Fin de la 4e heure solaire. En retard ? Tu peux encore prier jusqu’au milieu du jour.' },
  { id: 'midi', nom: 'Milieu du jour', texte: 'Le soleil est au plus haut, à mi-chemin entre son lever et son coucher.' },
  { id: 'minhaGuedola', nom: 'Minha Guedola', texte: 'Une demi-heure solaire après le milieu du jour, et jamais moins de 30 minutes. Minha peut commencer.' },
  { id: 'minhaKetana', nom: 'Minha Ketana', texte: 'Deux heures et demie solaires avant le coucher du soleil. Beaucoup préfèrent prier Minha à partir d’ici.' },
  { id: 'plag', nom: 'Plag Haminha', texte: 'Une heure et quart solaire avant le coucher du soleil. Certains prient déjà Arvit à partir d’ici.' },
  { id: 'coucher', nom: 'Coucher du soleil', texte: 'Limite de Minha. Après, certains avis laissent encore quelques minutes : demande à ton rabbin. Au calendrier hébraïque, le jour suivant commence.' },
  { id: 'nuit', nom: 'Tombée de la nuit', texte: 'Trois petites étoiles sont visibles : le soleil est à 8,5° sous l’horizon. Chabbat se termine et Arvit commence. Les jeûnes finissent quelques minutes plus tôt.' },
];

/** Mots à proposer dans la recherche, tant que rien n'est tapé */
export const IDEES_RECHERCHE = ['Chéma', 'Modé ani', 'Voyage', 'Guérison', 'Merci', 'Eau', 'Paix', 'Alénou'];

/** Autres mots qui mènent à une prière ou à une bénédiction (sans accents, orthographes courantes) */
export const MOTS_CLES = {
  reveil: 'mode ani modeh matin lever elohai nechama birkot hachahar',
  torah: 'etude etudier birkot hatorah',
  tallit: 'tefilines tefillin phylacteres tsitsit chale',
  entree: 'ma tovu adon olam synagogue',
  chema: 'ecoute israel shema israel kriat chema krichma',
  amida: 'chemone esre shmone dix huit silence debout',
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
  provisoire: [
    'Le reste du français a été traduit pour l’appli, et la phonétique est produite par un programme. Les deux sont une première version.',
    'Un rabbin de chaque rite doit relire l’ensemble avant la publication, hébreu compris : des fautes de frappe de la source ont été corrigées.',
    'En attendant, garde ton siddour habituel à portée de main.',
  ],
  manque: [
    'Les offices de Chabbat et des fêtes, et le Kiddouch.',
    'Moussaf, à Roch ’Hodech et à ’Hol Hamoed.',
    'Le texte de la lecture de la Torah, la Méguila d’Esther et les Kinot.',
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
  mitsvot: {
    titre: 'Mitsvot', quand: 'Cet écran arrive bientôt', progres: 0.6,
    texte: 'Ta liste du jour à cocher : téfilines, tsitsit, birkat hamazon, étude, tsédaka. Avec ton historique.',
  },
  calendrier: {
    titre: 'Calendrier', quand: 'Cet écran arrive bientôt', progres: 0.6,
    texte: 'Le mois hébraïque, les fêtes expliquées, les jeûnes, la conversion de dates et tes yahrzeits.',
  },
  communaute: {
    titre: 'Communauté', quand: 'Cet écran arrivera plus tard', progres: 0.3,
    texte: 'Trouver un minyan près de toi et t’encourager entre amis, si tu le souhaites.',
  },
};
