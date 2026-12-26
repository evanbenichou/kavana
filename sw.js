// Garde Kavana sur le téléphone : elle s'ouvre tout de suite, même sans réseau.
// Fichier fabriqué par outils/web.mjs, à ne pas modifier à la main. Version du 26 décembre 2026 à 19:19.
//
// Mise à jour : une nouvelle version n'est utilisée que si tous ses fichiers sont arrivés, et arrivés intacts.
// Seuls les fichiers qui ont changé sont téléchargés.

const FICHIERS = {
  "app.js": "f9f0bdb1548f464c",
  "composants/Cadran.js": "e66edd560bf48072",
  "composants/Champs.js": "2749980ec8ceca68",
  "composants/Chiffres.js": "f030202743ebd06a",
  "composants/Etoile.js": "52edc8d59300acd6",
  "composants/Feuille.js": "460af9b1397c99b3",
  "composants/Icones.js": "3f71a54670d3b243",
  "composants/Installer.js": "abbf5de41fbcc131",
  "composants/Navigation.js": "168c013242911acc",
  "composants/PageTexte.js": "193b233aea670090",
  "composants/Particules.js": "f0dcbdbd4dea4995",
  "composants/Passages.js": "2348e81549ac1521",
  "composants/Protection.js": "34bec70b9f19c06c",
  "composants/ReglagesLecture.js": "85ec904e0d72ad0e",
  "composants/base.js": "7412615679cd2db8",
  "donnees/arvit-ashkenaze.json": "47b1444aa3fff528",
  "donnees/arvit-sepharade.json": "8de4a20eb1d59a73",
  "donnees/berakhot-ashkenaze.json": "aa47cd27053ae989",
  "donnees/berakhot-sepharade.json": "d41fad5c48fb6f16",
  "donnees/chaharit-ashkenaze.json": "16d73b09720d9a76",
  "donnees/chaharit-sepharade.json": "cdbfcd2186c34bfd",
  "donnees/minha-ashkenaze.json": "9024c021cb682559",
  "donnees/minha-sepharade.json": "02c476a6f7105eb3",
  "donnees/textes.js": "908bc528783568c3",
  "donnees/versets.js": "eb82fdc9c192d6d5",
  "donnees/villes.js": "556f46a96ceb7998",
  "ecrans/Accueil.js": "422f42d569996646",
  "ecrans/Bientot.js": "cba5f961793651e8",
  "ecrans/Extrait.js": "a650420505ccfb96",
  "ecrans/Lecteur.js": "cf72fddf9b53cffa",
  "ecrans/Onboarding.js": "2dae3d61858e5a31",
  "ecrans/Recherche.js": "c69ecc07c965fb61",
  "ecrans/Reglages.js": "65779af651f62609",
  "ecrans/Siddour.js": "d6c84e8851495be9",
  "index.html": "f956f4c56532a4fd",
  "lib/htm.umd.js": "7a31776e04bd4afd",
  "lib/react-dom.production.min.js": "35f4f974f4b2bcd4",
  "lib/react.production.min.js": "d949f1c3687aedad",
  "logique/calendrier.js": "4fa76aba44117a9f",
  "logique/dates.js": "6b5ab52d9df26740",
  "logique/essais.js": "5c6f6d8981ac6cca",
  "logique/horloge.js": "52851a76b3dda2ec",
  "logique/journee.js": "2919f1248c43ac1f",
  "logique/lecture.js": "ed0d2b3078507940",
  "logique/miseajour.js": "b2c97a8a90902f57",
  "logique/moments.js": "ccf57135ac25ddf8",
  "logique/office.js": "f056348721746922",
  "logique/recherche.js": "85dea8219283f167",
  "logique/retour.js": "40855848dff62533",
  "logique/stockage.js": "35cae8902589c5e5",
  "logique/version.js": "c45e72be0bc81aab",
  "logique/zmanim.js": "78069cd396ace133",
  "manifest.webmanifest": "89f45dd0001ad7f1",
  "polices/assistant-latin-wght-normal.woff2": "8466e124dec36834",
  "polices/bellefair-hebrew-400-normal.woff2": "62dc6d56251bd226",
  "polices/bellefair-latin-400-normal.woff2": "b9f8e3a52203f3c2",
  "polices/frank-ruhl-libre-hebrew-400-normal.woff2": "01f31bbc623e3e55",
  "style.css": "eab37f22cfed1d8a"
};
const CACHE = 'kavana';
const base = self.registration.scope;
const adresse = (f) => `${base}${f}?v=${FICHIERS[f]}`;

async function empreinte(octets) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', octets));
  return Array.from(h, (o) => o.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

async function telecharger(cache, f) {
  if (await cache.match(adresse(f))) return;
  const reponse = await fetch(adresse(f), { cache: 'no-store', credentials: 'omit' });
  if (!reponse.ok) throw new Error(`${f} : ${reponse.status}`);
  if ((await empreinte(await reponse.clone().arrayBuffer())) !== FICHIERS[f]) throw new Error(`${f} : ancienne version`);
  await cache.put(adresse(f), reponse);
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => Promise.all(Object.keys(FICHIERS).map((f) => telecharger(cache, f)))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const utiles = new Set(Object.keys(FICHIERS).map(adresse));
    await Promise.all((await cache.keys()).filter((q) => !utiles.has(q.url)).map((q) => cache.delete(q)));
    await self.clients.claim();
  })());
});

// L'appli choisit le bon moment pour changer de version, jamais pendant une prière (voir logique/miseajour.js)
self.addEventListener('message', (e) => { if (e.data === 'utiliser') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(base)) return;
  const chemin = decodeURIComponent(request.url.slice(base.length).split(/[?#]/)[0]);
  const f = request.mode === 'navigate' || chemin === '' ? 'index.html' : chemin;
  if (!FICHIERS[f]) return;
  e.respondWith(caches.open(CACHE).then((cache) => cache.match(adresse(f))).then((garde) => garde ?? fetch(request)));
});
