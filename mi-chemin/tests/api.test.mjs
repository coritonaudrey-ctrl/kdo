import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { createPublicKey, verify } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createApi } from "../server/api.mjs";
import { fileStore } from "../server/file-store.mjs";
import { newKeys, validEndpoint, vapidHeader } from "../server/push.mjs";

const S = "a".repeat(32), OTHER = "b".repeat(32);
async function setup(t, opts = {}) {
  const dir = await mkdtemp(join(tmpdir(), "mi-chemin-"));
  t.after(() => rm(dir, { recursive: true }));
  const handle = createApi(fileStore(dir), opts);
  return async (route, body, method = "POST") => {
    const res = await handle(new Request(`https://exemple.test/api/${route}`, { method, body: method === "POST" ? JSON.stringify(body) : undefined }));
    return { status: res.status, ...(await res.json()) };
  };
}

test("ce que l'un envoie arrive à l'autre, et seulement dans le même espace", async (t) => {
  const call = await setup(t);
  await call("sync", { s: S, push: ["un", "deux"] });
  const got = await call("sync", { s: S, since: 0 });
  assert.deepEqual(got.batches.map((b) => b[1]), [["un", "deux"]]);
  assert.deepEqual((await call("sync", { s: OTHER, since: 0 })).batches, []);
});

test("un paquet déjà reçu n'est pas renvoyé, un nouveau l'est", async (t) => {
  const call = await setup(t);
  await call("sync", { s: S, push: ["un"] });
  const a = await call("sync", { s: S, since: 0 });
  const have = a.batches.map((b) => b[0]);
  await call("sync", { s: S, push: ["deux"] });
  const b = await call("sync", { s: S, since: a.cursor, have });
  assert.deepEqual(b.batches.map((x) => x[1]), [["deux"]]);
});

test("un long historique arrive en entier, par pages, même à cheval sur plusieurs jours", async (t) => {
  let clock = Date.UTC(2026, 0, 1, 23, 50);
  const call = await setup(t, { now: () => clock });
  for (let i = 0; i < 520; i++) { clock += 7000; await call("sync", { s: S, since: clock, push: [`m${i}`] }); }
  const seen = new Set(), texts = [];
  let since = 0, pages = 0, more = true;
  while (more) {
    const r = await call("sync", { s: S, since, have: [...seen] });
    for (const [k, items] of r.batches) { assert.ok(!seen.has(k)); seen.add(k); texts.push(...items); }
    since = r.cursor; more = r.more; pages++;
    assert.ok(pages < 10);
  }
  assert.equal(texts.length, 520);
  assert.ok(pages > 1);
});

test("les demandes invalides sont refusées", async (t) => {
  const call = await setup(t);
  assert.equal((await call("sync", { s: "../../etc" })).status, 400);
  assert.equal((await call("sync", { s: S, push: [{}] })).status, 400);
  assert.equal((await call("media/get", { s: S, id: "../../x/y" })).status, 400);
  assert.equal((await call("media/get", { s: S, id: "absent22" })).status, 404);
  assert.equal((await call("constructor", { s: S })).status, 404);
  assert.equal((await call("sync", null, "GET")).status, 405);
  assert.equal((await call("media/put", { s: S, id: "abcdefgh", c: "x".repeat(5.6e6) })).status, 413);
});

test("tout effacer vide cet espace et pas l'autre", async (t) => {
  const call = await setup(t);
  for (const s of [S, OTHER]) { await call("sync", { s, push: ["x"] }); await call("media/put", { s, id: "photo234", c: "y" }); }
  await call("wipe", { s: S });
  assert.deepEqual((await call("sync", { s: S, since: 0 })).batches, []);
  assert.equal((await call("media/get", { s: S, id: "photo234" })).status, 404);
  assert.equal((await call("media/get", { s: OTHER, id: "photo234" })).c, "y");
});

test("une notification ne va qu'à l'autre, et un abonnement mort est oublié", async (t) => {
  const woken = [];
  const call = await setup(t, { wakeUp: async (e) => { woken.push(e); return false; } });
  await call("push/sub", { s: S, me: "personnea", endpoint: "https://fcm.googleapis.com/a" });
  await call("push/sub", { s: S, me: "personneb", endpoint: "https://fcm.googleapis.com/b" });
  await call("sync", { s: S, me: "personnea", push: ["x"], ring: true });
  await call("sync", { s: S, me: "personnea", push: ["x"], ring: true });
  assert.deepEqual(woken, ["https://fcm.googleapis.com/b"]);
});

test("le serveur ne peut appeler que de vrais services de notification", () => {
  assert.ok(validEndpoint("https://fcm.googleapis.com/fcm/send/x"));
  assert.ok(validEndpoint("https://web.push.apple.com/x"));
  for (const e of ["http://fcm.googleapis.com/x", "https://localhost/x", "https://evilpush.apple.com.test/x", "https://fcm.googleapis.com.test/", "https://notpush.apple.com/", "https://fcm.googleapis.com:8443/"])
    assert.ok(!validEndpoint(e), e);
});

test("la signature VAPID est valide", async () => {
  const keys = newKeys();
  const [, jwt] = await (await vapidHeader("https://fcm.googleapis.com/x", keys, "https://exemple.test")).match(/t=([^,]+)/);
  const [h, b, sig] = jwt.split(".");
  const { x, y, crv, kty } = keys.jwk;
  assert.ok(verify("sha256", Buffer.from(`${h}.${b}`), { key: createPublicKey({ key: { x, y, crv, kty }, format: "jwk" }), dsaEncoding: "ieee-p1363" }, Buffer.from(sig, "base64url")));
  assert.equal(JSON.parse(Buffer.from(b, "base64url")).aud, "https://fcm.googleapis.com");
});
