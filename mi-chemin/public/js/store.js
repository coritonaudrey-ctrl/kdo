/* Données locales (IndexedDB) et synchronisation chiffrée.
 *
 * Tout est « fiche » : { i: id, t: type, by: auteur, at: modifié le, d: données, x: supprimée }.
 * En cas de conflit la modification la plus récente gagne. Les réponses de chacun
 * sont dans des fiches séparées, donc deux personnes ne s'écrasent jamais. */
import { openSpace, randomId, seal, unseal, sealBytes, openBytes } from "./crypto.js";
import { useEffect, useState } from "./vendor/preact-htm.js";

const OVERLAP = 20_000;
const LS = "mi-chemin";

/* ---- Session : code, identité, curseur ---- */
export let session = JSON.parse(localStorage.getItem(LS) || "null");
const saveSession = () => localStorage.setItem(LS, JSON.stringify(session));
export function local(key, value) {
  if (value === undefined) return session?.prefs?.[key];
  session.prefs = { ...session.prefs, [key]: value };
  saveSession(); bump();
}

/* ---- IndexedDB ---- */
let idb;
const openDb = () => idb ??= new Promise((ok, ko) => {
  const r = indexedDB.open("mi-chemin", 1);
  r.onupgradeneeded = () => {
    for (const name of ["fiches", "attente", "medias"]) r.result.createObjectStore(name);
  };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => ko(r.error);
});
async function tx(stores, mode, fn) {
  const db = await openDb();
  return new Promise((ok, ko) => {
    const t = db.transaction(stores, mode);
    const out = fn(...stores.map((s) => t.objectStore(s)));
    t.oncomplete = () => ok(out?.result);
    t.onerror = t.onabort = () => ko(t.error);
  });
}

/* ---- État en mémoire ---- */
const db = new Map();
const outbox = new Map();   // id → fiche à envoyer
const mediaOut = new Set(); // ids de fichiers à envoyer
const listeners = new Set();
const arrivals = new Set();
let space, version = 0, cache = new Map(), offset = 0;
export const status = { online: false, tried: false, partnerSeen: 0, bad: 0, full: false };

function bump() { version++; cache.clear(); listeners.forEach((f) => f(version)); }
export function useStore() {
  const [, set] = useState(0);
  useEffect(() => { listeners.add(set); set(version); return () => listeners.delete(set); }, []);
}
/* Appelé avec chaque fiche venue de l'autre pendant que l'appli est ouverte. */
export const onArrival = (f) => { arrivals.add(f); return () => arrivals.delete(f); };

/* Heure corrigée par celle du serveur : indispensable pour lancer un film ensemble. */
export const now = () => Date.now() + offset;

const wins = (a, b) => !b || a.at > b.at || (a.at === b.at && JSON.stringify(a) > JSON.stringify(b));

/* ---- Lecture ---- */
export const rec = (id) => { const r = db.get(id); return r && !r.x ? r : null; };
export const get = (id) => rec(id)?.d ?? null;
export function all(type) {
  if (!cache.has(type)) {
    const out = [];
    for (const r of db.values()) if (r.t === type && !r.x) out.push({ ...r.d, id: r.i, by: r.by, at: r.at });
    cache.set(type, out.sort((a, b) => (a.c ?? a.at) - (b.c ?? b.at)));
  }
  return cache.get(type);
}

/* ---- Écriture ---- */
let flushTimer;
function write(r, ring) {
  /* L'horloge peut reculer : une modification doit toujours suivre la précédente. */
  r.at = Math.max(now(), (db.get(r.i)?.at ?? 0) + 1);
  db.set(r.i, r);
  outbox.set(r.i, r);
  if (ring) ringNext = true;
  tx(["fiches", "attente"], "readwrite", (f, a) => { f.put(r, r.i); a.put(r, r.i); }).catch(storageError);
  bump();
  clearTimeout(flushTimer);
  flushTimer = setTimeout(sync, 120);
  return r.i;
}
/* c = date de création ; ring = réveiller le téléphone de l'autre */
export const add = (t, d, { id = randomId(), ring = false } = {}) =>
  write({ i: id, t, by: session.me, d: { ...d, c: now() } }, ring);
export function patch(id, part, { ring = false } = {}) {
  const r = db.get(id);
  if (r && !r.x) write({ ...r, d: { ...r.d, ...part } }, ring);
}
export function put(t, id, d, opts = {}) {
  const old = rec(id);
  return write({ i: id, t, by: old?.by ?? session.me, d: { c: old?.d.c ?? now(), ...d } }, opts.ring);
}
export function del(id) {
  const r = db.get(id);
  if (!r) return;
  for (const m of [r.d?.media, r.d?.photo]) if (m) dropMedia(m);
  write({ i: id, t: r.t, by: r.by, d: {}, x: 1 });
}
function storageError(e) { console.error(e); status.full = true; bump(); }

/* ---- Réseau ---- */
async function api(route, body) {
  const res = await fetch(`/api/${route}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ s: space.id, me: session.me, ...body }),
  });
  if (!res.ok) throw Object.assign(new Error(`${route} : ${res.status}`), { status: res.status });
  return res.json();
}

let running = null, again = false, ringNext = false, lastBeat = 0;
export function sync() {
  if (!space) return Promise.resolve();
  if (running) { again = true; return running; }
  running = (async () => {
    try {
      do { again = false; await round(); } while (again);
      status.online = true;
    } catch (e) {
      status.online = false;
      if (e.status) console.warn(e);
    }
    status.tried = true;
    running = null;
    bump();
  })();
  return running;
}

async function round() {
  /* Les fichiers partent avant les fiches qui les citent. */
  for (const id of [...mediaOut]) {
    const blob = await tx(["medias"], "readonly", (m) => m.get(id));
    if (blob) await api("media/put", { id, c: await packBlob(blob) });
    mediaOut.delete(id);
    await tx(["attente"], "readwrite", (a) => a.delete(`media:${id}`));
  }
  let more = true;
  while (more) {
    const sending = [...outbox.values()].slice(0, 200);
    const beat = Date.now() - lastBeat > 25_000 && document.visibilityState === "visible";
    const ring = sending.length > 0 && ringNext;
    const since = session.cursor || 0;
    const sent = Date.now();
    const out = await api("sync", {
      since, have: (session.have || []).filter((k) => +k.slice(11, 24) >= since - OVERLAP),
      push: await Promise.all(sending.map((r) => seal(space.key, r))), beat, ring,
    });
    offset = Math.round(out.now - (sent + Date.now()) / 2);
    if (ring) ringNext = false;
    if (beat) {
      lastBeat = Date.now();
      status.partnerSeen = Math.max(0, ...Object.values(out.presence || {}));
    }
    for (const r of sending) if (outbox.get(r.i) === r) outbox.delete(r.i);

    const fresh = [];
    for (const [, items] of out.batches) {
      for (const c of items) {
        let r;
        try { r = await unseal(space.key, c); } catch { status.bad++; continue; }
        if (r?.i && r.t && wins(r, db.get(r.i))) { db.set(r.i, r); fresh.push(r); }
      }
    }
    await tx(["fiches", "attente"], "readwrite", (f, a) => {
      for (const r of fresh) f.put(r, r.i);
      for (const r of sending) if (!outbox.has(r.i)) a.delete(r.i);
    }).catch(storageError);

    const first = !session.cursor;
    const seen = new Set([...(session.have || []), ...out.batches.map((b) => b[0]), ...(out.mine ? [out.mine] : [])]);
    session.cursor = out.cursor;
    session.have = [...seen].filter((k) => +k.slice(11, 24) >= out.cursor - OVERLAP);
    if (!wiped) saveSession();
    more = out.more || outbox.size > 0;
    if (fresh.length) {
      bump();
      if (!first) for (const r of fresh) if (r.by !== session.me) arrivals.forEach((f) => f(r));
    }
  }
}

/* Rythme : vif quand on se parle, calme sinon, presque à l'arrêt en arrière-plan. */
let hotUntil = 0, loopTimer;
export function hot(ms = 60_000) {
  hotUntil = Math.max(hotUntil, Date.now() + ms);
  schedule();
}
function schedule() {
  clearTimeout(loopTimer);
  const wait = document.visibilityState !== "visible" ? 60_000 : Date.now() < hotUntil ? 1500 : status.online || !status.tried ? 6000 : 10_000;
  loopTimer = setTimeout(async () => { await sync(); schedule(); }, wait);
}

/* ---- Fichiers (photos, voix) ---- */
const urls = new Map();
async function packBlob(blob) {
  const type = new TextEncoder().encode(blob.type.slice(0, 200));
  const data = new Uint8Array(await blob.arrayBuffer());
  const all = new Uint8Array(1 + type.length + data.length);
  all[0] = type.length; all.set(type, 1); all.set(data, 1 + type.length);
  return sealBytes(space.key, all);
}
async function unpackBlob(text) {
  const all = await openBytes(space.key, text);
  return new Blob([all.subarray(1 + all[0])], { type: new TextDecoder().decode(all.subarray(1, 1 + all[0])) });
}
export async function addMedia(blob, id = randomId(20)) {
  await tx(["medias", "attente"], "readwrite", (m, a) => { m.put(blob, id); a.put(1, `media:${id}`); });
  mediaOut.add(id);
  return id;
}
export function mediaUrl(id) {
  if (!urls.has(id)) {
    const p = (async () => {
      let blob = await tx(["medias"], "readonly", (m) => m.get(id));
      if (!blob) {
        blob = await unpackBlob((await api("media/get", { id })).c);
        tx(["medias"], "readwrite", (m) => m.put(blob, id)).catch(storageError);
      }
      return URL.createObjectURL(blob);
    })();
    p.catch(() => urls.delete(id));
    urls.set(id, p);
  }
  return urls.get(id);
}
function dropMedia(id) {
  mediaOut.delete(id);
  tx(["medias", "attente"], "readwrite", (m, a) => { m.delete(id); a.delete(`media:${id}`); });
  api("media/del", { id }).catch(() => {});
}

/* ---- Vie de l'espace ---- */
let wiped = false;
async function load() {
  space = await openSpace(session.code);
  await tx(["fiches", "attente"], "readonly", (f, a) => {
    f.getAll().onsuccess = (e) => { for (const r of e.target.result) if (wins(r, db.get(r.i))) db.set(r.i, r); };
    a.openCursor().onsuccess = (e) => {
      const c = e.target.result;
      if (!c) return;
      if (String(c.key).startsWith("media:")) mediaOut.add(c.key.slice(6)); else outbox.set(c.key, c.value);
      c.continue();
    };
  });
}
export async function start() {
  if (session) {
    await load();
    sync();
    navigator.storage?.persist?.();
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sync(); schedule(); });
  addEventListener("online", sync);
  schedule();
}
export async function connect(code) {
  session = { code, me: randomId(), cursor: 0, have: [], prefs: {} };
  await load();
  await sync();
}
export function keepSession(me) {
  hot(300_000); // l'autre arrive souvent dans les minutes qui suivent
  if (me) session.me = me;
  session.ready = true;
  lastBeat = 0;
  saveSession(); bump(); sync();
}
/* Oublie l'espace sur cet appareil ; les données du serveur restent. */
export async function forget() {
  wiped = true; space = null;
  clearTimeout(loopTimer); clearTimeout(flushTimer);
  localStorage.removeItem(LS);
  await tx(["fiches", "attente", "medias"], "readwrite", (...s) => { s.forEach((x) => x.clear()); });
  for (const k of await caches.keys()) if (k.startsWith("mi-chemin-")) await caches.delete(k);
}
export async function abandon() { localStorage.removeItem(LS); space = null; session = null; db.clear(); outbox.clear(); await tx(["fiches", "attente", "medias"], "readwrite", (...s) => { s.forEach((x) => x.clear()); }); bump(); }
export const wipe = () => api("wipe", {});
export const pending = () => outbox.size + mediaOut.size;

export async function exportAll() {
  const medias = {};
  for (const r of db.values()) for (const id of [r.d?.media, r.d?.photo]) {
    if (!id || r.x) continue;
    try {
      const blob = await (await fetch(await mediaUrl(id))).blob();
      medias[id] = await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(blob); });
    } catch { medias[id] = null; }
  }
  return { app: "mi-chemin", version: 1, date: new Date().toISOString(), fiches: [...db.values()].filter((r) => !r.x), medias };
}

/* Champs indispensables par type : une fiche incomplète est ignorée plutôt que de casser un écran.
 * Profils, appels et accusés de lecture ne s'importent pas. */
const IMPORTABLE = {
  msg: [], re: ["m", "e"], pensee: ["e"], hum: ["jour", "e"], qj: ["jour", "r", "q"], rb: ["jour", "e"], df: ["jour"],
  ev: ["titre", "jour"], trip: ["titre", "arrivee", "depart"], val: ["trip", "texte"], dep: ["trip", "montant"], epg: ["trip", "montant"],
  souvenir: ["titre", "date"], lettre: ["quand", "texte"], item: ["liste", "texte"], page: ["titre", "url"], bon: ["titre", "pour"],
  tp: ["i", "v"], qn: ["i", "v"], p4: ["coups", "premier"], trait: ["p", "k", "w"], cfg: [],
};
/* Ajoute ce qui manque, sans jamais remplacer ni ressusciter une fiche existante. */
export async function importAll(file) {
  if (file?.app !== "mi-chemin" || !Array.isArray(file.fiches)) throw new Error("format");
  const people = new Set(all("moi").map((p) => p.id.slice(4)));
  let added = 0, known = 0;
  for (const r of file.fiches) {
    const need = Object.hasOwn(IMPORTABLE, r?.t) && IMPORTABLE[r.t];
    if (!need || typeof r.i !== "string" || r.i.length > 120 || !r.d || need.some((k) => r.d[k] == null)) continue;
    if (db.has(r.i)) { known++; continue; }
    for (const id of [r.d.media, r.d.photo]) {
      const data = file.medias?.[id];
      if (typeof id === "string" && /^[a-z0-9]{8,40}$/.test(id) && typeof data === "string" && data.startsWith("data:")) await addMedia(await (await fetch(data)).blob(), id);
    }
    write({ i: r.i, t: r.t, by: people.has(r.by) ? r.by : session.me, d: { ...r.d, c: r.d.c ?? now() } }, true);
    added++;
  }
  return { added, known };
}

/* ---- Notifications ---- */
export async function pushState() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return "absent";
  if (Notification.permission === "denied") return "refuse";
  const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
  return sub ? "actif" : "inactif";
}
export async function pushOn() {
  if (await Notification.requestPermission() !== "granted") return;
  const { key } = await api("push/key", {});
  const raw = Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
  await api("push/sub", { endpoint: sub.endpoint });
}
export async function pushOff() {
  const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
  if (!sub) return;
  await api("push/sub", { endpoint: sub.endpoint, off: true }).catch(() => {});
  await sub.unsubscribe();
}
