// Garde Kavana sur le téléphone : elle s'ouvre tout de suite, même sans réseau.
// Fichier fabriqué par outils/web.mjs, à ne pas modifier à la main. Version du __DATE__.
//
// Mise à jour : une nouvelle version n'est utilisée que si tous ses fichiers sont arrivés, et arrivés intacts.
// Seuls les fichiers qui ont changé sont téléchargés.
// Les livres du Tanakh et de la Michna sont lourds : chacun est gardé la première fois qu'on l'ouvre.

const FICHIERS = '__FICHIERS__';
const LIVRES = '__LIVRES__';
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
