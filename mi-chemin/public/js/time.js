/* Dates et fuseaux. Les instants sont en millisecondes, les jours en « AAAA-MM-JJ ». */
const fmts = new Map();
const fmt = (opts) => {
  const k = JSON.stringify(opts);
  if (!fmts.has(k)) fmts.set(k, new Intl.DateTimeFormat("fr-FR", opts));
  return fmts.get(k);
};
export const DAY = 86_400_000;
export const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Paris";

export const hm = (t, tz) => fmt({ timeZone: tz, hour: "2-digit", minute: "2-digit" }).format(t);
export const dayLabel = (t, tz) => fmt({ timeZone: tz, weekday: "long", day: "numeric", month: "long" }).format(t);
export const shortDay = (t, tz) => fmt({ timeZone: tz, weekday: "short", day: "numeric", month: "short" }).format(t);

export function parts(t, tz) {
  const p = {};
  const f = fmt({ timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  for (const { type, value } of f.formatToParts(t)) p[type] = value;
  return { date: `${p.year}-${p.month}-${p.day}`, h: +p.hour, m: +p.minute, hours: +p.hour + p.minute / 60 };
}
export const dateIn = (t, tz) => parts(t, tz).date;

/* « 2026-07-14 » + « 20:30 » dans un fuseau → instant. */
export function wallToTime(date, time, tz) {
  const want = Date.parse(`${date}T${time || "00:00"}:00Z`);
  const shown = (t) => { const p = parts(t, tz); return Date.parse(`${p.date}T${String(p.h).padStart(2, "0")}:${String(p.m).padStart(2, "0")}:00Z`); };
  let t = want - (shown(want) - want);
  t += want - shown(t);
  return t;
}
/* Écart en minutes de b par rapport à a. */
export function tzGap(a, b, t) {
  const pa = parts(t, a), pb = parts(t, b);
  return Math.round((Date.parse(pb.date) - Date.parse(pa.date)) / 60000 + (pb.hours - pa.hours) * 60);
}

/* Jours civils, sans fuseau */
export const utc = (date) => Date.parse(`${date}T00:00:00Z`);
export const addDays = (date, n) => new Date(utc(date) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
export const niceDate = (date, opts = { day: "numeric", month: "long", year: "numeric" }) => fmt({ timeZone: "UTC", ...opts }).format(utc(date));
export const niceShort = (date) => niceDate(date, { weekday: "short", day: "numeric", month: "short" });

/* Prochaine date anniversaire (29 février → 1er mars les années courantes). */
export function nextYearly(date, from) {
  const at = (y) => new Date(Date.UTC(y, +date.slice(5, 7) - 1, +date.slice(8, 10))).toISOString().slice(0, 10);
  const y = +from.slice(0, 4);
  return at(y) >= from ? at(y) : at(y + 1);
}

/* Lever et coucher du soleil approchés, en heures locales (équation du temps ignorée). */
export function sunTimes(t, { lat, lon, tz }) {
  const n = Math.floor((t - Date.UTC(new Date(t).getUTCFullYear(), 0, 0)) / DAY);
  const decl = -23.44 * Math.cos((2 * Math.PI * (n + 10)) / 365) * Math.PI / 180;
  const c = (Math.sin(-0.0145) - Math.sin(lat * Math.PI / 180) * Math.sin(decl)) / (Math.cos(lat * Math.PI / 180) * Math.cos(decl));
  const half = Math.acos(Math.max(-1, Math.min(1, c))) * 12 / Math.PI;
  const noon = 12 - lon / 15 + tzGap("UTC", tz, t) / 60;
  return { rise: noon - half, set: noon + half, noon };
}

export function distanceKm(a, b) {
  const r = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(h)));
}

/* Créneaux libres pour les deux, par pas de 30 minutes, sur une journée du fuseau de `a`. */
const inside = (h, from, to) => (from <= to ? h >= from && h < to : h >= from || h < to);
const toH = (x) => +x.slice(0, 2) + x.slice(3, 5) / 60;
export function stateAt(t, p) {
  const { date, hours } = parts(t, p.ville.tz);
  if (inside(hours, toH(p.dodo), toH(p.reveil))) return "dodo";
  const wd = new Date(utc(date)).getUTCDay();
  const free = wd === 0 || wd === 6;
  if (!free && p.debut && p.fin && inside(hours, toH(p.debut), toH(p.fin))) return "pris";
  return "libre";
}
export function dayGrid(date, a, b) {
  const start = wallToTime(date, "00:00", a.ville.tz), end = wallToTime(addDays(date, 1), "00:00", a.ville.tz);
  const out = [];
  for (let t = start; t < end; t += 1_800_000) out.push({ t, a: stateAt(t, a), b: stateAt(t, b) });
  return out;
}
export function commonSlots(grid) {
  const out = [];
  for (const { t, a, b } of grid) {
    if (a !== "libre" || b !== "libre") continue;
    const last = out.at(-1);
    if (last?.end === t) last.end = t + 1_800_000; else out.push({ start: t, end: t + 1_800_000 });
  }
  return out;
}
