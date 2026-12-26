// Versets du jour. Hébreu : Tanakh vocalisé (tanach.us, domaine public). Français : Bible du Rabbinat, 1899 (domaine public).
// Le Nom est écrit ה׳, puisque ce n'est pas un texte de prière.

const VERSETS = [
  ["שִׁוִּיתִי ה׳ לְנֶגְדִּי תָמִיד כִּי מִימִינִי בַּל־אֶמּוֹט", "Je fixe constamment mes regards sur le Seigneur ; s’il est à ma droite, je ne chancellerai pas.", "Psaumes 16, 8"],
  ["עֶזְרִי מֵעִם ה׳ עֹשֵׂה שָׁמַיִם וָאָרֶץ", "Mon secours vient de l’Éternel, qui a fait le ciel et la terre.", "Psaumes 121, 2"],
  ["הִנֵּה לֹא־יָנוּם וְלֹא יִישָׁן שׁוֹמֵר יִשְׂרָאֵל", "Non certes, il ne s’endort ni ne sommeille, celui qui est le gardien d’Israël.", "Psaumes 121, 4"],
  ["קָרוֹב ה׳ לְכָל־קֹרְאָיו לְכֹל אֲשֶׁר יִקְרָאֻהוּ בֶאֱמֶת", "L’Éternel est proche de tous ceux qui l’invoquent, de tous ceux qui l’appellent avec sincérité.", "Psaumes 145, 18"],
  ["סוֹמֵךְ ה׳ לְכָל־הַנֹּפְלִים וְזוֹקֵף לְכָל־הַכְּפוּפִים", "L’Éternel soutient tous ceux qui tombent, et redresse ceux qui sont courbés.", "Psaumes 145, 14"],
  ["זֶה־הַיּוֹם עָשָׂה ה׳ נָגִילָה וְנִשְׂמְחָה בוֹ", "Ce jour, le Seigneur l’a préparé, consacrons-le par notre joie, par notre allégresse.", "Psaumes 118, 24"],
  ["קַוֵּה אֶל־ה׳ חֲזַק וְיַאֲמֵץ לִבֶּךָ וְקַוֵּה אֶל־ה׳", "Espère en l’Éternel, courage ! que ton cœur soit ferme ! oui, espère en l’Éternel !", "Psaumes 27, 14"],
  ["עֶרֶב וָבֹקֶר וְצָהֳרַיִם אָשִׂיחָה וְאֶהֱמֶה וַיִּשְׁמַע קוֹלִי", "Soir et matin, et en plein midi, je me répands en plaintes et en soupirs, et il écoute ma voix.", "Psaumes 55, 18"],
  ["הַשְׁלֵךְ עַל־ה׳ יְהָבְךָ וְהוּא יְכַלְכְּלֶךָ", "Décharge-toi sur D. de ton fardeau, il prendra soin de toi.", "Psaumes 55, 23"],
  ["עִבְדוּ אֶת־ה׳ בְּשִׂמְחָה בֹּאוּ לְפָנָיו בִּרְנָנָה", "Adorez l’Éternel avec joie, présentez-vous devant lui avec des chants d’allégresse.", "Psaumes 100, 2"],
  ["הַזֹּרְעִים בְּדִמְעָה בְּרִנָּה יִקְצֹרוּ", "Ceux qui ont semé dans les larmes, puissent-ils récolter dans la joie !", "Psaumes 126, 5"],
  ["סוּר מֵרָע וַעֲשֵׂה־טוֹב בַּקֵּשׁ שָׁלוֹם וְרָדְפֵהוּ", "Éloigne-toi du mal et fais le bien, recherche la paix et la poursuis.", "Psaumes 34, 15"],
  ["נֵר־לְרַגְלִי דְבָרֶךָ וְאוֹר לִנְתִיבָתִי", "Ta parole est un flambeau qui éclaire mes pas, une lumière qui rayonne sur ma route.", "Psaumes 119, 105"],
  ["בְּטַח בַּה׳ וַעֲשֵׂה־טוֹב שְׁכָן־אֶרֶץ וּרְעֵה אֱמוּנָה", "Aie confiance en l’Éternel et agis bien ; ainsi tu habiteras le pays en cultivant la loyauté.", "Psaumes 37, 3"],
  ["בְּכָל־יוֹם אֲבָרֲכֶךָּ וַאֲהַלְלָה שִׁמְךָ לְעוֹלָם וָעֶד", "Chaque jour je te bénirai, je célébrerai ton nom à jamais.", "Psaumes 145, 2"],
  ["מִמִּזְרַח־שֶׁמֶשׁ עַד־מְבוֹאוֹ מְהֻלָּל שֵׁם ה׳", "Du soleil levant jusqu’à son couchant, que le nom de l’Éternel soit célébré !", "Psaumes 113, 3"],
  ["שֹׁמֵעַ תְּפִלָּה עָדֶיךָ כָּל־בָּשָׂר יָבֹאוּ", "Tu entends les prières : toute créature se présente devant toi.", "Psaumes 65, 3"],
  ["לִמְנוֹת יָמֵינוּ כֵּן הוֹדַע וְנָבִא לְבַב חָכְמָה", "Apprends-nous donc à compter nos jours, pour que nous acquérions un cœur ouvert à la sagesse.", "Psaumes 90, 12"],
  ["ה׳ בֹּקֶר תִּשְׁמַע קוֹלִי בֹּקֶר אֶעֱרָךְ־לְךָ וַאֲצַפֶּה", "Seigneur, au matin entends ma voix, au matin je me présente à toi et suis dans l’attente.", "Psaumes 5, 4"],
  ["אַשְׁרֵי יוֹשְׁבֵי בֵיתֶךָ עוֹד יְהַלְלוּךָ סֶּלָה", "Heureux ceux qui habitent dans ta maison, et sans cesse récitent tes louanges ! Sélah !", "Psaumes 84, 5"],
  ["בְּטַח אֶל־ה׳ בְּכָל־לִבֶּךָ וְאֶל־בִּינָתְךָ אַל־תִּשָּׁעֵן", "Confie-toi en l’Éternel de tout cœur, mais ne te repose pas sur ton intelligence.", "Proverbes 3, 5"],
  ["בְּכָל־דְּרָכֶיךָ דָעֵהוּ וְהוּא יְיַשֵּׁר אֹרְחֹתֶיךָ", "Dans toutes tes voies, songe à lui, et il aplanira ta route.", "Proverbes 3, 6"],
  ["מִכָּל־מִשְׁמָר נְצֹר לִבֶּךָ כִּי־מִמֶּנּוּ תּוֹצְאוֹת חַיִּים", "Plus que tout trésor garde ton cœur, car de là jaillissent des flots de vie.", "Proverbes 4, 23"],
  ["שֶׁבַע יִפּוֹל צַדִּיק וָקָם", "Le juste tombe sept fois, et se relève.", "Proverbes 24, 16"],
  ["גֹּל אֶל־ה׳ מַעֲשֶׂיךָ וְיִכֹּנוּ מַחְשְׁבֹתֶיךָ", "Remets le succès de tes œuvres à l’Éternel, et tes projets s’en trouveront affermis.", "Proverbes 16, 3"],
  ["לַכֹּל זְמָן וְעֵת לְכָל־חֵפֶץ תַּחַת הַשָּׁמָיִם", "Il y a un temps pour tout, et chaque chose a son heure sous le ciel.", "Ecclésiaste 3, 1"],
  ["קוּמִי אוֹרִי כִּי בָא אוֹרֵךְ", "Lève-toi, resplendis, car ta lumière est venue.", "Isaïe 60, 1"],
  ["דִּרְשׁוּ ה׳ בְּהִמָּצְאוֹ קְרָאֻהוּ בִּהְיוֹתוֹ קָרוֹב", "Cherchez le Seigneur pendant qu’il est accessible ! Appelez-le tandis qu’il est proche !", "Isaïe 55, 6"],
  ["וְקוֹיֵ ה׳ יַחֲלִיפוּ כֹחַ", "Ceux qui mettent leur espoir en D. acquièrent de nouvelles forces.", "Isaïe 40, 31"],
  ["חֲזַק וֶאֱמָץ", "Sois fort et résolu !", "Josué 1, 9"],
  ["מִי בַז לְיוֹם קְטַנּוֹת", "Qui mépriserait le jour de ces humbles commencements ?", "Zacharie 4, 10"],
  ["וּבִקַּשְׁתֶּם אֹתִי וּמְצָאתֶם כִּי תִדְרְשֻׁנִי בְּכָל־לְבַבְכֶם", "Vous vous mettrez en quête de moi et vous me trouverez, oui, si vous me recherchez de tout votre cœur.", "Jérémie 29, 13"],
  ["וְאָהַבְתָּ לְרֵעֲךָ כָּמוֹךָ", "Aime ton prochain comme toi-même.", "Lévitique 19, 18"],
  ["יְבָרֶכְךָ ה׳ וְיִשְׁמְרֶךָ", "Que l’Éternel te bénisse et te protège !", "Nombres 6, 24"],
  ["כִּי־קָרוֹב אֵלֶיךָ הַדָּבָר מְאֹד בְּפִיךָ וּבִלְבָבְךָ לַעֲשֹׂתוֹ", "Non, la chose est tout près de toi : tu l’as dans la bouche et dans le cœur, pour pouvoir l’observer !", "Deutéronome 30, 14"],
  ["בָּרוּךְ אַתָּה בְּבֹאֶךָ וּבָרוּךְ אַתָּה בְּצֵאתֶךָ", "Béni seras-tu à ton arrivée, et béni encore à ton départ !", "Deutéronome 28, 6"],
  ["חַסְדֵי ה׳ כִּי לֹא־תָמְנוּ […] חֲדָשִׁים לַבְּקָרִים", "Les bontés de l’Éternel ne sont pas taries […]. Elles se renouvellent chaque matin.", "Lamentations 3, 22-23"],
];

/** Un verset par jour, toujours le même pour tout le monde */
export function versetDuJour(n) {
  const [he, fr, source] = VERSETS[((n % VERSETS.length) + VERSETS.length) % VERSETS.length];
  return { he, fr, source };
}
