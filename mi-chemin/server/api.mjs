/* API de synchronisation de Mi-chemin.
 *
 * Le serveur est volontairement ignorant : il range des paquets chiffrés dans un
 * journal en ajout seul, par espace, et les redonne. L'identifiant d'espace
 * (128 bits, dérivé du code du couple) sert de droit d'accès. La clé de
 * déchiffrement ne quitte jamais les téléphones.
 *
 * `store` : { list(prefix), get(key), set(key, texte), setNew(key, texte), del(key) }
 * et, si le stockage sait grouper : getMany(clés), delAll(prefix), list(prefix, àPartirDe).
 */
import { createHash, randomBytes } from "node:crypto";
import { newKeys, validEndpoint, wake } from "./push.mjs";

const SPACE = /^[a-f0-9]{32}$/;
const ID = /^[a-z0-9]{8,40}$/;
const MAX_BODY = 5.5e6;
const PAGE_BYTES = 3e6;
const PAGE_KEYS = 200;
/* Une écriture commencée avant une lecture peut apparaître juste après elle :
 * on relit donc toujours une petite fenêtre, le client annonce ce qu'il a déjà. */
const OVERLAP = 20_000;
const DAY = 86_400_000;

const day = (t) => new Date(t).toISOString().slice(0, 10);
const stamp = (key) => Number(key.split("/")[3].slice(0, 13));
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

class Bad extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

export function createApi(store, { now = Date.now, wakeUp = wake } = {}) {
  let keys;
  const getMany = store.getMany ?? ((list) => Promise.all(list.map((k) => store.get(k))));
  async function pushKeys() {
    if (keys) return keys;
    let raw = await store.get("config/vapid");
    if (!raw) {
      await store.setNew("config/vapid", JSON.stringify(newKeys()));
      raw = await store.get("config/vapid");
    }
    return (keys = JSON.parse(raw));
  }

  async function keysSince(s, since) {
    const t = now();
    const from = since - OVERLAP;
    let found;
    if (t - from > 3 * DAY) found = await store.list(`r/${s}/`);
    else {
      const days = [];
      for (let d = from; d <= t; d += DAY) days.push(day(d));
      if (!days.includes(day(t))) days.push(day(t));
      found = (await Promise.all(days.map((d) => store.list(`r/${s}/${d}/`, `r/${s}/${d}/${d === day(from) ? Math.max(0, from) : ""}`)))).flat();
    }
    return found.filter((k) => stamp(k) >= from).sort((a, b) => stamp(a) - stamp(b) || (a < b ? -1 : 1));
  }

  async function notify(s, from, origin) {
    const subs = (await store.list(`n/${s}/`)).filter((k) => k.split("/")[2] !== from);
    if (!subs.length) return;
    const k = await pushKeys();
    await Promise.all(subs.map(async (key) => {
      try {
        const endpoint = await store.get(key);
        if (endpoint && !(await wakeUp(endpoint, k, origin))) await store.del(key);
      } catch { /* une notification manquée ne doit pas faire échouer l'envoi */ }
    }));
  }

  const routes = {
    async sync({ s, me, since = 0, have = [], push = [], beat, ring }, origin) {
      if (!Number.isFinite(since) || !Array.isArray(have) || have.length > 2000) throw new Bad("curseur invalide");
      if (!Array.isArray(push) || push.length > 300 || push.some((c) => typeof c !== "string")) throw new Bad("envoi invalide");
      let mine = null;
      if (push.length) {
        const t = now();
        mine = `r/${s}/${day(t)}/${t}-${randomBytes(6).toString("hex")}`;
        await store.set(mine, JSON.stringify(push));
        if (ring && ID.test(me || "")) await notify(s, me, origin);
      }

      let presence;
      if (beat && ID.test(me || "")) {
        await store.set(`p/${s}/${me}`, String(now()));
        presence = {};
        const others = (await store.list(`p/${s}/`)).filter((k) => k.split("/")[2] !== me).slice(0, 20);
        (await getMany(others)).forEach((v, i) => { presence[others[i].split("/")[2]] = Number(v) || 0; });
      }

      const known = new Set(have);
      if (mine) known.add(mine.slice(35));
      /* On note l'heure avant de lister : rien ne peut tomber entre les deux. */
      const asked = now();
      const todo = (await keysSince(s, since)).filter((k) => !known.has(k.slice(35)));
      const batches = [];
      let size = 0, more = false, cursor = asked;
      for (let i = 0; i < todo.length; i += 25) {
        if (size > PAGE_BYTES || i >= PAGE_KEYS) { more = true; cursor = stamp(todo[i - 1]); break; }
        const part = todo.slice(i, i + 25);
        const texts = await getMany(part);
        texts.forEach((x, j) => {
          if (x == null) return;
          size += x.length;
          batches.push([part[j].slice(35), JSON.parse(x)]);
        });
      }
      return { now: now(), cursor, more, batches, mine: mine && mine.slice(35), presence };
    },

    async "media/put"({ s, id, c }) {
      if (!ID.test(id || "") || typeof c !== "string") throw new Bad("fichier invalide");
      await store.set(`m/${s}/${id}`, c);
      return { ok: true };
    },
    async "media/get"({ s, id }) {
      if (!ID.test(id || "")) throw new Bad("fichier invalide");
      const c = await store.get(`m/${s}/${id}`);
      if (c == null) throw new Bad("fichier introuvable", 404);
      return { c };
    },
    async "media/del"({ s, id }) {
      if (!ID.test(id || "")) throw new Bad("fichier invalide");
      await store.del(`m/${s}/${id}`);
      return { ok: true };
    },

    async "push/key"() { return { key: (await pushKeys()).pub }; },
    async "push/sub"({ s, me, endpoint, off }) {
      if (!ID.test(me || "") || !validEndpoint(endpoint)) throw new Bad("abonnement invalide");
      const key = `n/${s}/${me}/${createHash("sha256").update(endpoint).digest("hex").slice(0, 24)}`;
      await (off ? store.del(key) : store.set(key, endpoint));
      return { ok: true };
    },

    async wipe({ s }) {
      for (const kind of ["r", "m", "p", "n"]) {
        if (store.delAll) { await store.delAll(`${kind}/${s}/`); continue; }
        const all = await store.list(`${kind}/${s}/`);
        for (let i = 0; i < all.length; i += 50) await Promise.all(all.slice(i, i + 50).map((k) => store.del(k)));
      }
      return { ok: true };
    },
  };

  return async function handle(req) {
    try {
      const url = new URL(req.url);
      const route = url.pathname.replace(/^\/api\//, "");
      if (!Object.hasOwn(routes, route)) throw new Bad("adresse inconnue", 404);
      if (req.method !== "POST") throw new Bad("méthode refusée", 405);
      const text = await req.text();
      if (text.length > MAX_BODY) throw new Bad("envoi trop volumineux", 413);
      let body;
      try { body = JSON.parse(text); } catch { throw new Bad("JSON invalide"); }
      if (!body || !SPACE.test(body.s || "")) throw new Bad("espace invalide");
      return json(await routes[route](body, url.origin));
    } catch (e) {
      if (e instanceof Bad) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: "erreur du serveur" }, 500);
    }
  };
}
