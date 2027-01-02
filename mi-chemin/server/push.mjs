/* Notifications Web Push sans contenu : on réveille l'appareil, le texte affiché
 * est générique. Le serveur n'a donc jamais besoin de connaître un message. */
import { generateKeyPairSync, webcrypto } from "node:crypto";

const b64u = (x) => Buffer.from(x).toString("base64url");

/* Seuls les services de notification des navigateurs peuvent être appelés. */
const HOSTS = [
  /^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/,
  /(^|\.)push\.apple\.com$/, /\.notify\.windows\.com$/,
];

export function validEndpoint(endpoint) {
  try {
    const u = new URL(endpoint);
    return u.protocol === "https:" && !u.port && HOSTS.some((h) => h.test(u.hostname));
  } catch { return false; }
}

export function newKeys() {
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = privateKey.export({ format: "jwk" });
  const pub = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, "base64url"), Buffer.from(jwk.y, "base64url")]);
  return { jwk, pub: b64u(pub) };
}

export async function vapidHeader(endpoint, keys, subject, now = Date.now()) {
  const head = b64u(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const body = b64u(JSON.stringify({
    aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject,
  }));
  /* WebCrypto : la seule signature qui marche à la fois sous Node et chez Cloudflare. */
  const { kty, crv, x, y, d } = keys.jwk;
  const key = await webcrypto.subtle.importKey("jwk", { kty, crv, x, y, d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await webcrypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, Buffer.from(`${head}.${body}`));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${keys.pub}`;
}

/* Renvoie false si l'abonnement n'existe plus et doit être oublié. */
export async function wake(endpoint, keys, subject) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: await vapidHeader(endpoint, keys, subject), TTL: "86400", Urgency: "high", "Content-Length": "0" },
    signal: AbortSignal.timeout(5000),
  });
  return res.status !== 404 && res.status !== 410;
}
