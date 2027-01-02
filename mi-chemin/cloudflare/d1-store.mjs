/* Stockage Cloudflare D1 (SQLite). Mêmes méthodes que les autres, plus des lectures et
 * effacements groupés : l'offre gratuite permet 50 requêtes par appel, un lot compte pour une. */
const CHUNK = 1_500_000; // une ligne D1 ne dépasse pas 2 Mo
const TABLE = "CREATE TABLE IF NOT EXISTS kv (k TEXT NOT NULL, n INTEGER NOT NULL, v TEXT NOT NULL, PRIMARY KEY (k, n)) WITHOUT ROWID";

export function d1Store(db) {
  /* La table se crée au premier usage : rien à préparer à la main. */
  const safe = async (run) => {
    try { return await run(); } catch (e) {
      if (!/no such table/i.test(String(e?.message) + String(e?.cause?.message))) throw e;
      await db.prepare(TABLE).run();
      return run();
    }
  };
  const getMany = async (keys) => {
    if (!keys.length) return [];
    const { results } = await safe(() => db.prepare(`SELECT k, v FROM kv WHERE k IN (${keys.map(() => "?").join(",")}) ORDER BY k, n`).bind(...keys).all());
    const found = new Map();
    for (const { k, v } of results) found.set(k, (found.get(k) ?? "") + v);
    return keys.map((k) => found.get(k) ?? null);
  };
  return {
    getMany,
    get: async (key) => (await getMany([key]))[0],
    async list(prefix, after = prefix) {
      const { results } = await safe(() => db.prepare("SELECT k FROM kv WHERE k >= ? AND k < ? AND n = 0 ORDER BY k").bind(after, `${prefix}\u{10ffff}`).all());
      return results.map((r) => r.k);
    },
    set(key, value) {
      const parts = [];
      for (let i = 0; i === 0 || i < value.length; i += CHUNK) parts.push(value.slice(i, i + CHUNK));
      return safe(() => db.batch([
        ...parts.map((v, n) => db.prepare("INSERT OR REPLACE INTO kv (k, n, v) VALUES (?, ?, ?)").bind(key, n, v)),
        db.prepare("DELETE FROM kv WHERE k = ? AND n >= ?").bind(key, parts.length),
      ]));
    },
    setNew: (key, value) => safe(() => db.prepare("INSERT OR IGNORE INTO kv (k, n, v) VALUES (?, 0, ?)").bind(key, value).run()),
    del: (key) => safe(() => db.prepare("DELETE FROM kv WHERE k = ?").bind(key).run()),
    delAll: (prefix) => safe(() => db.prepare("DELETE FROM kv WHERE k >= ? AND k < ?").bind(prefix, `${prefix}\u{10ffff}`).run()),
  };
}
