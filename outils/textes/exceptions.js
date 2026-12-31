// Mots que la règle générale lit mal : phonétique écrite à la main
import {exceptions} from './phonetique.js';
exceptions([
 // mots sans autre voyelle que « ou »
 ['הוּא','hou'],['צוּר','tsour'],['חוּס','’hous'],['בוּז','vouz'],['בּוּז','bouz'],['שׁוּב','chouv'],['יוּד','youd'],['קֵ"י','ké'],['בְּוָא"ו','bévav'],['סוּרוּ','sourou'],
 // qamats qui se lit « o »
 ['קָרְטוֹב','kortov'],['חָנֵּנוּ','’honénou'],['וְחָנֵּנוּ','vé’honénou'],['יְחָנֵּנוּ','yé’honénou'],['וּתְחָנֵּנוּ','outé’honénou'],['חָנֵּנִי','’honéni'],
 ['זָכְרֵנוּ','zokhrénou'],['כָּתְבֵנוּ','kotvénou'],['וְכָתְבֵנוּ','vékhotvénou'],['שָׁמְרָה','chomra'],['וּפָקְדֵנוּ','oufokdénou'],['עָזְרֵנוּ','ozrénou'],['קָרְאֵנוּ','korénou'],
 ['וּלְעָבְדְךָ','ouléovdékha'],['וּלְעָבְדְּךָ','ouléovdékha'],['וּלְעָבְדָךְ','ouléovdakh'],['נַעֲבָדְךָ','naavodkha'],['זְכָר','zékhor'],['תִּזְכָּר','tizkor'],['וּגְדָל','ouguédol'],
 ['וּבְשָׁכְבְּךָ','ouvéchokhbékha'],['בְּשָׁכְבֵנוּ','béchokhvénou'],['בְּשֹׁכְבֵנוּ','béchokhvénou'],['וּלְעָבְדוֹ','ouléovdo'],['לִשְׁמָרְךָ','lichmorkha'],['יִשְׁמָרְךָ','yichmorkha'],['יִשְׁמָר','yichmor'],
 ['שָׁמְרֵם','chomrém'],['גָּמְלֵם','gomlém'],
 // vérifiés avec le Tanakh selon la Massora, qui distingue les deux qamats
 ['שָׁמְרֵנִי','chomréni'],['יַעֲמָס','yaamos'],['יַעֲמָד','yaamod'],['שָׁפְטָה','chofta'],['תִּשְׁמָר','tichmor'],['חָק','’hok'],['בְּרָב','bérov'],['לִמְשָׁל','limchol'],['יִמְשָׁל','yimchol'],['לְשָׂבְעָה','léssova'],['קָדָשִׁים','kodachim'],
 // divers
 ['קוּדְשָׁא','koudcha'],['יְקַדְּמוּנוּ','yékadémounou'],['אֹיְבֶיךָ','oyévékha'],['קְדֻשָּׁתְךָ','kédouchatékha'],['וַיְבַלְּעוּהָ','vayévaléouha'],['בְּגָבְהֵי','bégovhé'],
 ['וָחֳלָאִים','va’holaïm'],['סַמְמָנֶיהָ','samémanéha'],['לִיגְיוֹנִים','ligyonim'],['לִיגְיוֹנוֹת','ligyonot'],['מָרְדְּכַי','Mordékhaï'],['וְאֶסְתֵּר','véEstér'],
 ['חַטֹּאות','’hatot'],['חַטֹּאותָי','’hatotaï'],
 ['גְּבוּרְתֵּהּ','guévourté'],['שְׁכִינְתֵּהּ','chékhinté'],['וּשְׁכִינְתֵּהּ','ouchékhinté'],['וְתִירֹשְׁךָ','vétirochékha'],
 // lus de la même façon dans les deux rites
 ['מַלְכוּתְךָ','malkhoutékha'],['בִּשְׁמֵי','bichmé'],['מֵאִתְּךָ','méïtékha'],['בִשְׁמֶךָ','vichmékha'],['רִשְׁעֵי','riché'],['וְלִכְבוֹד','vélikhvod'],['וּבִשְׁעָרֶיךָ','ouvicharékha'],['אֶתְכֶם','étkhém'],['לִבְהֶמְתֶּךָ','livhémtékha'],['יֶדְכֶם','yédkhém'],['בִגְדֵיהֶם','vigdéhém'],['יַצִּילְךָ','yatsilékha'],['מִצִּדְּךָ','mitsidékha'],['יִשָּׂאוּנְךָ','yissaounékha'],['אֲשַׂגְּבֵהוּ','assaguévéhou'],['וַאֲכַבְּדֵהוּ','vaakhabédéhou'],['צִדְקָתְךָ','tsidkatékha'],['לִכְבוֹדוֹ','likhvodo'],['יְזַמֶּרְךָ','yézamérkha'],['בָּרְכֵם','barkhém'],
 ['בִּקְרֹב','bikrov'],['דִּמְשַׁבְּחִין','dimchabé’hin'],['בִּטְחוּ','bit’hou'],['בְּיָהּ','béYa'],
 ['יְבָרֶכְךָ','yévarékhékha'],['מִיָּרְדִי','miyordi'],['תְּחָנֵּנוּ','té’honénou'],['הַיְחָבְרְךָ','hayé’hovrékha'],['אֶבְחָנְךָ','év’honkha'],['הָשְׁלַכְתִּי','hochlakhti'],['בְחָפְזִי','vé’hofzi'],['לְעָשְׁקָם','léochkam'],['הַמָּוְתָה','hamavta'],['תָּגֵלְנָה','taguélna'],['נֵהַלְתָּ','néhalta'],['קָשְׁיֵנוּ','kochyénou'],['יִצְרוּנוּ','yitsérounou'],['בִשְׁאוֹל','vichéol'],['בִּשְׁאוֹל','bichéol'],['דְּקוּדְשָׁא','dékoudcha'],['וָחֳלָיִים','va’holayim'],['מִמַּעַיְנֵי','mimaayéné'],['וּנְבָרֶכְךָ','ounévarékhékha'],['לְהַמְשִׁיל','léhamchil'],['יָשָׁב','yachov'],['וּזְכָר','ouzékhor'],['וַחֲמָל','va’hamol'],['דְקוּדְשָׁא','dékoudcha'],
]);
