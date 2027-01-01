// Les fêtes, les jeûnes et les autres dates, expliqués simplement. À FAIRE RELIRE PAR UN RABBIN.
//
// genre : ce que l'on lit sous le nom ; quand : date hébraïque ; sens : ce que l'on marque ; essentiel : ce que l'on fait
// siddour : textes de l'appli utiles ce jour-là, { titre, priere, id }
// grande : apparaît dans le compte à rebours des grandes fêtes

const JEUNE_COURT = 'On ne mange pas et on ne boit pas, de l’aube à la tombée de la nuit. Se laver, travailler et porter du cuir reste permis.';
const SANTE = 'Si le jeûne est un risque pour ta santé, si tu es enceinte ou si tu allaites : demande d’abord à un médecin et à un rabbin.';
const REPOS = 'Comme à Chabbat, on ne travaille pas et on laisse son téléphone. Mais on peut cuisiner pour le jour même, à partir d’une flamme déjà allumée.';
const SANS_TEFILINES = 'Pas de téfilines : comme Chabbat, la fête est déjà un signe entre D. et nous.';
const SANS_TEFILINES_HOL = `${SANS_TEFILINES} Pas non plus à ’Hol Hamoed, sauf dans certaines communautés ashkénazes.`;

export const FETES = {
  chabbat: {
    nom: 'Chabbat', he: 'שבת', genre: 'Chaque semaine', quand: 'Du vendredi soir au samedi soir',
    sens: ['En six jours, D. a créé le monde. Le septième, Il s’est arrêté. Chaque semaine, on s’arrête aussi.'],
    essentiel: [
      'On allume les bougies vendredi, avant le coucher du soleil. Les téfilines et Minha, c’est avant d’accueillir Chabbat.',
      'L’été, beaucoup de communautés commencent plus tôt : suis l’heure de la tienne.',
      'Pas de téfilines samedi : Chabbat est déjà un signe entre D. et nous.',
      'Kiddouch et repas de fête, vendredi soir et samedi midi. Puis un troisième repas dans l’après-midi.',
      'On ne travaille pas, on ne cuisine pas, on n’écrit pas, on ne conduit pas, on n’allume ni lumière ni téléphone.',
      'Samedi, à la tombée de la nuit, la havdala ouvre la nouvelle semaine.',
    ],
    siddour: [{ titre: 'La bénédiction des bougies', priere: 'berakhot', id: 'bougies' }, { titre: 'La Havdala', priere: 'berakhot', id: 'havdala' }],
  },
  'roch-hodech': {
    nom: 'Roch ’Hodech', he: 'ראש חודש', genre: 'Début du mois', quand: 'Le 1er du mois, et le 30 du mois d’avant quand il existe',
    sens: ['Le mois hébraïque commence avec la nouvelle lune. Ce petit jour de fête dure un ou deux jours.'],
    essentiel: [
      'On ajoute « Yaalé véyavo » dans l’Amida et dans Birkat hamazon.',
      'Le matin, on dit le Hallel, puis Moussaf.',
      'C’est un jour particulier pour les femmes : beaucoup évitent la couture ou la lessive.',
    ],
    siddour: [{ titre: 'Le Hallel', priere: 'chaharit', id: 'hallel' }],
  },

  /* ---------- Tichri ---------- */
  'roch-hachana': {
    nom: 'Roch Hachana', he: 'ראש השנה', genre: 'Fête', quand: '1er et 2 Tichri', grande: true,
    sens: ['Le nouvel an. On fête la création de l’homme, et c’est le jour où D. juge le monde et décide de l’année qui commence.', 'On fait le point sur soi, et on demande une bonne année pour tous.'],
    essentiel: [
      'On écoute le choffar le matin des deux jours, sauf quand c’est Chabbat.',
      'On fait le Kiddouch et de beaux repas : pomme au miel, grenade, dattes, pour une année douce.',
      SANS_TEFILINES,
      REPOS,
      'Tachlikh : l’après-midi du premier jour, on va prier au bord de l’eau. Le deuxième jour, si le premier est Chabbat.',
      'On se souhaite « Chana Tova ».',
    ],
  },
  guedalia: {
    nom: 'Jeûne de Guédalia', he: 'צום גדליה', genre: 'Jeûne', quand: '3 Tichri',
    sens: ['Après la destruction du premier Temple, Guédalia dirigeait les Juifs restés en terre d’Israël. Il a été assassiné par un autre Juif, et les derniers habitants sont partis en exil.'],
    essentiel: [JEUNE_COURT, 'Quand le 3 Tichri est un Chabbat, on jeûne le lendemain.', SANTE],
  },
  kippour: {
    nom: 'Yom Kippour', he: 'יום כיפור', genre: 'Fête et jeûne', quand: '10 Tichri', grande: true,
    sens: ['Le jour le plus saint de l’année. D. pardonne à ceux qui reviennent vers Lui.', 'Pour le mal fait à quelqu’un, il faut d’abord lui demander pardon.'],
    essentiel: [
      'On jeûne environ 25 heures : ni manger ni boire, d’un coucher du soleil à la tombée de la nuit du lendemain.',
      'On ne se lave pas pour le plaisir, on ne met ni crème, ni parfum, ni chaussures en cuir, et les couples n’ont pas de relations.',
      'Tout ce qui est interdit à Chabbat l’est aussi.',
      SANS_TEFILINES,
      'La veille, manger est une mitsva.',
      'On commence par Kol Nidré, et on finit par la Néïla et le son du choffar.',
      'Si jeûner met ta santé en danger, la Torah demande de te protéger : vois avant la fête avec un médecin et un rabbin.',
    ],
  },
  souccot: {
    nom: 'Souccot', he: 'סוכות', genre: 'Fête', quand: 'Du 15 au 21 Tichri', grande: true,
    sens: ['Pendant quarante ans dans le désert, D. a protégé nos ancêtres. On quitte sa maison pour une cabane, la soucca, pour s’en souvenir.', 'On l’appelle « le temps de notre joie ».'],
    essentiel: [
      'On prend ses repas dans la soucca. Son toit est en branches, assez léger pour laisser voir les étoiles.',
      'Chaque jour sauf Chabbat, on prend le loulav et l’étrog, avec trois branches de myrte et deux de saule.',
      'Les deux premiers jours sont chômés (un seul en Israël). Comme à Chabbat, on ne travaille pas.',
      'Les jours du milieu, ’Hol Hamoed, on évite le travail qui peut attendre.',
      SANS_TEFILINES_HOL,
      'On dit le Hallel chaque matin.',
    ],
    siddour: [{ titre: 'Le Hallel', priere: 'chaharit', id: 'hallel' }],
  },
  'hochaana-rabba': {
    nom: 'Hochaana Rabba', he: 'הושענא רבה', genre: 'Dernier jour de Souccot', quand: '21 Tichri',
    sens: ['Le septième jour de Souccot. Selon la tradition, le jugement de Kippour est scellé définitivement ce jour-là.'],
    essentiel: [
      'C’est le dernier jour pour prendre le loulav.',
      'À la synagogue, on fait sept tours avec le loulav, puis on frappe un bouquet de branches de saule.',
      'Beaucoup étudient pendant la nuit qui précède.',
    ],
  },
  'simhat-torah': {
    nom: 'Chemini Atséret et Sim’hat Torah', he: 'שמחת תורה', genre: 'Fête', quand: '22 et 23 Tichri', quandIsrael: '22 Tichri', grande: true,
    sens: ['Juste après Souccot, D. nous garde encore un peu auprès de Lui : c’est Chemini Atséret.', 'À Sim’hat Torah, on finit de lire la Torah et on la recommence aussitôt, en dansant avec les rouleaux.'],
    essentiel: [
      'Deux jours de fête hors d’Israël, un seul en Israël. Comme à Chabbat, on ne travaille pas.',
      SANS_TEFILINES,
      'On demande la pluie : à partir de Chemini Atséret, on dit « Machiv haroua’h » dans l’Amida.',
      'Le loulav, c’est fini. La soucca aussi, même si beaucoup y mangent encore à Chemini Atséret, sans la bénédiction.',
    ],
  },

  /* ---------- Hiver ---------- */
  hanouka: {
    nom: '’Hanouka', he: 'חנוכה', genre: 'Fête des lumières', quand: 'Huit jours, à partir du 25 Kislev', grande: true,
    sens: ['Les Grecs avaient interdit la Torah et profané le Temple. Une poignée de Juifs, les Maccabées, l’a repris.', 'Il ne restait qu’une fiole d’huile pure, assez pour un jour. Elle a brûlé huit jours.'],
    essentiel: [
      'On allume chaque soir une lumière de plus : une le premier soir, huit le dernier.',
      'On allume à la tombée de la nuit, près d’une fenêtre ou de la porte, pour faire connaître le miracle. Elles doivent brûler au moins une demi-heure.',
      'Vendredi, on allume juste avant les bougies de Chabbat, jamais avant le Plag Haminha. Samedi, après la sortie de Chabbat.',
      'On ne se sert pas de leur lumière : c’est pour cela qu’on ajoute une bougie à part, le chamach.',
      'On dit le Hallel chaque matin, et « Al hanissim » dans l’Amida et Birkat hamazon.',
      'On mange des beignets et des galettes frites, en souvenir de l’huile. On travaille normalement.',
    ],
    siddour: [{ titre: 'L’allumage de ’Hanouka', priere: 'berakhot', id: 'hanouka' }, { titre: 'Le Hallel', priere: 'chaharit', id: 'hallel' }],
  },
  '10-tevet': {
    nom: 'Jeûne du 10 Tévet', he: 'עשרה בטבת', genre: 'Jeûne', quand: '10 Tévet',
    sens: ['Ce jour-là, le roi de Babylone a commencé le siège de Jérusalem, qui a mené à la destruction du premier Temple.', 'En Israël, on dit aussi le Kaddich pour ceux dont on ignore la date de décès, surtout les victimes de la Shoah.'],
    essentiel: [JEUNE_COURT, 'C’est le seul jeûne qui peut tomber un vendredi. On va alors jusqu’à la nuit, même si Chabbat a commencé.', SANTE],
  },
  'tou-bichvat': {
    nom: 'Tou Bichvat', he: 'ט״ו בשבט', genre: 'Nouvel an des arbres', quand: '15 Chevat',
    sens: ['En Israël, c’est le moment où la sève remonte dans les arbres et où les amandiers fleurissent.'],
    essentiel: [
      'On mange des fruits, surtout ceux de la terre d’Israël : raisin, figue, grenade, olive et datte.',
      'Beaucoup goûtent un fruit nouveau de la saison, avec Chéhé’héyanou.',
      'On travaille normalement.',
    ],
    siddour: [{ titre: 'La bénédiction des fruits', priere: 'berakhot', id: 'arbre' }, { titre: 'Chéhé’héyanou', priere: 'berakhot', id: 'cheheheyanou' }],
  },

  /* ---------- Adar ---------- */
  'pourim-katan': {
    nom: 'Pourim Katan', he: 'פורים קטן', genre: 'Petit Pourim', quand: '14 Adar I, les années à deux mois d’Adar',
    sens: ['Les années à deux mois d’Adar, Pourim se fête au second. Le 14 du premier garde un air de fête : c’est le « petit Pourim ».'],
    essentiel: ['Pas de Méguila ni de jeûne.', 'On ne dit pas de Ta’hanoun, et beaucoup font un repas un peu meilleur que d’habitude.'],
  },
  esther: {
    nom: 'Jeûne d’Esther', he: 'תענית אסתר', genre: 'Jeûne', quand: '13 Adar, veille de Pourim',
    sens: ['Avant d’aller voir le roi, Esther a demandé à tous les Juifs de jeûner. On se souvient de leur prière, juste avant la joie de Pourim.'],
    essentiel: [JEUNE_COURT, 'On attend en général la fin de la Méguila pour manger.', 'Quand Pourim tombe un dimanche, on jeûne le jeudi d’avant.', SANTE],
  },
  pourim: {
    nom: 'Pourim', he: 'פורים', genre: 'Fête', quand: '14 Adar', grande: true,
    sens: ['En Perse, Haman avait obtenu le droit d’exterminer tous les Juifs. Grâce à Esther et à Mordekhaï, tout s’est retourné.', 'D. n’est jamais nommé dans la Méguila : Il agit sans se montrer.'],
    essentiel: [
      'Méguila : on l’écoute le soir et le lendemain, sans en manquer un mot.',
      'Michloa’h manot : on offre au moins deux aliments prêts à manger à un ami.',
      'Matanot laévyonim : on donne à au moins deux personnes dans le besoin.',
      'Séouda : un repas de fête dans la journée, avant le coucher du soleil.',
      '« Al hanissim » s’ajoute dans l’Amida et Birkat hamazon.',
      'À Jérusalem, on fête Pourim un jour plus tard.',
    ],
  },
  'chouchan-pourim': {
    nom: 'Chouchan Pourim', he: 'שושן פורים', genre: 'Pourim à Jérusalem', quand: '15 Adar',
    sens: ['Dans les villes déjà entourées de murailles au temps de Josué, comme Jérusalem, Pourim se fête un jour plus tard.'],
    essentiel: ['Ailleurs, on garde un air de fête et on ne dit pas de Ta’hanoun.'],
  },

  /* ---------- Nissan à Sivan ---------- */
  pessah: {
    nom: 'Pessa’h', he: 'פסח', genre: 'Fête', quand: 'Du 15 au 22 Nissan', quandIsrael: 'Du 15 au 21 Nissan', grande: true,
    sens: ['Nos ancêtres étaient esclaves en Égypte. D. les a libérés, si vite que leur pain n’a pas eu le temps de lever.', 'Ce soir-là, chacun doit se sentir comme s’il était lui-même sorti d’Égypte.'],
    essentiel: [
      '’Hamets : pain, pâtes, gâteaux, bière… Pendant toute la fête, on n’en mange pas et on n’en garde pas chez soi.',
      'On le cherche à la bougie la nuit qui précède la veille de la fête, on brûle le reste le matin, et on vend ce qu’on ne peut pas jeter par l’intermédiaire d’un rabbin.',
      'Séder, les deux premiers soirs (un seul en Israël) : on raconte la sortie d’Égypte, on mange la matsa et les herbes amères, on boit quatre coupes de vin ou de jus de raisin.',
      'Les deux premiers et les deux derniers jours sont chômés, comme à Chabbat (en Israël, le premier et le septième).',
      SANS_TEFILINES_HOL,
      'Riz et légumes secs : les Ashkénazes n’en mangent pas. Chez les Séfarades, cela dépend des familles.',
      'Les premiers-nés jeûnent la veille, sauf s’ils assistent à une fin d’étude (siyoum).',
      'Dès le deuxième soir, on compte l’Omer.',
    ],
    siddour: [{ titre: 'Le compte de l’Omer', priere: 'arvit', id: 'omer' }],
  },
  omer: {
    nom: 'Le compte de l’Omer', he: 'ספירת העומר', genre: 'De Pessa’h à Chavouot', quand: '49 jours, à partir du 16 Nissan',
    sens: ['Quarante-neuf jours relient la sortie d’Égypte au don de la Torah. On les compte un par un, chaque soir.', 'C’est aussi un temps de deuil : les vingt-quatre mille élèves de Rabbi Akiva sont morts à cette période.'],
    essentiel: [
      'On compte chaque soir, à partir de la tombée de la nuit.',
      'Oublié le soir ? Compte dans la journée, sans la bénédiction, et reprends normalement le soir.',
      'Oublié un jour entier ? Continue à compter, mais sans la bénédiction.',
      'Pas de mariage, de musique ni de coupe de cheveux. Le plus souvent, jusqu’au 33e jour chez les Ashkénazes et jusqu’au 34e au matin chez les Séfarades.',
    ],
    siddour: [{ titre: 'Compter l’Omer', priere: 'arvit', id: 'omer' }],
  },
  'yom-hachoah': {
    nom: 'Yom Hachoah', he: 'יום השואה', genre: 'Journée du souvenir', quand: '27 Nissan, décalé d’un jour près de Chabbat',
    sens: ['On se souvient des six millions de Juifs assassinés pendant la Shoah, et de ceux qui ont résisté.'],
    essentiel: ['En Israël, une sirène arrête tout le pays pendant deux minutes.', 'On allume une bougie, on lit des noms, on dit le Kaddich.'],
  },
  'yom-hazikaron': {
    nom: 'Yom Hazikaron', he: 'יום הזיכרון', genre: 'Journée du souvenir, en Israël', quand: 'La veille de Yom Haatsmaout',
    sens: ['Israël se souvient de ses soldats tombés et des victimes du terrorisme.'],
    essentiel: ['Deux sirènes, le soir et le lendemain matin, arrêtent tout le pays.'],
  },
  'yom-haatsmaout': {
    nom: 'Yom Haatsmaout', he: 'יום העצמאות', genre: 'Indépendance d’Israël', quand: '5 Iyar, décalé près de Chabbat',
    sens: ['Le 5 Iyar 5708, 14 mai 1948, l’État d’Israël proclame son indépendance.'],
    essentiel: ['Beaucoup de communautés disent le Hallel ce jour-là, d’autres non. Suis la tienne.'],
  },
  'pessah-cheni': {
    nom: 'Pessa’h Cheni', he: 'פסח שני', genre: 'La deuxième chance', quand: '14 Iyar',
    sens: ['Au temps du Temple, ceux qui n’avaient pas pu faire l’offrande de Pessa’h pouvaient la faire un mois plus tard. Il n’est jamais trop tard pour se rattraper.'],
    essentiel: ['Certains mangent un peu de matsa.', 'On travaille normalement.'],
  },
  'lag-baomer': {
    nom: 'Lag Baomer', he: 'ל״ג בעומר', genre: '33e jour de l’Omer', quand: '18 Iyar',
    sens: ['L’épidémie qui frappait les élèves de Rabbi Akiva s’est arrêtée ce jour-là.', 'C’est aussi la hiloula de Rabbi Chimon bar Yo’haï, grand maître de la Kabbale.'],
    essentiel: ['On allume de grands feux et on chante, surtout à Méron, en Israël.', 'Le deuil de l’Omer s’arrête ce jour-là chez les Ashkénazes, et le lendemain matin chez les Séfarades.'],
  },
  'yom-yerouchalayim': {
    nom: 'Yom Yerouchalayim', he: 'יום ירושלים', genre: 'Jour de Jérusalem', quand: '28 Iyar',
    sens: ['Le 28 Iyar 5727, 7 juin 1967, pendant la guerre des Six Jours, les Juifs ont de nouveau pu prier au Kotel.'],
    essentiel: ['Certaines communautés disent le Hallel, d’autres non. Suis la tienne.'],
  },
  chavouot: {
    nom: 'Chavouot', he: 'שבועות', genre: 'Fête', quand: '6 et 7 Sivan', quandIsrael: '6 Sivan', grande: true,
    sens: ['Sept semaines après la sortie d’Égypte, D. donne la Torah au mont Sinaï.'],
    essentiel: [
      'Beaucoup étudient toute la première nuit.',
      'Le matin du premier jour, on écoute les Dix Commandements.',
      'On mange des plats au lait, et on décore de fleurs et de verdure.',
      'On lit le livre de Ruth.',
      SANS_TEFILINES,
      REPOS,
      'Le premier soir, on attend la tombée de la nuit pour le Kiddouch.',
    ],
  },

  /* ---------- Été ---------- */
  '17-tamouz': {
    nom: 'Jeûne du 17 Tamouz', he: 'שבעה עשר בתמוז', genre: 'Jeûne', quand: '17 Tamouz',
    sens: ['Ce jour-là, les murailles de Jérusalem ont été percées, avant la destruction du second Temple.', 'C’est aussi le jour où Moché a brisé les premières Tables de la Loi.'],
    essentiel: [JEUNE_COURT, 'Il ouvre trois semaines de deuil jusqu’à Ticha Béav : pas de mariage ni de musique.', 'Quand le 17 est un Chabbat, on jeûne le lendemain.', SANTE],
  },
  '9-av': {
    nom: 'Ticha Béav', he: 'תשעה באב', genre: 'Jeûne', quand: '9 Av',
    sens: ['Le jour le plus triste de l’année. Les deux Temples de Jérusalem ont été détruits à cette date, à des siècles d’écart.'],
    essentiel: [
      'On jeûne environ 25 heures, du coucher du soleil à la tombée de la nuit du lendemain.',
      'Comme à Kippour, on ne se lave pas pour le plaisir, on ne met ni crème, ni parfum, ni chaussures en cuir, et les couples n’ont pas de relations.',
      'On s’assoit par terre ou sur un siège bas jusqu’au milieu du jour, et on ne se salue pas.',
      'On lit Ékha, les Lamentations de Jérémie, et les Kinot.',
      'Dans beaucoup de communautés, les téfilines ne se mettent qu’à Minha.',
      'Quand le 9 est un Chabbat, on jeûne le lendemain. Si le jeûne commence samedi soir, la havdala se dit dimanche soir.',
      SANTE,
    ],
  },
  'tou-beav': {
    nom: 'Tou Béav', he: 'ט״ו באב', genre: 'Jour de joie', quand: '15 Av',
    sens: ['Au temps du Temple, les jeunes filles de Jérusalem allaient danser dans les vignes. Elles se prêtaient des robes blanches, pour ne faire honte à personne.'],
    essentiel: ['C’est un jour de rencontres et de mariages.', 'On travaille normalement.'],
  },
};
