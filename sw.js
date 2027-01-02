// Garde Kavana sur le téléphone : elle s'ouvre tout de suite, même sans réseau.
// Fichier fabriqué par outils/web.mjs, à ne pas modifier à la main. Version du 2 janvier 2027 à 11:19.
//
// Mise à jour : une nouvelle version n'est utilisée que si tous ses fichiers sont arrivés, et arrivés intacts.
// Seuls les fichiers qui ont changé sont téléchargés.
// Les livres du Tanakh et de la Michna sont lourds : chacun est gardé la première fois qu'on l'ouvre.

const FICHIERS = {
  "app.js": "d45aa7e5dc6e9f4e",
  "composants/ApercuNotification.js": "619ae0397589a58e",
  "composants/AvisOmer.js": "a1b394f82058281c",
  "composants/Boussole.js": "c744afb92ea95003",
  "composants/BoutonFaite.js": "30279e1b19c7ab19",
  "composants/Cadran.js": "e66edd560bf48072",
  "composants/Champs.js": "84f0eceb82ecb7a8",
  "composants/Chiffres.js": "f030202743ebd06a",
  "composants/Etoile.js": "52edc8d59300acd6",
  "composants/Feuille.js": "fea6f953bab7336f",
  "composants/Grenade.js": "b153a4cf3ad0ced8",
  "composants/HistoriqueMitsvot.js": "f4a6e0184b0aedbd",
  "composants/Icones.js": "0f26a47340a92f14",
  "composants/Installer.js": "abbf5de41fbcc131",
  "composants/ListeHoraires.js": "a0fb8f4bd5ba2188",
  "composants/Navigation.js": "a584e719098ed5a8",
  "composants/PageTexte.js": "01fea189f16e24a7",
  "composants/Particules.js": "f0dcbdbd4dea4995",
  "composants/Passages.js": "a3537f38dac3b7db",
  "composants/Protection.js": "34bec70b9f19c06c",
  "composants/ReglagesLecture.js": "f536faa716e5538c",
  "composants/base.js": "7412615679cd2db8",
  "donnees/aliments.js": "778a03644b6a7b5e",
  "donnees/arvit-ashkenaze.json": "e54bff968542a149",
  "donnees/arvit-sepharade.json": "ae08a115be46c158",
  "donnees/berakhot-ashkenaze.json": "ede1e3bead1cb0aa",
  "donnees/berakhot-sepharade.json": "723dbbad1dcf67fa",
  "donnees/chaharit-ashkenaze.json": "0d198f904b8dc1a0",
  "donnees/chaharit-sepharade.json": "3be2309b4a810de7",
  "donnees/etude.js": "d826ff6e1bb6e354",
  "donnees/fetes.js": "b4136bfc3d7ba73a",
  "donnees/hilloulot.js": "900d534852331e32",
  "donnees/lectures.js": "c94bb048d2d293bf",
  "donnees/minha-ashkenaze.json": "afa5ac8cc8767a6b",
  "donnees/minha-sepharade.json": "8e5f930b77d7fa0e",
  "donnees/mitsvot.js": "79ac153b7969040f",
  "donnees/recits.js": "cf2db234be7fcc6e",
  "donnees/tehilim.json": "9a51e668787dfc39",
  "donnees/textes.js": "31758c6309f2253d",
  "donnees/versets.js": "cec67a62c369a936",
  "donnees/villes.js": "556f46a96ceb7998",
  "ecrans/Accueil.js": "60ba5cbbbc44f3ef",
  "ecrans/Aliments.js": "5404ebb61dd2fd01",
  "ecrans/Bientot.js": "46321e09ca3c2eb9",
  "ecrans/Calendrier.js": "4cbbbf87f8c9228a",
  "ecrans/ChoixMitsvot.js": "ae48ffbc19317ba7",
  "ecrans/Etude.js": "2ec0d04101dd16d5",
  "ecrans/Extrait.js": "c207b1d564de0f67",
  "ecrans/Fete.js": "5352df7bbdfc1d34",
  "ecrans/Lecteur.js": "78aea09c01bd69cc",
  "ecrans/MesDates.js": "695287293a151cc1",
  "ecrans/Mitsvot.js": "14f6897c413fbc59",
  "ecrans/Onboarding.js": "7f71b415c08cbdb6",
  "ecrans/PagesEtude.js": "788bc846c2e0458d",
  "ecrans/Parcours.js": "ada4520ccf7ee248",
  "ecrans/Rappels.js": "5abb50900e2b2273",
  "ecrans/Recherche.js": "3ad5854b854ce2f8",
  "ecrans/Reglages.js": "2f378bca043618e6",
  "ecrans/Siddour.js": "9ad20fec34d0da72",
  "index.html": "031f79b3e2f1f451",
  "lib/htm.umd.js": "7a31776e04bd4afd",
  "lib/react-dom.production.min.js": "35f4f974f4b2bcd4",
  "lib/react.production.min.js": "d949f1c3687aedad",
  "logique/aliments.js": "82c0513fac35b504",
  "logique/anniversaires.js": "02924abde5993ab5",
  "logique/boussole.js": "30a90b46593ed2e0",
  "logique/calendrier.js": "dac33ef446625906",
  "logique/chercher-etude.js": "a789f54e9fefae1d",
  "logique/dates.js": "ec96622648d7f889",
  "logique/ecran.js": "e56f83db760e8d67",
  "logique/essais.js": "5c6f6d8981ac6cca",
  "logique/etude.js": "bcce117af3364e4e",
  "logique/fetes.js": "398c237deb8389bd",
  "logique/horloge.js": "52851a76b3dda2ec",
  "logique/journee.js": "7ef91271288d7bb6",
  "logique/lecture.js": "ed1c4614ba5607d0",
  "logique/liste.js": "29d1ccd273c9ddc2",
  "logique/miseajour.js": "b2c97a8a90902f57",
  "logique/mitsvot.js": "f7819ecc6e040a32",
  "logique/moments.js": "3f2b6d801500fe80",
  "logique/nord.js": "9161a3cbd87b5cd7",
  "logique/notifications.js": "c1e74a1e7fc61dda",
  "logique/office.js": "793999bb3a5fe5a1",
  "logique/parcours.js": "3aee3de61c78de96",
  "logique/partage.js": "95c379f3c164f1e3",
  "logique/rappels.js": "5719dc30ce04f2e7",
  "logique/recherche.js": "90ab7c52ed25d991",
  "logique/retour.js": "e342f54c7c2b78ec",
  "logique/stockage.js": "2e315d3b02301d69",
  "logique/version.js": "c45e72be0bc81aab",
  "logique/zmanim.js": "cbe73dc32f9d80ef",
  "manifest.webmanifest": "7ec47b61cc81f991",
  "polices/assistant-latin-wght-normal.woff2": "36003b5008373a25",
  "polices/bellefair-hebrew-400-normal.woff2": "62dc6d56251bd226",
  "polices/bellefair-latin-400-normal.woff2": "b9f8e3a52203f3c2",
  "polices/frank-ruhl-libre-hebrew-400-normal.woff2": "01f31bbc623e3e55",
  "style.css": "aba2b5061b0cd733"
};
const LIVRES = {
  "donnees/michna/arakhin.json": "534f1aee830871c1",
  "donnees/michna/avoda-zara.json": "e8689ffb6643112e",
  "donnees/michna/avot.json": "8ae61731897cff0b",
  "donnees/michna/baba-batra.json": "bccf30f145a0c4de",
  "donnees/michna/baba-kama.json": "5370ef1d7ef05238",
  "donnees/michna/baba-metsia.json": "850500cdad082942",
  "donnees/michna/beitsa.json": "277ce2a8cec35d4d",
  "donnees/michna/bekhorot.json": "ff28042114b93d95",
  "donnees/michna/berakhot.json": "2a90c34f1f37523a",
  "donnees/michna/bikourim.json": "acc0c290a7539d34",
  "donnees/michna/chabbat.json": "336fda55e41b1281",
  "donnees/michna/chekalim.json": "a629d82ccc1fa448",
  "donnees/michna/cheviit.json": "e04919e91ee2b6ba",
  "donnees/michna/chevouot.json": "d6a090767c6175ea",
  "donnees/michna/demai.json": "25e7e24a0c530f31",
  "donnees/michna/edouyot.json": "5d35ed276ab963ee",
  "donnees/michna/erouvin.json": "b9ff8cce019ebc6b",
  "donnees/michna/guittin.json": "3c997d91269e32dc",
  "donnees/michna/haguiga.json": "527073d1fa041b68",
  "donnees/michna/halla.json": "8e1294e27ebba18c",
  "donnees/michna/horayot.json": "d6304cb8ad7a0169",
  "donnees/michna/houlin.json": "663bbd93f9118765",
  "donnees/michna/kelim.json": "a1ffb8f1b36cb8ed",
  "donnees/michna/keritot.json": "1e58c1a2edd83cdf",
  "donnees/michna/ketoubot.json": "6a498133b6a34cab",
  "donnees/michna/kidouchin.json": "4e5682d9968356be",
  "donnees/michna/kilayim.json": "173315cdd5f0d8ea",
  "donnees/michna/kinim.json": "97edabbafbfc6a57",
  "donnees/michna/maasrot.json": "6b6e55b90649e31c",
  "donnees/michna/maasser-cheni.json": "d25a7a09d26d16e0",
  "donnees/michna/makhchirin.json": "d93e4daa1d8c13e5",
  "donnees/michna/makot.json": "8d17c54ae99c0619",
  "donnees/michna/meguila.json": "bcb55eca7ead2ba0",
  "donnees/michna/meila.json": "9f106304af49fe98",
  "donnees/michna/menahot.json": "2c5b3ff80b598d55",
  "donnees/michna/midot.json": "18219a20fb8cdedd",
  "donnees/michna/mikvaot.json": "d28a110f6961e6a3",
  "donnees/michna/moed-katan.json": "bd7106c39d0f49cc",
  "donnees/michna/nazir.json": "f8b73fe9dcfef59a",
  "donnees/michna/nedarim.json": "bc2d4cc7bbf2f58b",
  "donnees/michna/negaim.json": "3125e59687a0943d",
  "donnees/michna/nida.json": "c16a0f44f2c5e337",
  "donnees/michna/ohalot.json": "bce93dfa7adc0250",
  "donnees/michna/orla.json": "351cb4ca122871bd",
  "donnees/michna/ouktsin.json": "a6bca573c80672e4",
  "donnees/michna/para.json": "46d3df8d1210677f",
  "donnees/michna/pea.json": "3c309755d842f201",
  "donnees/michna/pessahim.json": "4895a2edb49ea4bd",
  "donnees/michna/roch-hachana.json": "6acec3503d5fa76b",
  "donnees/michna/sanhedrin.json": "80db914731bdfd32",
  "donnees/michna/sota.json": "1818258904cd2773",
  "donnees/michna/soucca.json": "c6ecca293002d70d",
  "donnees/michna/taanit.json": "d5de74e917b02113",
  "donnees/michna/taharot.json": "7d0c1e6f66f92e78",
  "donnees/michna/tamid.json": "3f724e498023b29b",
  "donnees/michna/temoura.json": "bd5d428e8ce38ab8",
  "donnees/michna/teroumot.json": "addc6bdc5fbd87cc",
  "donnees/michna/tevoul-yom.json": "d68a293f61ac48a0",
  "donnees/michna/yadayim.json": "7814d6a6de83c6d2",
  "donnees/michna/yevamot.json": "de6419b3ff38cdfe",
  "donnees/michna/yoma.json": "57b8cb7bab1570f0",
  "donnees/michna/zavim.json": "4f388b43e4619d84",
  "donnees/michna/zevahim.json": "0e5ace60b686f3f5",
  "donnees/tanakh/amos.json": "1027bf109b72630c",
  "donnees/tanakh/bamidbar.json": "6de3cd95b2c47b5f",
  "donnees/tanakh/berechit.json": "24da2b209e43fa13",
  "donnees/tanakh/chemot.json": "af4c8d56a1ef1793",
  "donnees/tanakh/chemouel-1.json": "5091ceee10ecf2cb",
  "donnees/tanakh/chemouel-2.json": "f358b7ff0bdec96e",
  "donnees/tanakh/chir-hachirim.json": "c0fe9470a1aab4b5",
  "donnees/tanakh/choftim.json": "1e85bf17095b95f5",
  "donnees/tanakh/daniel.json": "fbd87eaf040683fd",
  "donnees/tanakh/devarim.json": "ba67794e5ebda465",
  "donnees/tanakh/divre-hayamim-1.json": "2b684f63dd005001",
  "donnees/tanakh/divre-hayamim-2.json": "80b35a2c2d67b321",
  "donnees/tanakh/eikha.json": "218cd0e3b069c786",
  "donnees/tanakh/esther.json": "cadebc756b929442",
  "donnees/tanakh/ezra.json": "0e07fa09cec57217",
  "donnees/tanakh/habakouk.json": "f24deaf954a2e441",
  "donnees/tanakh/haggai.json": "23047e530c211e04",
  "donnees/tanakh/hochea.json": "d72b74823a2cb14a",
  "donnees/tanakh/iyov.json": "9fb5c3591f41ce45",
  "donnees/tanakh/kohelet.json": "485bf16d13989c07",
  "donnees/tanakh/malakhi.json": "3db2adb8ff808bc2",
  "donnees/tanakh/melakhim-1.json": "180ad5ae1513bebe",
  "donnees/tanakh/melakhim-2.json": "aeaf8877572e8056",
  "donnees/tanakh/michle.json": "5c753e965876597b",
  "donnees/tanakh/mikha.json": "be89e8f08e9a9149",
  "donnees/tanakh/nahoum.json": "719bc68d51a55c40",
  "donnees/tanakh/nehemia.json": "21304d4cf35c30d2",
  "donnees/tanakh/ovadia.json": "212d6ce2cfa75035",
  "donnees/tanakh/ruth.json": "4c646ffb6d98aba8",
  "donnees/tanakh/tsefania.json": "3b19517fc392ab35",
  "donnees/tanakh/vayikra.json": "b6b318faa1125719",
  "donnees/tanakh/yechaya.json": "ba78552c66f42b9c",
  "donnees/tanakh/yehezkel.json": "45acf27c330bcdf9",
  "donnees/tanakh/yehochoua.json": "01a326e252f92804",
  "donnees/tanakh/yirmeya.json": "67698e3ceb66b929",
  "donnees/tanakh/yoel.json": "50da687152c6fc17",
  "donnees/tanakh/yona.json": "67f02161260baa16",
  "donnees/tanakh/zekharia.json": "40bf45bcab04f0f5"
};
const CACHE = 'kavana';
const base = self.registration.scope;
const adresse = (f) => `${base}${f}?v=${FICHIERS[f] ?? LIVRES[f]}`;
const nom = (url) => decodeURIComponent(url.slice(base.length).split(/[?#]/)[0]);

async function empreinte(octets) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', octets));
  return Array.from(h, (o) => o.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

async function telecharger(cache, f) {
  if (await cache.match(adresse(f))) return;
  const reponse = await fetch(adresse(f), { cache: 'no-store', credentials: 'omit' });
  if (!reponse.ok) throw new Error(`${f} : ${reponse.status}`);
  if ((await empreinte(await reponse.clone().arrayBuffer())) !== (FICHIERS[f] ?? LIVRES[f])) throw new Error(`${f} : ancienne version`);
  await cache.put(adresse(f), reponse);
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(Object.keys(FICHIERS).map((f) => telecharger(cache, f)));
    // Un livre déjà ouvert et corrigé depuis : sa nouvelle version arrive aussi, sans bloquer la mise à jour
    const ouverts = new Set((await cache.keys()).map((q) => nom(q.url)).filter((f) => LIVRES[f]));
    await Promise.all([...ouverts].map((f) => telecharger(cache, f).catch(() => {})));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const utiles = new Set([...Object.keys(FICHIERS), ...Object.keys(LIVRES)].map(adresse));
    await Promise.all((await cache.keys()).filter((q) => !utiles.has(q.url)).map((q) => cache.delete(q)));
    await self.clients.claim();
  })());
});

// L'appli choisit le bon moment pour changer de version, jamais pendant une prière (voir logique/miseajour.js)
self.addEventListener('message', (e) => { if (e.data === 'utiliser') self.skipWaiting(); });

/** Un livre : celui du téléphone, sinon celui du réseau, gardé pour la prochaine fois */
async function ouvrirLivre(f) {
  const cache = await caches.open(CACHE);
  const garde = await cache.match(adresse(f));
  if (garde) return garde;
  const reponse = await fetch(adresse(f), { cache: 'no-store', credentials: 'omit' });
  if (reponse.ok && (await empreinte(await reponse.clone().arrayBuffer())) === LIVRES[f]) await cache.put(adresse(f), reponse.clone()).catch(() => {}); // téléphone plein : on lit quand même
  return reponse;
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(base)) return;
  const chemin = nom(request.url);
  const f = request.mode === 'navigate' || chemin === '' ? 'index.html' : chemin;
  if (LIVRES[f]) { e.respondWith(ouvrirLivre(f)); return; }
  if (!FICHIERS[f]) return;
  e.respondWith(caches.open(CACHE).then((cache) => cache.match(adresse(f))).then((garde) => garde ?? fetch(request)));
});

/* ---------- Rappels (voir logique/notifications.js et le dossier serveur) ---------- */

// Un iPhone récent affiche la notification tout seul. Partout ailleurs, c'est ici.
self.addEventListener('push', (e) => {
  let n = {};
  try { n = e.data.json().notification ?? {}; } catch { /* message illisible : on affiche quand même quelque chose, les téléphones l'exigent */ }
  e.waitUntil(self.registration.showNotification(n.title ?? 'Kavana', {
    body: n.body ?? 'Ouvre l’appli pour voir ta prochaine prière.', tag: n.tag, icon: n.icon, badge: n.badge, lang: 'fr', dir: 'ltr', data: { url: n.navigate ?? base },
  }));
});

// Notification touchée : on revient dans l'appli si elle est ouverte, sinon on l'ouvre à la bonne page
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data?.url ?? base;
  e.waitUntil((async () => {
    const ouverte = (await self.clients.matchAll({ type: 'window' })).find((c) => c.url.startsWith(base));
    if (!ouverte) { await self.clients.openWindow(url); return; }
    await ouverte.focus().catch(() => {});
    ouverte.postMessage({ ouvrir: new URL(url).searchParams.get('ouvrir') ?? 'accueil' });
  })());
});

// Le navigateur a changé d'adresse de notification : on la donne au service, pour que les rappels continuent
self.addEventListener('pushsubscriptionchange', (e) => {
  e.waitUntil((async () => {
    const garde = await (await caches.open('kavana-rappels')).match('demande');
    if (!garde) return;
    const { service, cle, demande } = await garde.json();
    const abonnement = e.newSubscription ?? await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cle });
    await fetch(`${service}/rappels`, { method: 'POST', body: JSON.stringify({ abonnement, ...demande }), credentials: 'omit' });
  })());
});
