// Mots des Téhilim que la règle générale lit mal : phonétique écrite à la main
import { exceptions, EXCEPTIONS } from './phonetique.js';

exceptions([
  ['שׁוּבוּ', 'chouvou'],
  // La racine « bénir » : le Siddour l'écrit avec un chva, la Bible avec un hatouf. Une seule lecture dans l'appli.
  ['בָּרֲכוּ', 'barékhou'], ['וּבָרֲכוּ', 'ouvarékhou'], ['בָּרֲכִי', 'barékhi'], ['אֲבָרֲכָה', 'avarékha'], ['וַאֲבָרֲכָה', 'vaavarékha'], ['אֲבָרֲכֶךָּ', 'avarékhéka'],
  ['יְבָרֲכוּכָה', 'yévarékhoukha'], ['יְבָרֲכֶנְהוּ', 'yévarékhénhou'], ['וַיְבָרֲכֵם', 'vayévarékhém'], ['וַיְגָרֲשֵׁהוּ', 'vayégaréchéhou'],
]);

// Deux lectures selon le verset (« yachav » ou « yachov », « chaméra » ou « chomra ») : dans les Téhilim, c'est la Massora qui tranche
['יָשָׁב', 'שָׁמְרָה'].forEach((m) => EXCEPTIONS.delete(m.normalize('NFC')));
