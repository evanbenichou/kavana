// Les mitsvot que l'on peut suivre. Textes regroupés ici pour être faciles à corriger. À FAIRE RELIRE PAR UN RABBIN.
//
// quoi : en quelques mots, pour choisir ; detail : ce que l'on lit dans la liste du jour (l'heure utile peut le remplacer)
// sauf : jours où elle ne se fait pas ('saint' = Chabbat et fêtes, 'kippour', '9-av')
// repas : un jour de jeûne, elle attend la nuit ; detailSaint : ce que l'on lit un jour de Chabbat ou de fête (pas de téléphone)
// siBesoin : seulement si l'occasion se présente, elle ne manque donc jamais à la liste
// lien : texte de l'appli à ouvrir, { priere, id, bloc : passage où commencer }, { vue: partie de l'onglet Siddour } ou { etude: page à ouvrir }

export const MOMENTS = [['matin', 'Le matin'], ['journee', 'Dans la journée'], ['soir', 'Le soir']];

export const MITSVOT = [
  { id: 'mode-ani', moment: 'matin', nom: 'Modé ani', he: 'מודה אני', quoi: 'Un merci dès le réveil', detail: 'Dès le réveil',
    texte: 'Une seule phrase, avant même de te lever : merci de m’avoir rendu mon âme.', lien: { titre: 'Lire Modé ani', priere: 'chaharit', id: 'reveil' } },
  { id: 'netilat', moment: 'matin', nom: 'Nétilat yadayim', he: 'נטילת ידיים', quoi: 'Se laver les mains au réveil', detail: 'Au réveil, trois fois chaque main',
    texte: 'Au réveil, on verse de l’eau avec un récipient, trois fois sur chaque main, en alternant : la droite, puis la gauche. Ensuite, on dit la bénédiction. À Ticha Béav et à Kippour, on ne mouille que les doigts.', lien: { titre: 'Lire la bénédiction', priere: 'chaharit', id: 'reveil', bloc: 4 } },
  { id: 'tefilines', moment: 'matin', nom: 'Téfilines', he: 'תפילין', quoi: 'Le matin, sauf Chabbat et fêtes', detail: 'Le matin', sauf: ['saint'],
    texte: 'Deux boîtes de cuir avec des passages de la Torah, l’une sur le bras, près du cœur, l’autre sur la tête. Le mieux, c’est le matin. Oublié ? C’est possible jusqu’au coucher du soleil ou, le vendredi et les veilles de fête, avant l’allumage des bougies. Jamais à Chabbat ni aux fêtes, qui sont déjà un signe entre D. et nous.',
    lien: { titre: 'Comment les mettre', priere: 'chaharit', id: 'tallit' } },
  { id: 'tsitsit', moment: 'matin', nom: 'Tsitsit', he: 'ציצית', quoi: 'Des franges à porter dans la journée', detail: 'Toute la journée',
    texte: 'Des franges aux quatre coins d’un vêtement. En les voyant, on se souvient des mitsvot.' },
  { id: 'chema-matin', moment: 'matin', nom: 'Chéma du matin', he: 'קריאת שמע', quoi: '« Écoute Israël », avant l’heure limite', detail: 'Avant l’heure limite',
    texte: 'Si tu ne fais pas tout Cha’harit, garde au moins le Chéma. Il se lit avant la fin de la troisième heure du jour.', lien: { titre: 'Lire le Chéma', priere: 'chaharit', id: 'chema' } },

  { id: 'berakhot', moment: 'journee', nom: 'Bérakhot', he: 'ברכות', quoi: 'Un merci avant de manger et de boire', detail: 'Avant de manger et de boire', sauf: ['kippour'], repas: true,
    texte: 'Quelques mots avant chaque aliment, pour dire merci avant de se servir.', lien: { titre: 'Voir les Bérakhot', vue: 'berakhot' } },
  { id: 'birkat-hamazon', moment: 'journee', nom: 'Birkat hamazon', he: 'ברכת המזון', quoi: 'Le merci après un repas avec du pain', detail: 'Si tu as mangé du pain', siBesoin: true, sauf: ['kippour'], repas: true,
    texte: 'Le remerciement après un repas avec du pain. Pas de pain aujourd’hui ? Elle ne te manquera pas.', lien: { titre: 'Lire Birkat hamazon', priere: 'berakhot', id: 'birkat-hamazon' } },
  { id: 'cacherout', moment: 'journee', nom: 'Manger cacher', he: 'כשרות', detail: 'Un repas à la fois', sauf: ['kippour'], repas: true,
    texte: 'Choisir un aliment cacher, séparer la viande et le lait… Avance à ton rythme, chaque pas compte.' },
  { id: 'etude', moment: 'journee', nom: 'Étude', he: 'תלמוד תורה', detail: 'Même cinq minutes', sauf: ['9-av'],
    texte: 'Un passage de Torah, une michna, un cours écouté en chemin. La régularité compte plus que la durée.', lien: { titre: 'Choisir un texte', vue: 'etude' } },
  { id: 'paracha', moment: 'journee', nom: 'Paracha', he: 'פרשת השבוע', quoi: 'Le texte de la semaine, un peu chaque jour', detail: 'Celle de la semaine', sauf: ['9-av'],
    texte: 'La paracha est divisée en sept parties, une pour chaque jour. Dimanche la première, lundi la deuxième : à Chabbat, tu as tout lu.', lien: { titre: 'Lire la paracha', etude: 'paracha' } },
  { id: 'tsedaka', moment: 'journee', nom: 'Tsédaka', he: 'צדקה', quoi: 'Donner, même une petite pièce', detail: 'Même une petite pièce', sauf: ['saint'],
    texte: 'Donner un peu, mais souvent. Beaucoup gardent une boîte à la maison et la vident quand elle est pleine.' },
  { id: 'hessed', moment: 'journee', nom: 'Un geste de bonté', he: 'חסד', detail: 'Aider, appeler, écouter', detailSaint: 'Aider, accueillir, écouter',
    texte: 'Un service rendu, un message à quelqu’un de seul, une place laissée. Le ’hessed ne coûte souvent que de l’attention.' },
  { id: 'parents', moment: 'journee', nom: 'Honorer ses parents', he: 'כיבוד אב ואם', detail: 'Un appel, un service, un merci', detailSaint: 'Un service, un merci',
    texte: 'Leur parler avec respect, les aider, penser à eux. Un petit geste suffit.' },
  { id: 'parole', moment: 'journee', nom: 'Surveiller ses paroles', he: 'שמירת הלשון', quoi: 'Ne pas dire de mal des autres', detail: 'Pas de lachone hara',
    texte: 'Ne pas dire de mal des autres, même quand c’est vrai. Changer de sujet, c’est déjà gagné.' },
  { id: 'tehilim', moment: 'journee', nom: 'Téhilim', he: 'תהילים', quoi: 'Un psaume par jour', detail: 'Un psaume', sauf: ['9-av'],
    texte: 'Un psaume, pour quelqu’un ou pour toi.', lien: { titre: 'Les Téhilim du jour', etude: 'tehilim-jour' } },

  { id: 'chema-coucher', moment: 'soir', nom: 'Chéma du coucher', he: 'קריאת שמע על המיטה', quoi: 'Les derniers mots de la journée', detail: 'Avant de dormir',
    texte: 'Les derniers mots de la journée, une fois au lit.', lien: { titre: 'Lire le Chéma du coucher', priere: 'berakhot', id: 'chema-coucher' } },
];

/** Pour commencer : peu de mitsvot, faciles à tenir */
export const PROPOSEES = {
  debut: ['mode-ani', 'etude', 'tsedaka'],
  parfois: ['mode-ani', 'birkat-hamazon', 'etude', 'tsedaka'],
  toujours: ['mode-ani', 'birkat-hamazon', 'etude', 'paracha', 'tsedaka'],
};

/** Celles du calendrier : l'appli les propose toute seule le bon jour. fiche : explication dans l'onglet Calendrier */
export const DU_CALENDRIER = {
  bougies: { nom: 'Bougies', he: 'הדלקת נרות',
    texte: 'On les allume avant le coucher du soleil, au moins deux, avec la bénédiction. Elles font entrer la lumière et la paix à la maison. Jamais avant le Plag Haminha : l’allumage ne compterait pas.',
    lien: { titre: 'Lire la bénédiction', priere: 'berakhot', id: 'bougies' }, fiche: 'chabbat' },
  havdala: { nom: 'Havdala', he: 'הבדלה',
    texte: 'Un verre de vin, des épices, une bougie : quatre bénédictions pour séparer Chabbat de la semaine. À la sortie d’une fête, le vin suffit. Si Ticha Béav commence samedi soir, on dit seulement la flamme, et le vin le lendemain, après le jeûne.',
    lien: { titre: 'Lire la Havdala', priere: 'berakhot', id: 'havdala' }, fiche: 'chabbat' },
  hanoukia: { nom: 'Allumer la ’hanoukia', he: 'נרות חנוכה',
    texte: 'Une lumière de plus chaque soir, là où on peut la voir, pour faire connaître le miracle.',
    lien: { titre: 'Lire les bénédictions', priere: 'berakhot', id: 'hanouka' }, fiche: 'hanouka' },
  omer: { nom: 'Compter l’Omer', he: 'ספירת העומר',
    texte: 'Chaque soir, on compte un jour de plus entre Pessa’h et Chavouot.',
    lien: { titre: 'Compter l’Omer', priere: 'arvit', id: 'omer' }, fiche: 'omer' },
  'megila-soir': { nom: 'Méguila du soir', he: 'מגילת אסתר',
    texte: 'On écoute la Méguila d’Esther en entier, sans en manquer un mot.',
    fiche: 'pourim' },
  'megila-jour': { nom: 'Méguila du jour', he: 'מגילת אסתר',
    texte: 'On l’écoute une deuxième fois, pendant la journée.',
    fiche: 'pourim' },
  michloah: { nom: 'Michloa’h manot', he: 'משלוח מנות',
    texte: 'Offrir au moins deux aliments prêts à manger à un ami, pour renforcer l’amitié.',
    detail: 'Deux aliments pour un ami', fiche: 'pourim' },
  matanot: { nom: 'Matanot laévyonim', he: 'מתנות לאביונים',
    texte: 'Donner à au moins deux personnes dans le besoin, pour que tout le monde puisse fêter Pourim.',
    detail: 'Un don à deux personnes', fiche: 'pourim' },
  seouda: { nom: 'Repas de Pourim', he: 'סעודת פורים',
    texte: 'Un repas de fête, dans la journée, en famille ou entre amis.',
    fiche: 'pourim' },
  choffar: { nom: 'Écouter le choffar', he: 'שופר',
    texte: 'Une corne de bélier dont le son réveille le cœur. On l’écoute le matin, à la synagogue.',
    fiche: 'roch-hachana' },
  loulav: { nom: 'Loulav et étrog', he: 'ארבעת המינים',
    texte: 'Le loulav, l’étrog, trois branches de myrte et deux de saule, tenus ensemble. Chaque jour de Souccot, sauf Chabbat.',
    fiche: 'souccot' },
  soucca: { nom: 'Manger dans la soucca', he: 'סוכה',
    texte: 'Prendre ses repas dans la soucca, la cabane qui rappelle la traversée du désert.',
    fiche: 'souccot' },
  bedika: { nom: 'Chercher le ’hamets', he: 'בדיקת חמץ',
    texte: 'On cherche le ’hamets dans toute la maison, à la lumière d’une bougie. Beaucoup cachent dix petits morceaux de pain, pour être sûrs d’en trouver.',
    fiche: 'pessah' },
  biour: { nom: 'Brûler le ’hamets', he: 'ביעור חמץ',
    texte: 'On brûle le ’hamets qui reste, et on déclare qu’il ne nous appartient plus.',
    fiche: 'pessah' },
  seder: { nom: 'Séder de Pessa’h', he: 'ליל הסדר',
    texte: 'Raconter la sortie d’Égypte, manger la matsa et les herbes amères, boire quatre coupes.',
    fiche: 'pessah' },
};
