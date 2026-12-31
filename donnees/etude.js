// Les livres à étudier : Tanakh et Michna. Noms et présentations regroupés ici pour être faciles à corriger. À FAIRE RELIRE.
//
// id : fichier dans donnees/tanakh ou donnees/michna ; nom : comme on le dit ; autre : nom français courant ; quoi : de quoi ça parle
// source : nom du fichier chez Sefaria, utile seulement à outils/textes/etude.js
// francais : 'non' (pas de traduction libre de droits) ou 'partie' (seulement les premiers chapitres)

const l = (id, nom, autre, he, chapitres, source, quoi) => ({ id, nom, autre, he, chapitres, source, quoi });

export const TANAKH = [
  { id: 'torah', nom: 'Torah', he: 'תורה', quoi: 'Les cinq livres de Moché', livres: [
    l('berechit', 'Béréchit', 'Genèse', 'בראשית', 50, 'Genesis', 'La création du monde, Noa’h, puis Avraham, Yits’hak, Yaakov et Yossef.'),
    l('chemot', 'Chemot', 'Exode', 'שמות', 40, 'Exodus', 'L’esclavage et la sortie d’Égypte, le don de la Torah, le Michkan.'),
    l('vayikra', 'Vayikra', 'Lévitique', 'ויקרא', 27, 'Leviticus', 'Les offrandes, la pureté, les fêtes, et la sainteté dans la vie de tous les jours.'),
    l('bamidbar', 'Bamidbar', 'Nombres', 'במדבר', 36, 'Numbers', 'La traversée du désert, avec ses épreuves et ses espoirs.'),
    l('devarim', 'Devarim', 'Deutéronome', 'דברים', 34, 'Deuteronomy', 'Les derniers discours de Moché, avant l’entrée en terre d’Israël.'),
  ] },
  { id: 'neviim', nom: 'Néviim', he: 'נביאים', quoi: 'Les Prophètes', livres: [
    l('yehochoua', 'Yéhochoua', 'Josué', 'יהושע', 24, 'Joshua', 'L’entrée en terre d’Israël et son partage entre les tribus.'),
    l('choftim', 'Choftim', 'Juges', 'שופטים', 21, 'Judges', 'Les juges qui guident Israël, de Dévora à Chimchon.'),
    l('chemouel-1', 'Chemouel I', 'I Samuel', 'שמואל א', 31, 'I_Samuel', 'Chemouel, le roi Chaoul et la jeunesse de David.'),
    l('chemouel-2', 'Chemouel II', 'II Samuel', 'שמואל ב', 24, 'II_Samuel', 'Le règne de David, ses victoires et ses fautes.'),
    l('melakhim-1', 'Mélakhim I', 'I Rois', 'מלכים א', 22, 'I_Kings', 'Chelomo bâtit le Temple, puis le royaume se divise. Le prophète Éliyahou.'),
    l('melakhim-2', 'Mélakhim II', 'II Rois', 'מלכים ב', 25, 'II_Kings', 'Le prophète Élicha et les derniers rois, jusqu’à la destruction du Temple.'),
    l('yechaya', 'Yéchaya', 'Isaïe', 'ישעיהו', 66, 'Isaiah', 'Des reproches, puis des paroles de consolation et de paix.'),
    l('yirmeya', 'Yirméya', 'Jérémie', 'ירמיהו', 52, 'Jeremiah', 'Le prophète qui annonce la chute de Jérusalem, et qui la vit.'),
    l('yehezkel', 'Yé’hezkel', 'Ézéchiel', 'יחזקאל', 48, 'Ezekiel', 'Des visions en exil : les ossements qui revivent, le Temple à venir.'),
    l('hochea', 'Hochéa', 'Osée', 'הושע', 14, 'Hosea', 'L’amour de D. pour Israël, malgré les infidélités.'),
    l('yoel', 'Yoël', 'Joël', 'יואל', 4, 'Joel', 'Une invasion de sauterelles, et un appel au retour.'),
    l('amos', 'Amos', '', 'עמוס', 9, 'Amos', 'La justice passe avant les offrandes.'),
    l('ovadia', 'Ovadia', 'Abdias', 'עובדיה', 1, 'Obadiah', 'Le plus court des livres : un seul chapitre, sur Édom.'),
    l('yona', 'Yona', 'Jonas', 'יונה', 4, 'Jonah', 'Le prophète qui fuit, le grand poisson et le pardon. On le lit à Kippour.'),
    l('mikha', 'Mikha', 'Michée', 'מיכה', 7, 'Micah', 'La justice, la bonté et l’humilité.'),
    l('nahoum', 'Na’houm', 'Nahum', 'נחום', 3, 'Nahum', 'La chute de Ninive.'),
    l('habakouk', '’Habakouk', 'Habacuc', 'חבקוק', 3, 'Habakkuk', 'Un prophète qui interroge D. sur l’injustice.'),
    l('tsefania', 'Tséfania', 'Sophonie', 'צפניה', 3, 'Zephaniah', 'Le jour du jugement, puis la joie de Sion.'),
    l('haggai', '’Haggaï', 'Aggée', 'חגי', 2, 'Haggai', 'L’appel à rebâtir le Temple.'),
    l('zekharia', 'Zékharia', 'Zacharie', 'זכריה', 14, 'Zechariah', 'Des visions pour encourager ceux qui reviennent d’exil.'),
    l('malakhi', 'Malakhi', 'Malachie', 'מלאכי', 3, 'Malachi', 'Le dernier des prophètes.'),
  ] },
  { id: 'ketouvim', nom: 'Ketouvim', he: 'כתובים', quoi: 'Les Écrits', livres: [
    l('tehilim', 'Téhilim', 'Psaumes', 'תהילים', 150, 'Psalms', 'Les 150 psaumes, dans la joie comme dans la détresse.'),
    l('michle', 'Michlé', 'Proverbes', 'משלי', 31, 'Proverbs', 'Les conseils de sagesse du roi Chelomo.'),
    l('iyov', 'Iyov', 'Job', 'איוב', 42, 'Job', 'Un homme juste face à la souffrance.'),
    l('chir-hachirim', 'Chir hachirim', 'Cantique des cantiques', 'שיר השירים', 8, 'Song_of_Songs', 'Un chant d’amour, lu comme celui de D. et d’Israël. À Pessa’h.'),
    l('ruth', 'Ruth', '', 'רות', 4, 'Ruth', 'Ruth la Moabite, aïeule du roi David. À Chavouot.'),
    l('eikha', 'Ékha', 'Lamentations', 'איכה', 5, 'Lamentations', 'Les pleurs sur Jérusalem détruite. À Ticha Béav.'),
    l('kohelet', 'Kohélet', 'Ecclésiaste', 'קהלת', 12, 'Ecclesiastes', 'Que reste-t-il de nos efforts ? À Souccot.'),
    l('esther', 'Esther', '', 'אסתר', 10, 'Esther', 'Le courage d’Esther et le salut des Juifs de Perse. À Pourim.'),
    l('daniel', 'Daniel', '', 'דניאל', 12, 'Daniel', 'Daniel à la cour de Babylone, et ses visions.'),
    l('ezra', 'Ezra', 'Esdras', 'עזרא', 10, 'Ezra', 'Le retour d’exil et la reconstruction du Temple.'),
    l('nehemia', 'Né’hémia', 'Néhémie', 'נחמיה', 13, 'Nehemiah', 'Les murailles de Jérusalem relevées.'),
    l('divre-hayamim-1', 'Divré hayamim I', 'I Chroniques', 'דברי הימים א', 29, 'I_Chronicles', 'L’histoire d’Israël depuis Adam, jusqu’au règne de David.'),
    l('divre-hayamim-2', 'Divré hayamim II', 'II Chroniques', 'דברי הימים ב', 36, 'II_Chronicles', 'De Chelomo à l’exil de Babylone.'),
  ] },
];

const t = (id, nom, he, chapitres, source, quoi, francais) => ({ id, nom, he, chapitres, source, quoi, ...(francais ? { francais } : {}) });

export const MICHNA = [
  { id: 'zeraim', nom: 'Zéraïm', he: 'זרעים', quoi: 'Les bénédictions, la terre et les récoltes', livres: [
    t('berakhot', 'Bérakhot', 'ברכות', 9, 'Mishnah_Berakhot', 'Le Chéma, l’Amida et les bénédictions.'),
    t('pea', 'Péa', 'פאה', 8, 'Mishnah_Peah', 'Le coin du champ laissé aux pauvres.'),
    t('demai', 'Demaï', 'דמאי', 7, 'Mishnah_Demai', 'Les récoltes dont on ne sait pas si la dîme a été prélevée.'),
    t('kilayim', 'Kilayim', 'כלאים', 9, 'Mishnah_Kilayim', 'Les mélanges interdits : semences, animaux, laine et lin.'),
    t('cheviit', 'Cheviit', 'שביעית', 10, 'Mishnah_Sheviit', 'La septième année, où la terre se repose.'),
    t('teroumot', 'Téroumot', 'תרומות', 11, 'Mishnah_Terumot', 'La part de la récolte donnée aux Cohanim.'),
    t('maasrot', 'Maasrot', 'מעשרות', 5, 'Mishnah_Maasrot', 'À partir de quand une récolte est soumise à la dîme.'),
    t('maasser-cheni', 'Maasser chéni', 'מעשר שני', 5, 'Mishnah_Maaser_Sheni', 'La seconde dîme, mangée à Jérusalem.', 'partie'),
    t('halla', '’Halla', 'חלה', 4, 'Mishnah_Challah', 'La part de pâte prélevée quand on fait du pain.'),
    t('orla', 'Orla', 'ערלה', 3, 'Mishnah_Orlah', 'Les fruits des trois premières années d’un arbre.'),
    t('bikourim', 'Bikourim', 'ביכורים', 3, 'Mishnah_Bikkurim', 'Les premiers fruits apportés au Temple.'),
  ] },
  { id: 'moed', nom: 'Moëd', he: 'מועד', quoi: 'Chabbat et les fêtes', livres: [
    t('chabbat', 'Chabbat', 'שבת', 24, 'Mishnah_Shabbat', 'Les 39 travaux et les règles de Chabbat.'),
    t('erouvin', 'Érouvin', 'עירובין', 10, 'Mishnah_Eruvin', 'L’érouv, pour porter et se déplacer à Chabbat.'),
    t('pessahim', 'Pessa’him', 'פסחים', 10, 'Mishnah_Pesachim', 'Le ’hamets, l’agneau de Pessa’h et le Séder.'),
    t('chekalim', 'Chekalim', 'שקלים', 8, 'Mishnah_Shekalim', 'Le demi-sicle donné chaque année pour le Temple.'),
    t('yoma', 'Yoma', 'יומא', 8, 'Mishnah_Yoma', 'Kippour : le service du Grand Prêtre, le jeûne et le pardon.'),
    t('soucca', 'Soucca', 'סוכה', 5, 'Mishnah_Sukkah', 'La soucca, le loulav et la joie de Souccot.'),
    t('beitsa', 'Beitsa', 'ביצה', 5, 'Mishnah_Beitzah', 'Ce que l’on peut faire un jour de fête.'),
    t('roch-hachana', 'Roch Hachana', 'ראש השנה', 4, 'Mishnah_Rosh_Hashanah', 'Le nouveau mois et le choffar.'),
    t('taanit', 'Taanit', 'תענית', 4, 'Mishnah_Ta\'anit', 'Les jeûnes et les prières pour la pluie.'),
    t('meguila', 'Méguila', 'מגילה', 4, 'Mishnah_Megillah', 'La lecture d’Esther et celle de la Torah.'),
    t('moed-katan', 'Moëd katan', 'מועד קטן', 3, 'Mishnah_Moed_Katan', 'Les jours de ’Hol Hamoed, et le deuil pendant une fête.'),
    t('haguiga', '’Haguiga', 'חגיגה', 3, 'Mishnah_Chagigah', 'La montée au Temple pour les trois fêtes.'),
  ] },
  { id: 'nachim', nom: 'Nachim', he: 'נשים', quoi: 'Le couple et les vœux', livres: [
    t('yevamot', 'Yévamot', 'יבמות', 16, 'Mishnah_Yevamot', 'Le lévirat et les unions interdites.'),
    t('ketoubot', 'Kétoubot', 'כתובות', 13, 'Mishnah_Ketubot', 'Le contrat de mariage et les devoirs du couple.'),
    t('nedarim', 'Nédarim', 'נדרים', 11, 'Mishnah_Nedarim', 'Les vœux, et comment les annuler.'),
    t('nazir', 'Nazir', 'נזיר', 9, 'Mishnah_Nazir', 'Celui qui fait vœu de ne plus boire de vin.'),
    t('sota', 'Sota', 'סוטה', 9, 'Mishnah_Sotah', 'La femme soupçonnée, et les textes qui se disent en hébreu.'),
    t('guittin', 'Guittin', 'גיטין', 9, 'Mishnah_Gittin', 'Le divorce et son acte, le guet.'),
    t('kidouchin', 'Kidouchin', 'קידושין', 4, 'Mishnah_Kiddushin', 'Comment se fait un mariage, et les devoirs entre parents et enfants.'),
  ] },
  { id: 'nezikin', nom: 'Nézikin', he: 'נזיקין', quoi: 'La justice et les relations entre les hommes', livres: [
    t('baba-kama', 'Baba Kama', 'בבא קמא', 10, 'Mishnah_Bava_Kamma', 'Les dommages et le vol.'),
    t('baba-metsia', 'Baba Metsia', 'בבא מציעא', 10, 'Mishnah_Bava_Metzia', 'Les objets trouvés, les prêts et le travail.'),
    t('baba-batra', 'Baba Batra', 'בבא בתרא', 10, 'Mishnah_Bava_Batra', 'Les voisins, les ventes et les héritages.'),
    t('sanhedrin', 'Sanhédrin', 'סנהדרין', 11, 'Mishnah_Sanhedrin', 'Les tribunaux et les procès.'),
    t('makot', 'Makot', 'מכות', 3, 'Mishnah_Makkot', 'Les faux témoins et les villes de refuge.'),
    t('chevouot', 'Chevouot', 'שבועות', 8, 'Mishnah_Shevuot', 'Les serments.'),
    t('edouyot', 'Édouyot', 'עדיות', 8, 'Mishnah_Eduyot', 'Des traditions rapportées par les Sages.', 'non'),
    t('avoda-zara', 'Avoda Zara', 'עבודה זרה', 5, 'Mishnah_Avodah_Zarah', 'Se tenir loin de l’idolâtrie.'),
    t('avot', 'Pirké Avot', 'פרקי אבות', 6, 'Pirkei_Avot', 'Les paroles des Sages, pour bien vivre.'),
    t('horayot', 'Horayot', 'הוריות', 3, 'Mishnah_Horayot', 'Quand un tribunal se trompe.'),
  ] },
  { id: 'kodachim', nom: 'Kodachim', he: 'קדשים', quoi: 'Le Temple et les offrandes', livres: [
    t('zevahim', 'Zéva’him', 'זבחים', 14, 'Mishnah_Zevachim', 'Les offrandes d’animaux.', 'non'),
    t('menahot', 'Mena’hot', 'מנחות', 13, 'Mishnah_Menachot', 'Les offrandes de farine et de vin.', 'non'),
    t('houlin', '’Houlin', 'חולין', 12, 'Mishnah_Chullin', 'La viande de tous les jours et son abattage.', 'non'),
    t('bekhorot', 'Békhorot', 'בכורות', 9, 'Mishnah_Bekhorot', 'Les premiers-nés.', 'non'),
    t('arakhin', 'Arakhin', 'ערכין', 9, 'Mishnah_Arakhin', 'Donner au Temple la valeur d’une personne ou d’un bien.', 'non'),
    t('temoura', 'Temoura', 'תמורה', 7, 'Mishnah_Temurah', 'Échanger une offrande contre une autre.', 'non'),
    t('keritot', 'Kéritot', 'כריתות', 6, 'Mishnah_Keritot', 'Les fautes les plus graves et leurs offrandes.', 'non'),
    t('meila', 'Méïla', 'מעילה', 6, 'Mishnah_Meilah', 'Se servir de ce qui appartient au Temple.', 'non'),
    t('tamid', 'Tamid', 'תמיד', 7, 'Mishnah_Tamid', 'Le service de chaque matin au Temple.', 'non'),
    t('midot', 'Midot', 'מידות', 5, 'Mishnah_Middot', 'Le plan et les mesures du Temple.', 'non'),
    t('kinim', 'Kinim', 'קינים', 3, 'Mishnah_Kinnim', 'Les offrandes d’oiseaux.', 'non'),
  ] },
  { id: 'taharot', nom: 'Taharot', he: 'טהרות', quoi: 'La pureté', livres: [
    t('kelim', 'Kélim', 'כלים', 30, 'Mishnah_Kelim', 'Les ustensiles et la pureté.', 'non'),
    t('ohalot', 'Ohalot', 'אהלות', 18, 'Mishnah_Oholot', 'L’impureté d’un mort, sous un même toit.', 'non'),
    t('negaim', 'Négaïm', 'נגעים', 14, 'Mishnah_Negaim', 'La tsaraat, sur la peau, les vêtements et les maisons.', 'non'),
    t('para', 'Para', 'פרה', 12, 'Mishnah_Parah', 'La vache rousse.', 'non'),
    t('taharot', 'Taharot', 'טהרות', 10, 'Mishnah_Tahorot', 'Les aliments et la pureté.', 'non'),
    t('mikvaot', 'Mikvaot', 'מקואות', 10, 'Mishnah_Mikvaot', 'Le mikvé : son eau et ses mesures.', 'non'),
    t('nida', 'Nida', 'נידה', 10, 'Mishnah_Niddah', 'La pureté dans la vie du couple.', 'partie'),
    t('makhchirin', 'Makhchirin', 'מכשירין', 6, 'Mishnah_Makhshirin', 'Quand un aliment mouillé peut devenir impur.', 'non'),
    t('zavim', 'Zavim', 'זבים', 5, 'Mishnah_Zavim', 'L’impureté de certains écoulements.', 'non'),
    t('tevoul-yom', 'Tévoul yom', 'טבול יום', 4, 'Mishnah_Tevul_Yom', 'Celui qui s’est trempé et attend la nuit.', 'non'),
    t('yadayim', 'Yadayim', 'ידים', 4, 'Mishnah_Yadayim', 'La pureté des mains.', 'non'),
    t('ouktsin', 'Ouktsin', 'עוקצין', 3, 'Mishnah_Oktzin', 'Les tiges, les noyaux et la pureté.', 'non'),
  ] },
];

/* ---------- Téhilim ---------- */

/** Les cinq livres des Téhilim : [premier, dernier] */
export const LIVRES_TEHILIM = [[1, 41], [42, 72], [73, 89], [90, 106], [107, 150]];

/** Tous les Téhilim en un mois : ceux de chaque jour du mois hébraïque. Le psaume 119, très long, se partage en deux jours. */
export const TEHILIM_DU_MOIS = [
  [1, 9], [10, 17], [18, 22], [23, 28], [29, 34], [35, 38], [39, 43], [44, 48], [49, 54], [55, 59],
  [60, 65], [66, 68], [69, 71], [72, 76], [77, 78], [79, 82], [83, 87], [88, 89], [90, 96], [97, 103],
  [104, 105], [106, 107], [108, 112], [113, 118], [119, 119, 1, 96], [119, 119, 97, 176], [120, 134], [135, 139], [140, 144], [145, 150],
];

/** Nombre de mots hébreux de chaque psaume, pour estimer la durée sans charger tout le livre */
export const MOTS_TEHILIM = [67, 92, 70, 77, 111, 84, 142, 77, 164, 163, 68, 79, 55, 73, 55, 97, 124, 397, 126, 70, 104, 253, 57, 89, 159, 85, 149, 96, 91, 97, 220, 110, 161, 165, 229, 100, 298, 168, 129, 185, 119, 132, 59, 198, 160, 100, 77, 111, 167, 178, 153, 90, 77, 62, 193, 120, 106, 100, 156, 113, 68, 117, 93, 82, 109, 154, 53, 310, 291, 47, 203, 162, 193, 195, 87, 90, 154, 530, 132, 141, 125, 61, 130, 116, 96, 147, 54, 142, 384, 140, 112, 112, 45, 169, 89, 112, 95, 75, 83, 43, 83, 213, 167, 271, 294, 330, 278, 99, 227, 65, 74, 79, 60, 52, 135, 131, 17, 198, 1064, 51, 56, 62, 41, 57, 49, 50, 60, 47, 54, 54, 33, 131, 40, 25, 167, 166, 84, 76, 177, 116, 95, 75, 117, 130, 152, 85, 141, 111, 64, 37];

/** Les parachiot en hébreu, dans l'ordre de PARACHIOT (logique/calendrier.js), plus Vézot Habérakha */
export const PARACHIOT_HE = ['בראשית', 'נח', 'לך לך', 'וירא', 'חיי שרה', 'תולדות', 'ויצא', 'וישלח', 'וישב', 'מקץ', 'ויגש', 'ויחי',
  'שמות', 'וארא', 'בא', 'בשלח', 'יתרו', 'משפטים', 'תרומה', 'תצוה', 'כי תשא', 'ויקהל', 'פקודי',
  'ויקרא', 'צו', 'שמיני', 'תזריע', 'מצורע', 'אחרי מות', 'קדושים', 'אמור', 'בהר', 'בחוקותי',
  'במדבר', 'נשא', 'בהעלותך', 'שלח לך', 'קרח', 'חוקת', 'בלק', 'פנחס', 'מטות', 'מסעי',
  'דברים', 'ואתחנן', 'עקב', 'ראה', 'שופטים', 'כי תצא', 'כי תבוא', 'נצבים', 'וילך', 'האזינו', 'וזאת הברכה'];

/** Des psaumes que beaucoup connaissent, et le moment où on les dit souvent. Usages courants, À FAIRE RELIRE. */
export const TEHILIM_CONNUS = [
  [23, 'La confiance', 'Beaucoup le lisent pour retrouver confiance.'], [121, 'En chemin', 'Beaucoup le lisent avant un voyage.'],
  [20, 'Dans la détresse', 'Beaucoup le lisent quand quelqu’un est dans la détresse.'], [130, 'Pour une guérison', 'Beaucoup le lisent pour la guérison d’un malade.'],
  [91, 'La protection', 'Beaucoup le lisent pour demander protection.'], [100, 'Dire merci', 'Beaucoup le lisent pour dire merci.'],
];
