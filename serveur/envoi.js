// Envoi d'une notification à un téléphone, avec les standards du Web.
// Le message est chiffré pour ce téléphone seul (RFC 8291) : Apple, Google ou Mozilla le transportent sans pouvoir le lire.
// Le service signe chaque envoi avec sa propre clé (VAPID, RFC 8292) : personne d'autre ne peut écrire aux abonnés.

const octets = (texte) => new TextEncoder().encode(texte);

export const enBase64 = (o) => btoa(String.fromCharCode(...new Uint8Array(o))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const deBase64 = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

function coller(...morceaux) {
  const tout = new Uint8Array(morceaux.reduce((t, m) => t + m.length, 0));
  let i = 0;
  for (const m of morceaux) { tout.set(m, i); i += m.length; }
  return tout;
}

/** Fabrique une clé à partir d'un secret (HKDF, SHA-256) */
async function deriver(secret, sel, info, longueur) {
  const cle = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sel, info }, cle, longueur * 8));
}

/** Chiffre un texte pour un téléphone. keys : les deux clés données par son navigateur. */
export async function chiffrer(texte, { p256dh, auth }) {
  const courbe = { name: 'ECDH', namedCurve: 'P-256' };
  const sienne = deBase64(p256dh);
  const paire = await crypto.subtle.generateKey(courbe, true, ['deriveBits']);
  const notre = new Uint8Array(await crypto.subtle.exportKey('raw', paire.publicKey));
  const commun = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', sienne, courbe, false, []) }, paire.privateKey, 256);
  const secret = await deriver(commun, deBase64(auth), coller(octets('WebPush: info\0'), sienne, notre), 32);
  const sel = crypto.getRandomValues(new Uint8Array(16));
  const cle = await crypto.subtle.importKey('raw', await deriver(secret, sel, octets('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const iv = await deriver(secret, sel, octets('Content-Encoding: nonce\0'), 12);
  const contenu = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, coller(octets(texte), [2])); // 2 : dernier morceau
  return coller(sel, [0, 0, 16, 0], [notre.length], notre, new Uint8Array(contenu));
}

const SIGNATURE = { name: 'ECDSA', namedCurve: 'P-256' };

/** Une nouvelle paire de clés pour signer : { publique, privee } */
export async function nouvellesCles() {
  const paire = await crypto.subtle.generateKey(SIGNATURE, true, ['sign', 'verify']);
  return { publique: enBase64(await crypto.subtle.exportKey('raw', paire.publicKey)), privee: await crypto.subtle.exportKey('jwk', paire.privateKey) };
}

/** Le laissez-passer présenté à Apple, Google ou Mozilla, valable douze heures */
export async function signer({ privee }, destinataire, contact, maintenant) {
  const partie = (o) => enBase64(octets(JSON.stringify(o)));
  const corps = `${partie({ typ: 'JWT', alg: 'ES256' })}.${partie({ aud: destinataire, exp: Math.floor(maintenant / 1000) + 12 * 3600, sub: contact })}`;
  const cle = await crypto.subtle.importKey('jwk', privee, SIGNATURE, false, ['sign']);
  return `${corps}.${enBase64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, cle, octets(corps)))}`;
}
