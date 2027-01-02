/* Entrée Cloudflare Workers : l'API ici, les fichiers de public/ servis directement. */
import { createApi } from "../server/api.mjs";
import { d1Store } from "./d1-store.mjs";

let api;
export default {
  async fetch(req, env) {
    if (!new URL(req.url).pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    const { success } = await env.LIMITE.limit({ key: req.headers.get("CF-Connecting-IP") ?? "local" });
    if (!success) return Response.json({ error: "trop de demandes" }, { status: 429 });
    api ??= createApi(d1Store(env.DB));
    return api(req);
  },
};
