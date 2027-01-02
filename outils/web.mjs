// Fabrique la version web app (celle qui s'installe sur l'écran d'accueil) à partir des fichiers du prototype :
//   node outils/web.mjs <dossier de sortie> <adresse publique> <dossier des icônes>
// Elle ajoute les icônes, le manifeste et sw.js, qui garde l'appli sur le téléphone et la met à jour.

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const [sortie, adresse, icones] = process.argv.slice(2);
const source = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOSSIERS = ['composants', 'donnees', 'ecrans', 'lib', 'logique', 'polices'];
const A_LA_DEMANDE = /^donnees\/(tanakh|michna)\//; // gardés sur le téléphone à la première ouverture
const NOIR = '#0A0A0A';
const NOM = 'Kavana'; // sous l'icône
const TITRE = 'Kavana Siddour'; // dans les recherches : seul, le nom désigne aussi un chanteur et d'autres applis
const SLOGAN = 'Ton Siddour, à ton rythme. Ne rate plus aucune prière.';
const DESCRIPTION = 'Siddour en français, horaires, mitsvot et calendrier juif. Prototype en test.';

// Écrans de lancement des iPhone : largeur, hauteur, finesse de l'écran
const IPHONES = [[375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3], [390, 844, 3], [428, 926, 3],
  [393, 852, 3], [430, 932, 3], [402, 874, 3], [440, 956, 3], [420, 912, 3]];

const remplacer = (texte, avant, apres) => {
  if (texte.split(avant).length !== 2) throw new Error(`index.html a changé, à revoir : ${String(avant).slice(0, 80)}`);
  return texte.replace(avant, () => apres);
};

/* ---------- Fichiers de l'appli ---------- */

for (const d of [...DOSSIERS, 'icones', 'outils', 'serveur']) rmSync(join(sortie, d), { recursive: true, force: true });
mkdirSync(sortie, { recursive: true });
for (const d of [...DOSSIERS, 'outils', 'serveur']) cpSync(join(source, d), join(sortie, d), { recursive: true });
for (const f of ['app.js', 'style.css', 'wrangler.jsonc']) cpSync(join(source, f), join(sortie, f));
cpSync(icones, join(sortie, 'icones'), { recursive: true });
writeFileSync(join(sortie, '.nojekyll'), '');

/* ---------- Page ---------- */

const date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' }).format(new Date());
const lancements = IPHONES.map(([l, h, e]) => `<link rel="apple-touch-startup-image" media="(device-width: ${l}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${e}) and (orientation: portrait)" href="icones/lancement-${l * e}x${h * e}.png">`);

// La page du prototype est gardée dans outils/, pour pouvoir refaire cette version à partir du dépôt seul
const pageGardee = join(source, 'outils/index.prototype.html');
let page = readFileSync(existsSync(pageGardee) ? pageGardee : join(source, 'index.html'), 'utf8');
writeFileSync(join(sortie, 'outils/index.prototype.html'), page);
page = remplacer(page, '<html lang="fr">', '<html lang="fr" data-version="web">');
page = remplacer(page, '<title>Prototype Kavana</title>', `<title>${TITRE}</title>`);
page = remplacer(page, /<meta name="claude:search"[^>]*>\n/, [
  `<meta name="description" content="${DESCRIPTION}">`,
  '<meta name="robots" content="noindex">', // tant que l'appli est en test, elle ne doit pas sortir dans Google
  `<meta name="kavana-version" content="${date}">`,
  `<meta property="og:title" content="${TITRE}">`,
  `<meta property="og:description" content="${SLOGAN}">`,
  '<meta property="og:type" content="website">',
  `<meta property="og:url" content="${adresse}">`,
  `<meta property="og:image" content="${adresse}icones/partage.png">`,
  '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
  '<meta property="og:locale" content="fr_FR">',
  '',
].join('\n'));
page = remplacer(page, `<meta name="theme-color" content="${NOIR}">\n`, [
  `<meta name="theme-color" content="${NOIR}">`,
  '<meta name="color-scheme" content="dark">',
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="icon" type="image/png" sizes="48x48" href="icones/icone-48.png">',
  '<link rel="apple-touch-icon" href="icones/icone-180.png">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  `<meta name="apple-mobile-web-app-title" content="${NOM}">`,
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  ...lancements,
  '<script>',
  '// Android propose d’installer l’appli : on garde l’invitation pour notre propre bouton',
  "addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.kavanaInvitation = e; dispatchEvent(new Event('kavana-invitation')); });",
  '</script>',
  '',
].join('\n'));
page = remplacer(page, 'Le prototype n’a pas pu se charger. Vérifie ta connexion, puis rouvre le lien.', 'Kavana n’a pas pu se charger. Vérifie ta connexion, puis rouvre l’appli.');
writeFileSync(join(sortie, 'index.html'), page);

/* ---------- Manifeste : nom, icône et plein écran ---------- */

const icone = (px, purpose) => ({ src: `icones/icone-${px}.png`, sizes: `${px}x${px}`, type: 'image/png', purpose });
writeFileSync(join(sortie, 'manifest.webmanifest'), `${JSON.stringify({
  id: new URL(adresse).pathname, // propre à Kavana : un même compte GitHub peut héberger plusieurs applis
  name: TITRE, short_name: NOM, description: DESCRIPTION, lang: 'fr', dir: 'ltr',
  start_url: './', scope: './', display: 'standalone', orientation: 'portrait',
  background_color: NOIR, theme_color: NOIR, categories: ['lifestyle', 'books'],
  icons: [icone(192, 'any'), icone(512, 'any'), icone(512, 'maskable')],
}, null, 2)}\n`);

/* ---------- sw.js : l'appli gardée sur le téléphone ---------- */

const tous = (dossier) => readdirSync(dossier, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? tous(join(dossier, f.name)) : [join(dossier, f.name)]));
const chemins = ['index.html', 'app.js', 'style.css', 'manifest.webmanifest', ...DOSSIERS.flatMap((d) => tous(join(sortie, d)).map((f) => relative(sortie, f)))].sort();
const empreintes = Object.fromEntries(chemins.map((f) => [f, createHash('sha256').update(readFileSync(join(sortie, f))).digest('hex').slice(0, 16)]));
const modele = readFileSync(join(source, 'outils/sw.modele.js'), 'utf8');
const liste = (garder) => JSON.stringify(Object.fromEntries(Object.entries(empreintes).filter(([f]) => garder === !A_LA_DEMANDE.test(f))), null, 2);
writeFileSync(join(sortie, 'sw.js'), remplacer(remplacer(remplacer(modele, "'__FICHIERS__'", liste(true)), "'__LIVRES__'", liste(false)), '__DATE__', date));

const livres = chemins.filter((f) => A_LA_DEMANDE.test(f)).length;
console.log(`${NOM}, version du ${date} : ${chemins.length - livres} fichiers gardés sur le téléphone, ${livres} livres à la demande`);
