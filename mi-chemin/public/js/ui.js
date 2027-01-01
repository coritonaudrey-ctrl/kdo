import { html, render, useEffect, useLayoutEffect, useRef, useState } from "./vendor/preact-htm.js";
import { addMedia, all, get, hot, mediaUrl, now, rec, session } from "./store.js";
import { VILLES } from "./content.js";
import { deviceTz } from "./time.js";
export { html, render, useEffect, useLayoutEffect, useRef, useState };

/* ---- Icônes (traits de 1,75 px sur une grille de 24) ---- */
const P = {
  home: "M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z",
  chat: "M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 4v-4h-1A1.5 1.5 0 0 1 4 14.5z",
  play: "M8 5.5v13l10.5-6.5z", pause: "M8.5 6v12M15.5 6v12",
  cal: "M5 6.5h14V20H5zM5 10.5h14M8.5 4v4M15.5 4v4",
  duo: "M9 17.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM15 17.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z",
  plus: "M12 5v14M5 12h14", x: "M6 6l12 12M18 6 6 18", back: "M14.5 5.5 8 12l6.5 6.5", next: "M9.5 5.5 16 12l-6.5 6.5",
  send: "M4.5 12 20 4.5 15.5 20l-3.5-6.5z", photo: "M4 7h4l1.5-2h5L16 7h4v12H4zM12 16a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4",
  mic: "M12 4a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0v-5A2.5 2.5 0 0 1 12 4zM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3",
  video: "M4 7h11v10H4zM15 11l5-3v8l-5-3", phone: "M6 4.5h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.5 1.5A14 14 0 0 1 4.5 6 1.5 1.5 0 0 1 6 4.5z",
  trash: "M5 7h14M9.5 7V4.5h5V7M7 7l1 13h8l1-13", edit: "M5 19l1-4L16 5l3 3L9 18z", check: "M5 12.5l4.5 4.5L19 7.5",
  lock: "M6.5 11h11v9h-11zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", gear: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  letter: "M4 6.5h16v11H4zM4 7l8 6.5L20 7", list: "M9 7h11M9 12h11M9 17h11M4.5 7h.5M4.5 12h.5M4.5 17h.5",
  bag: "M5 8.5h14V20H5zM9 8.5V5h6v3.5M9 12v5M15 12v5", ticket: "M3.5 7h17v3.5a1.7 1.7 0 0 0 0 3.3V17h-17v-3.2a1.7 1.7 0 0 0 0-3.3zM14 7.5v2M14 11.2v1.8M14 14.7v2", flower: "M12 9.5V4.5a2.7 2.7 0 0 1 2.7 4.3l4.3-1.4a2.7 2.7 0 0 1-2 4.9M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM9.3 8.8A2.7 2.7 0 0 1 12 4.5M7 12.3A2.7 2.7 0 0 1 5 7.4l4.3 1.4M14.4 14.8l2.7 3.7a2.7 2.7 0 0 0 .4-5.2M9.6 14.8l-2.7 3.7a2.7 2.7 0 0 1-.4-5.2M12 15v5", smile: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.5 14a4.2 4.2 0 0 0 7 0M9 9.8v.4M15 9.8v.4",
  pen: "M4 20c4-1 3-5 6-6s4 3 7 1M13 11l5.5-6.5 2 2L14.5 12.5z", dice: "M5 5h14v14H5zM9 9v.1M15 15v.1M12 12v.1M15 9v.1M9 15v.1",
  grid: "M4 5h16v14H4zM8.5 10v.1M12 10v.1M15.5 10v.1M8.5 14.5v.1M12 14.5v.1M15.5 14.5v.1", film: "M4 6h16v12H4zM8 6v12M16 6v12M4 12h16",
  ask: "M9 9.5a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.1", eye: "M3.5 12S7 6.5 12 6.5 20.5 12 20.5 12 17 17.5 12 17.5 3.5 12 3.5 12zM12 14.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4",
  or: "M12 4v16M4 8l4 4-4 4M20 8l-4 4 4 4", share: "M12 14V4M8 7.5 12 4l4 3.5M6 11.5V20h12v-8.5",
};
export const Icon = ({ n, size = 22 }) => html`<svg class="icon" width=${size} height=${size} viewBox="0 0 24 24" aria-hidden="true"><path d=${P[n]} /></svg>`;

/* ---- Le couple ---- */
export function duo() {
  const people = all("moi");
  const slot = (id) => (people.findIndex((p) => p.id === id) === 1 ? "b" : "a");
  const mine = `moi:${session.me}`;
  const me = people.find((p) => p.id === mine) ?? { nom: "Moi" };
  const you = people.find((p) => p.id !== mine);
  return {
    me: { ...me, uid: session.me, slot: slot(mine) },
    you: you ? { ...you, uid: you.id.slice(4), slot: slot(you.id) } : null,
    name: (uid) => (uid === session.me ? "Moi" : people.find((p) => p.id === `moi:${uid}`)?.nom ?? "Ton amour"),
    slotOf: (uid) => slot(`moi:${uid}`),
    tz: me.ville?.tz ?? deviceTz,
    cfg: get("cfg") ?? {},
  };
}
export const isMine = (r) => r.by === session.me;
export const euro = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: get("cfg")?.devise || "EUR" }).format(n);
/* « 12,50 » ou « 12.50 » → 12.5 */
export const amount = (text) => { const n = Math.round(parseFloat(String(text).replace(/\s/g, "").replace(",", ".")) * 100) / 100; return n > 0 ? n : null; };
export const plural = (n, one, many = one + "s") => `${n.toLocaleString("fr-FR")} ${Math.abs(n) < 2 ? one : many}`;
/* « de Léa », « d'Alex » */
export const de = (nom) => (/^[aeiouyhàâéèêëîïôöûü]/i.test(nom) ? `d'${nom}` : `de ${nom}`);

/* ---- Briques ---- */
export const Avatar = ({ p, size = 36 }) => html`<span class="avatar p-${p?.slot ?? "b"}" style=${{ width: size + "px", height: size + "px", fontSize: size * 0.44 + "px" }} aria-hidden="true">${(p?.nom ?? "?").slice(0, 1).toUpperCase()}</span>`;

export const Head = ({ title, back, children }) => html`<header class="head">
  ${back && html`<a class="ibtn" href=${back} aria-label="Retour"><${Icon} n="back" /></a>`}
  <h1>${title}</h1><div class="head-actions">${children}</div></header>`;

export const Empty = ({ children, action }) => html`<div class="empty"><p>${children}</p>${action}</div>`;

export const Field = ({ label, hint, name, as = "input", children, ...rest }) => html`<label class="field"><span>${label}</span>
  ${as === "select" ? html`<select name=${name} ...${rest}>${children}</select>`
    : as === "textarea" ? html`<textarea name=${name} rows="4" ...${rest}></textarea>`
    : html`<input name=${name} autocomplete="off" ...${rest} />`}
  ${hint && html`<small>${hint}</small>`}</label>`;

export function Modal({ title, close, children }) {
  const ref = useRef();
  useLayoutEffect(() => { ref.current.showModal(); }, []);
  return html`<dialog ref=${ref} class="modal" onClose=${close} onMouseDown=${(e) => e.target === ref.current && close()}>
    <div class="modal-in"><header><h2>${title}</h2><button type="button" class="ibtn" onClick=${close} aria-label="Fermer"><${Icon} n="x" /></button></header>${children}</div></dialog>`;
}
/* Formulaire : save reçoit les champs nettoyés, renvoie un message d'erreur ou rien. */
export function Form({ save, submit = "Enregistrer", children, extra }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault();
    if (busy) return;
    const d = {};
    for (const [k, v] of new FormData(e.target)) d[k] = typeof v === "string" ? v.trim() : v;
    setBusy(true);
    try { setErr((await save(d)) || ""); } catch (x) { console.error(x); setErr("Ça n'a pas marché. Réessaie."); }
    setBusy(false);
  };
  return html`<form class="form" onSubmit=${go}>${children}
    ${err && html`<p class="error" role="alert">${err}</p>`}
    <div class="form-end">${extra}<button class="btn" disabled=${busy}>${submit}</button></div></form>`;
}
export const Del = ({ onDel, label = "Supprimer", ask = "Supprimer pour vous deux ?" }) => html`<button type="button" class="btn quiet danger" onClick=${() => confirm(ask) && onDel()}>${label}</button>`;

export const Tabs = ({ items, value, onChange, label }) => html`<div class="tabs" role="group" aria-label=${label}>${items.map(([k, l]) => html`<button type="button" key=${k} aria-pressed=${k === value} onClick=${() => onChange(k)}>${l}</button>`)}</div>`;

/* ---- Messages passagers ---- */
let showToast = () => {};
export const toast = (text, href) => showToast({ text, href, k: Math.random() });
export function Toasts() {
  const [t, set] = useState(null);
  showToast = set;
  useEffect(() => { if (!t) return; const x = setTimeout(() => set(null), 4500); return () => clearTimeout(x); }, [t]);
  return html`<div class="toast-zone" role="status">${t && (t.href ? html`<a class="toast" href=${t.href} onClick=${() => set(null)}>${t.text}</a>` : html`<p class="toast">${t.text}</p>`)}</div>`;
}

/* ---- Photos ---- */
export function Photo({ id, alt = "", zoom, ...rest }) {
  const [src, set] = useState(null);
  const [big, setBig] = useState(false);
  useEffect(() => {
    let on = true; set(null);
    mediaUrl(id).then((u) => on && set(u), () => on && set(false));
    return () => { on = false; };
  }, [id]);
  if (src === false) return html`<div class="photo missing" ...${rest}>Photo indisponible pour l'instant</div>`;
  if (!src) return html`<div class="photo loading" ...${rest}></div>`;
  const img = html`<img class="photo" src=${src} alt=${alt} ...${rest} />`;
  return zoom ? html`<button type="button" class="photo-btn" onClick=${() => setBig(true)} aria-label="Agrandir la photo">${img}</button>
    ${big && html`<${Modal} title=${alt || "Photo"} close=${() => setBig(false)}><img class="photo-big" src=${src} alt=${alt} /><//>`}` : img;
}
export async function shrink(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.82));
}
export const savePhoto = async (file) => (file?.size ? addMedia(await shrink(file)) : null);

/* ---- Choix de la ville ---- */
const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function CityField({ value, onChange }) {
  const [q, setQ] = useState(value?.nom ?? "");
  const [net, setNet] = useState([]);
  const [open, setOpen] = useState(false);
  const found = q.length < 2 ? [] : VILLES.filter((v) => plain(v.nom).startsWith(plain(q))).slice(0, 5);
  useEffect(() => {
    setNet([]);
    if (!open || q.length < 3) return;
    const x = setTimeout(async () => {
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=6&language=fr&name=${encodeURIComponent(q)}`);
        const d = await r.json();
        setNet((d.results ?? []).filter((v) => v.timezone).map((v) => ({ nom: v.name, pays: [v.admin1, v.country].filter(Boolean).join(", "), lat: v.latitude, lon: v.longitude, tz: v.timezone })));
      } catch { /* hors connexion : la liste intégrée suffit */ }
    }, 350);
    return () => clearTimeout(x);
  }, [q, open]);
  const list = [...found, ...net.filter((n) => !found.some((f) => f.nom === n.nom && Math.abs(f.lat - n.lat) < 0.5))].slice(0, 8);
  const pick = (v) => { onChange(v); setQ(v.nom); setOpen(false); };
  return html`<div class="field city"><label><span>Ville</span>
    <input value=${q} autocomplete="off" placeholder="Commence à taper…" onInput=${(e) => { setQ(e.target.value); setOpen(true); if (value) onChange(null); }} /></label>
    ${open && list.length > 0 && html`<ul class="city-list">${list.map((v) => html`<li><button type="button" onClick=${() => pick(v)}><b>${v.nom}</b> <span>${v.pays}</span></button></li>`)}</ul>`}
    ${open && q.length > 2 && !list.length && html`<small>Aucune ville trouvée. Essaie la grande ville la plus proche.</small>`}</div>`;
}

/* ---- Crochets ---- */
/* Fait battre l'affichage toutes les `ms`. */
export function useTick(ms) {
  const [, set] = useState(0);
  useEffect(() => { const x = setInterval(() => set((n) => n + 1), ms); return () => clearInterval(x); }, [ms]);
}
/* Synchronisation rapprochée tant que l'écran est ouvert. */
export function useHot() {
  useEffect(() => { hot(); const x = setInterval(hot, 30_000); return () => clearInterval(x); }, []);
}

/* ---- Prochaines retrouvailles ---- */
export function trips() {
  const t = now();
  const list = all("trip").slice().sort((a, b) => a.arrivee - b.arrivee);
  return { list, current: list.find((x) => x.arrivee <= t && x.depart > t), next: list.find((x) => x.arrivee > t) };
}
export { rec };
