/* Stockage sur disque, pour le serveur local. Mêmes méthodes que Netlify Blobs. */
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { randomBytes } from "node:crypto";

export function fileStore(root) {
  const path = (key) => join(root, ...key.split("/"));
  const quiet = (p, fallback) => p.catch((e) => { if (e.code === "ENOENT") return fallback; throw e; });
  return {
    async list(prefix) {
      const dir = prefix.replace(/\/$/, "");
      const found = await quiet(readdir(path(dir), { recursive: true, withFileTypes: true }), []);
      return found.filter((f) => f.isFile() && !f.name.endsWith(".tmp"))
        .map((f) => join(f.parentPath ?? f.path, f.name).slice(join(root).length + 1).split(/[\\/]/).join("/"));
    },
    get: (key) => quiet(readFile(path(key), "utf8"), null),
    async set(key, value) {
      await mkdir(dirname(path(key)), { recursive: true });
      const tmp = `${path(key)}.${randomBytes(4).toString("hex")}.tmp`;
      await writeFile(tmp, value);
      await rename(tmp, path(key));
    },
    async setNew(key, value) {
      await mkdir(dirname(path(key)), { recursive: true });
      await writeFile(path(key), value, { flag: "wx" }).catch((e) => { if (e.code !== "EEXIST") throw e; });
    },
    del: (key) => rm(path(key), { force: true }),
  };
}
