// Consignes et introductions communes aux deux rites
export const BENEDICTIONS=[null,
 ['Les pères','Avot'],['La puissance de D.','Guévourot'],['La sainteté de D.','Kédouchat Hachem'],['L’intelligence','Daat'],['Le retour','Téchouva'],
 ['Le pardon','Séli’ha'],['La délivrance','Guéoula'],['La guérison','Réfoua'],['La bénédiction des années','Birkat hachanim'],['Le rassemblement des exilés','Kibouts galouyot'],
 ['La justice','Michpat'],['Contre le mal','Birkat haminim'],['Les justes','Tsadikim'],['La reconstruction de Jérusalem','Boné Yérouchalaïm'],['La lignée de David','Malkhout bét David'],
 ['Écoute notre prière','Choméa téfila'],['Le retour à Sion','Avoda'],['La gratitude','Hodaa'],['La paix','Chalom']];
export const PAS_AVANT='Pieds joints, face à Jérusalem. Recule de trois pas, puis avance de trois pas.';
/** Demande personnelle dans « Écoute notre prière » : juste après « véta'hanounim ata » chez les Sépharades (Ben Ich 'Haï, Torah Lichma) ; avant « Ki ata choméa » chez les Ashkénazes */
export const DEMANDE=(mots)=>`C’est ici, après « ${mots} », que tu peux ajouter une demande personnelle, avec tes propres mots. Reprends ensuite la bénédiction.`;
/** Amida : on prononce à voix basse, en s'entendant sans que les voisins entendent (Choul'han Aroukh, Ora'h 'Haïm 101, 2) */
export const VOIX_AMIDA={voix:'amida'};
/** On s'incline quatre fois : au début et à la fin de « Les pères », au début et à la fin de « La gratitude » (Choul'han Aroukh, Ora'h 'Haïm 113, 1) */
export const INCLINE_DEBUT='Incline-toi à « Baroukh », redresse-toi au nom de D.';
export const TECHOUVA='Pendant les dix jours entre Roch Hachana et Kippour';
export const INTRO_AMIDA='Le cœur de la prière : dix-neuf bénédictions, dites sans s’interrompre.';
export const INTRO_ACHRE='Le psaume 145, de la lettre alef à la lettre tav.';
/** « Potéa'h ét yadékha » : il faut y penser, sinon on redit le verset (Choul'han Aroukh, Ora'h 'Haïm 51, 7). Mains ouvertes : usage sépharade (Ben Ich 'Haï, Torah Lichma 31). */
const COEUR='pense à ces mots : c’est le cœur d’Achré. Si tu les as dits sans y penser, redis-les.';
export const POTEAH={sepharade:`Ouvre les mains vers le ciel et ${COEUR}`,ashkenaze:`Ici, ${COEUR}`};
export const INTRO_ALENOU='On termine avec l’espoir d’un monde réuni.';
/** Celui qui dit le Kaddich recule de trois pas avant « Ossé chalom » (consigne du siddour source, dans les trois prières) */
export const PAS_KADDICH='Si c’est toi qui le dis, recule de trois pas avant ces mots.';
export const INTRO_KADDICH='L’officiant le dit à voix haute, avec un minyan. L’assemblée répond « Amén ».';
export const FR={
 benisCloture:'Béni sois-Tu, Éternel,',
 oseChalom:'Que Celui qui fait la paix dans Ses hauteurs fasse',
};
