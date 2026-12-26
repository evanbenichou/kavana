// Garde Kavana sur le téléphone : elle s'ouvre tout de suite, même sans réseau.
// Fichier fabriqué par outils/web.mjs, à ne pas modifier à la main. Version du 27 décembre 2026 à 00:38.
//
// Mise à jour : une nouvelle version n'est utilisée que si tous ses fichiers sont arrivés, et arrivés intacts.
// Seuls les fichiers qui ont changé sont téléchargés.

const FICHIERS = {
  "app.js": "11a77cd01736f3ad",
  "composants/Cadran.js": "e66edd560bf48072",
  "composants/Champs.js": "2749980ec8ceca68",
  "composants/Chiffres.js": "f030202743ebd06a",
  "composants/Etoile.js": "52edc8d59300acd6",
  "composants/Feuille.js": "87fb600a9d46d98c",
  "composants/Grenade.js": "b153a4cf3ad0ced8",
  "composants/HistoriqueMitsvot.js": "f4a6e0184b0aedbd",
  "composants/Icones.js": "da980c4cd94f4b57",
  "composants/Installer.js": "abbf5de41fbcc131",
  "composants/ListeHoraires.js": "6bb90aec194ea256",
  "composants/Navigation.js": "a584e719098ed5a8",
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
  "donnees/fetes.js": "c9b8fe4ea4083f6f",
  "donnees/minha-ashkenaze.json": "9024c021cb682559",
  "donnees/minha-sepharade.json": "02c476a6f7105eb3",
  "donnees/mitsvot.js": "f0079a00a5908d79",
  "donnees/textes.js": "21dcdf22735e9b68",
  "donnees/versets.js": "eb82fdc9c192d6d5",
  "donnees/villes.js": "556f46a96ceb7998",
  "ecrans/Accueil.js": "0e6446020ee92844",
  "ecrans/Bientot.js": "46321e09ca3c2eb9",
  "ecrans/Calendrier.js": "c2aa72a52508f03c",
  "ecrans/ChoixMitsvot.js": "ae48ffbc19317ba7",
  "ecrans/Extrait.js": "a650420505ccfb96",
  "ecrans/Fete.js": "5352df7bbdfc1d34",
  "ecrans/Lecteur.js": "cf72fddf9b53cffa",
  "ecrans/MesDates.js": "e88b91d138279a83",
  "ecrans/Mitsvot.js": "9ed5ff994a68c59f",
  "ecrans/Onboarding.js": "2dae3d61858e5a31",
  "ecrans/Recherche.js": "c69ecc07c965fb61",
  "ecrans/Reglages.js": "c476954d4d4c0124",
  "ecrans/Siddour.js": "d6c84e8851495be9",
  "index.html": "6290737260b21cf2",
  "lib/htm.umd.js": "7a31776e04bd4afd",
  "lib/react-dom.production.min.js": "35f4f974f4b2bcd4",
  "lib/react.production.min.js": "d949f1c3687aedad",
  "logique/anniversaires.js": "02924abde5993ab5",
  "logique/calendrier.js": "565dfca7c2a3b441",
  "logique/dates.js": "9c2f4cae5377d0ff",
  "logique/essais.js": "5c6f6d8981ac6cca",
  "logique/fetes.js": "5533be22ba60782d",
  "logique/horloge.js": "52851a76b3dda2ec",
  "logique/journee.js": "dbb4167710a49cde",
  "logique/lecture.js": "ed0d2b3078507940",
  "logique/miseajour.js": "b2c97a8a90902f57",
  "logique/mitsvot.js": "94ed4e33400e4aa9",
  "logique/moments.js": "ccf57135ac25ddf8",
  "logique/office.js": "f55934b611414431",
  "logique/recherche.js": "85dea8219283f167",
  "logique/retour.js": "e342f54c7c2b78ec",
  "logique/stockage.js": "32974c1cd11bd736",
  "logique/version.js": "c45e72be0bc81aab",
  "logique/zmanim.js": "78069cd396ace133",
  "manifest.webmanifest": "f5f608f314731876",
  "polices/assistant-latin-wght-normal.woff2": "8466e124dec36834",
  "polices/bellefair-hebrew-400-normal.woff2": "62dc6d56251bd226",
  "polices/bellefair-latin-400-normal.woff2": "b9f8e3a52203f3c2",
  "polices/frank-ruhl-libre-hebrew-400-normal.woff2": "01f31bbc623e3e55",
  "style.css": "20d5272e1961d6a6"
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
