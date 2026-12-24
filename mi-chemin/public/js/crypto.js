/* Chiffrement de bout en bout : tout dérive du code du couple. */
const ALPHA = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // base32 de Crockford : ni I, L, O, U
const te = new TextEncoder(), td = new TextDecoder();

export const randomId = (n = 16) => {
  const abc = "abcdefghijklmnopqrstuvwxyz234567";
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => abc[b & 31]).join("");
};

export function newCode() {
  const raw = Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => ALPHA[b & 31]).join("");
  return formatCode(raw);
}
export const formatCode = (raw) => raw.match(/.{1,4}/g)?.join("-") ?? "";
export function cleanCode(text) {
  const raw = text.toUpperCase().replace(/[OI L\s-]/g, (c) => ({ O: "0", I: "1", L: "1" })[c] ?? "");
  return raw.length === 20 && [...raw].every((c) => ALPHA.includes(c)) ? formatCode(raw) : null;
}

export async function openSpace(code) {
  const base = await crypto.subtle.importKey("raw", te.encode(code.replaceAll("-", "")), "HKDF", false, ["deriveBits", "deriveKey"]);
  const hkdf = (info) => ({ name: "HKDF", hash: "SHA-256", salt: te.encode("mi-chemin/v1"), info: te.encode(info) });
  const id = new Uint8Array(await crypto.subtle.deriveBits(hkdf("espace"), base, 128));
  const key = await crypto.subtle.deriveKey(hkdf("cle"), base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  return { id: Array.from(id, (b) => b.toString(16).padStart(2, "0")).join(""), key };
}

export function toB64(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(out);
}
export const fromB64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

export async function sealBytes(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes));
  const all = new Uint8Array(12 + ct.length);
  all.set(iv); all.set(ct, 12);
  return toB64(all);
}
export async function openBytes(key, text) {
  const all = fromB64(text);
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12) }, key, all.subarray(12)));
}
export const seal = (key, value) => sealBytes(key, te.encode(JSON.stringify(value)));
export const unseal = async (key, text) => JSON.parse(td.decode(await openBytes(key, text)));
