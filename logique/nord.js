// La boussole d'un téléphone montre le nord magnétique, qui n'est pas tout à fait le vrai nord :
// environ 3° d'écart à Lyon, 13° à Montréal. Ce fichier calcule cet écart, partout dans le monde.
// Modèle magnétique mondial 2025 (NOAA et British Geological Survey, domaine public), valable jusqu'à fin 2029.

const EPOQUE = 2025;
const DEGRE = 12;
// Pour chaque terme (1,0) (1,1) (2,0) (2,1)… : g, h, et leur variation par an
const TERMES = ('-29351.8 0 12 0;-1410.8 4545.4 9.7 -21.5;-2556.6 0 -11.6 0;2951.1 -3133.6 -5.2 -27.7;1649.3 -815.1 -8 -12.1;1361 0 -1.3 0;-2404.1 -56.6 -4.2 4;1243.8 237.5 0.4 -0.3;453.6 -549.5 -15.6 -4.1;'
  + '895 0 -1.6 0;799.5 278.6 -2.4 -1.1;55.7 -133.9 -6 4.1;-281.1 212 5.6 1.6;12.1 -375.6 -7 -4.4;-233.2 0 0.6 0;368.9 45.4 1.4 -0.5;187.2 220.2 0 2.2;-138.7 -122.9 0.6 0.4;-142 43 2.2 1.7;20.9 106.1 0.9 1.9;'
  + '64.4 0 -0.2 0;63.8 -18.4 -0.4 0.3;76.9 16.8 0.9 -1.6;-115.7 48.8 1.2 -0.4;-40.9 -59.8 -0.9 0.9;14.9 10.9 0.3 0.7;-60.7 72.7 0.9 0.9;79.5 0 0 0;-77 -48.9 -0.1 0.6;-8.8 -14.4 -0.1 0.5;59.3 -1 0.5 -0.8;'
  + '15.8 23.4 -0.1 0;2.5 -7.4 -0.8 -1;-11.1 -25.1 -0.8 0.6;14.2 -2.3 0.8 -0.2;23.2 0 -0.1 0;10.8 7.1 0.2 -0.2;-17.5 -12.6 0 0.5;2 11.4 0.5 -0.4;-21.7 -9.7 -0.1 0.4;16.9 12.7 0.3 -0.5;15 0.7 0.2 -0.6;'
  + '-16.8 -5.2 0 0.3;0.9 3.9 0.2 0.2;4.6 0 0 0;7.8 -24.8 -0.1 -0.3;3 12.2 0.1 0.3;-0.2 8.3 0.3 -0.3;-2.5 -3.3 -0.3 0.3;-13.1 -5.2 0 0.2;2.4 7.2 0.3 -0.1;8.6 -0.6 -0.1 -0.2;-8.7 0.8 0.1 0.4;-12.9 10 -0.1 0.1;'
  + '-1.3 0 0.1 0;-6.4 3.3 0 0;0.2 0 0.1 0;2 2.4 0.1 -0.2;-1 5.3 0 0.1;-0.6 -9.1 -0.3 -0.1;-0.9 0.4 0 0.1;1.5 -4.2 -0.1 0;0.9 -3.8 -0.1 -0.1;-2.7 0.9 0 0.2;-3.9 -9.1 0 0;2.9 0 0 0;-1.5 0 0 0;-2.5 2.9 0 0.1;'
  + '2.4 -0.6 0 0;-0.6 0.2 0 0.1;-0.1 0.5 -0.1 0;-0.6 -0.3 0 0;-0.1 -1.2 0 0.1;1.1 -1.7 -0.1 0;-1 -2.9 -0.1 0;-0.2 -1.8 -0.1 0;2.6 -2.3 -0.1 0;-2 0 0 0;-0.2 -1.3 0 0;0.3 0.7 0 0;1.2 1 0 -0.1;-1.3 -1.4 0 0.1;'
  + '0.6 0 0 0;0.6 0.6 0.1 0;0.5 -0.1 0 0;-0.1 0.8 0 0;-0.4 0.1 0 0;-0.2 -1 -0.1 0;-1.3 0.1 0 0;-0.7 0.2 -0.1 -0.1').split(';').map((t) => t.split(' ').map(Number));

const RAD = Math.PI / 180;

/** Écart entre le vrai nord et le nord magnétique, en degrés : positif quand la boussole penche vers l'est */
export function declinaison({ lat, lon }, ms) {
  const ans = ms / 31557600000 + 1970 - EPOQUE;
  // Position sur la Terre, légèrement aplatie aux pôles
  const phi = lat * RAD;
  const e2 = 0.00669437999014;
  const n0 = 6378.137 / Math.sqrt(1 - e2 * Math.sin(phi) ** 2);
  const p = n0 * Math.cos(phi);
  const z = n0 * (1 - e2) * Math.sin(phi);
  const rayon = Math.hypot(p, z);
  const c = z / rayon; // cosinus et sinus de l'angle depuis le pôle Nord
  const s = Math.max(p / rayon, 1e-9);
  const P = [[1]];
  const dP = [[0]];
  let nord = 0;
  let est = 0;
  let bas = 0;
  let k = 0;
  for (let n = 1; n <= DEGRE; n++) {
    P[n] = [];
    dP[n] = [];
    const force = (6371.2 / rayon) ** (n + 2);
    for (let m = 0; m <= n; m++) {
      if (m === n) {
        const f = n === 1 ? 1 : Math.sqrt((2 * n - 1) / (2 * n));
        P[n][n] = f * s * P[n - 1][n - 1];
        dP[n][n] = f * (s * dP[n - 1][n - 1] + c * P[n - 1][n - 1]);
      } else {
        const a = Math.sqrt((n - 1) ** 2 - m * m);
        const d = Math.sqrt(n * n - m * m);
        P[n][m] = ((2 * n - 1) * c * P[n - 1][m] - a * (P[n - 2]?.[m] ?? 0)) / d;
        dP[n][m] = ((2 * n - 1) * (c * dP[n - 1][m] - s * P[n - 1][m]) - a * (dP[n - 2]?.[m] ?? 0)) / d;
      }
      const [g0, h0, dg, dh] = TERMES[k++];
      const g = g0 + ans * dg;
      const h = h0 + ans * dh;
      const cosM = Math.cos(m * lon * RAD);
      const sinM = Math.sin(m * lon * RAD);
      nord += force * (g * cosM + h * sinM) * dP[n][m];
      est += (force * m * (g * sinM - h * cosM) * P[n][m]) / s;
      bas -= (n + 1) * force * (g * cosM + h * sinM) * P[n][m];
    }
  }
  const ecart = Math.asin(c) - phi;
  return Math.atan2(est, nord * Math.cos(ecart) - bas * Math.sin(ecart)) / RAD;
}
