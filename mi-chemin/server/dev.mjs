/* Serveur autonome, sans dépendance : node server/dev.mjs
 * Sert l'application et l'API ; les données chiffrées vont dans .donnees/ */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createApi } from "./api.mjs";
import { fileStore } from "./file-store.mjs";

const here = fileURLToPath(new URL("..", import.meta.url));
const root = join(here, "public");
const port = Number(process.env.PORT) || 8080;
const api = createApi(fileStore(process.env.DONNEES || join(here, ".donnees")));
/* Mêmes en-têtes de sécurité qu'en ligne, pour repérer un blocage dès le développement. */
const csp = (await readFile(join(here, "netlify.toml"), "utf8")).match(/Content-Security-Policy = "(.+)"/)[1];
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8",
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/")) {
      const chunks = [];
      let size = 0;
      for await (const c of req) {
        if ((size += c.length) > 6e6) { res.writeHead(413).end(); return; }
        chunks.push(c);
      }
      const body = req.method === "POST" ? Buffer.concat(chunks) : undefined;
      const out = await api(new Request(url, { method: req.method, body }));
      res.writeHead(out.status, Object.fromEntries(out.headers)).end(await out.text());
      return;
    }
    const file = normalize(join(root, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname)));
    if (!file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": "no-cache", "Content-Security-Policy": csp }).end(data);
  } catch (e) {
    const missing = e.code === "ENOENT" || e.code === "EISDIR";
    if (!missing) console.error(e);
    res.writeHead(missing ? 404 : 500).end();
  }
}).listen(port, () => console.log(`Mi-chemin : http://localhost:${port}`));
