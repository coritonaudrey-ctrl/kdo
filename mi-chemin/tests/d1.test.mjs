import assert from "node:assert/strict";
import { test } from "node:test";
import { createApi } from "../server/api.mjs";
import { d1Store } from "../cloudflare/d1-store.mjs";

const sqlite = await import("node:sqlite").catch(() => null);
/* Un D1 miniature, qui compte les requêtes et refuse ce que l'offre gratuite refuse. */
function fakeD1() {
  const db = new sqlite.DatabaseSync(":memory:"), stats = { calls: 0 };
  const prepare = (sql, args = []) => {
    const exec = () => {
      assert.ok(args.length <= 100 && args.every((a) => String(a).length <= 2e6), "limite D1 dépassée");
      return { results: db.prepare(sql).all(...args) };
    };
    const run = async () => { stats.calls++; return exec(); };
    return { bind: (...a) => prepare(sql, a), run, all: run, exec };
  };
  return { prepare, stats, batch: async (list) => { stats.calls++; return list.map((x) => x.exec()); } };
}

test("D1 : synchronisation, gros fichiers et effacement dans les limites gratuites", { skip: !sqlite }, async () => {
  const d1 = fakeD1(), handle = createApi(d1Store(d1));
  const s = "a".repeat(32), other = "b".repeat(32);
  const call = async (route, body) => {
    d1.stats.calls = 0;
    const res = await handle(new Request(`https://exemple.test/api/${route}`, { method: "POST", body: JSON.stringify(body) }));
    assert.ok(d1.stats.calls <= 50, `${route} : ${d1.stats.calls} requêtes`);
    return { status: res.status, ...(await res.json()) };
  };
  for (let i = 0; i < 230; i++) await call("sync", { s, push: [`n${i}`] });
  await call("sync", { s: other, push: ["ailleurs"] });
  const got = [], have = [];
  for (let since = 0, more = true; more;) {
    const r = await call("sync", { s, since, have, me: "personne1", beat: true });
    for (const [k, list] of r.batches) { have.push(k); got.push(...list); }
    ({ more, cursor: since } = r);
  }
  assert.deepEqual(got.toSorted(), Array.from({ length: 230 }, (_, i) => `n${i}`).toSorted());

  const big = "x".repeat(1_499_999) + "y".repeat(3_200_000);
  assert.equal((await call("media/put", { s, id: "fichier01", c: big })).status, 200);
  assert.equal((await call("media/get", { s, id: "fichier01" })).c, big);
  await call("media/put", { s, id: "fichier01", c: "petit" });
  assert.equal((await call("media/get", { s, id: "fichier01" })).c, "petit");

  await call("wipe", { s });
  assert.deepEqual((await call("sync", { s })).batches, []);
  assert.equal((await call("media/get", { s, id: "fichier01" })).status, 404);
  assert.equal((await call("sync", { s: other })).batches.length, 1);
});
