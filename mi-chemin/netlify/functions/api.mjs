import { getStore } from "@netlify/blobs";
import { createApi } from "../../server/api.mjs";

const blobs = () => getStore({ name: "mi-chemin", consistency: "strong" });

const store = {
  async list(prefix) {
    const { blobs: found } = await blobs().list({ prefix });
    return found.map((b) => b.key);
  },
  get: (key) => blobs().get(key, { type: "text" }),
  set: (key, value) => blobs().set(key, value),
  setNew: (key, value) => blobs().set(key, value, { onlyIfNew: true }),
  del: (key) => blobs().delete(key),
};

export default createApi(store);

export const config = {
  path: "/api/*",
  rateLimit: { windowLimit: 400, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
