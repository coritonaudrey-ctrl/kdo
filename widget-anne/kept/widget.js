const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const K = { ground: P("#B8321F", "#4E1410"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#FBE3DE", "#E8CBC6"), box: P("#952515", "#6A2019"), accent: P("#FFD166", "#FFD166"), onAccent: P("#3A0D12", "#3A0D12"), lit: P("#FFF1C9", "#FFF1C9") };
const LOC = "fr-FR";
// Le programme : [titre, détail]. Du samedi 19 décembre 2026 au dimanche 3 janvier 2027.
const PLAN = [
  ["Ton arrivée !", "Dîner chez Amel"], ["Balade et raclette", "Fromage fondu le soir"], ["Repos pour toi", "Je travaille"], ["Direction Évreux", "En route"],
  ["Marché de Noël", "Et visite de Rouen"], ["Château-Gaillard", "Et le réveillon"], ["Joyeux Noël !", "Balade au bord de l'Iton"], ["Randonnée", "Et soirée"],
  ["Cocooning", "Plaids et films"], ["Lyons-la-Forêt", "Ou grasse mat' et ciné"], ["Étretat", "Ou l'abbaye de Jumièges"], ["Musées de Rouen", "Ou cuisine à deux"],
  ["Réveillon", "À deux ou entre amis"], ["Brunch en pyjama", "Ou balade du Nouvel An"], ["Sainte-Catherine", "Ou jeux et pizza"], ["Dernier jour doux", "Ou dernière balade"],
];

// DATES, from start.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));

// SYSTEM, from parts.js, as it is
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > '\u2E7F' ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const pair = (K, title, meta, size = 15, m = M, lines = 1) => Column(m, { verticalArrangement: Arrangement.spacedBy(size > 13 ? 6 : 4) }, say(title, size, FontWeight.SemiBold, K.ink, M, { maxLines: lines }), meta ? say(meta, size, FontWeight.Normal, K.soft) : null);
const well = (K, m, ...kids) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), ...kids);
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const SYMBOLS = { heart: [[0, "M24 42C14 35 5 28 5 18a10 10 0 0 1 19-4.5A10 10 0 0 1 43 18c0 10-9 17-19 24z"], [2, "M11 17.5a6 6 0 0 1 5-5.5 1.6 1.6 0 0 1 .6 3.1 3 3 0 0 0-2.5 2.6 1.6 1.6 0 0 1-3.1-.2z"]] };
const symbol = (name, s, tones, modifier = M) => Canvas(modifier.size(s), { viewport: [48, 48] }, d => (SYMBOLS[name] ?? []).forEach(([t, p]) => d.drawPath({ path: Path(p), color: tones[t] })));

widget = {
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), B = E - 4, flat = H < 160;
    const first = dayAt(2026, 12, 19), i = dayOf(ctx.now, ctx.timeZone) - first, before = i < 0, after = i >= PLAN.length;
    // Ce que le cœur porte, ce que dit le titre, et les jours qui suivent.
    const n = before ? -i : after ? PLAN.length : i + 1;
    const label = before ? "Arrivée d'Anne" : after ? "Nos vacances" : "Jour " + n + " sur " + PLAN.length;
    const title = before ? (n === 1 ? "Dodo avant toi" : "Dodos avant toi") : after ? "Jours ensemble" : PLAN[i][0];
    const meta = before ? sayDay(first, LOC, { weekday: "short", day: "numeric", month: "short" }) : after ? "Vivement la suite" : PLAN[i][1];
    const next = before ? PLAN.map((p, k) => [first + k, ...p]) : after ? [] : PLAN.slice(i + 1).map((p, k) => [first + i + 1 + k, ...p]);
    const wide = f === "wide", lw = wide ? Math.round(W * 0.5) : W, w = lw - 2 * E;
    const s = flat ? Math.min(56, H - 24) : f === "large" ? Math.max(56, Math.min(96, Math.round(Math.min(w * 0.3, H * 0.2)))) : 56;
    const heart = Box(M.size(s).semantics({ contentDescription: n + " " + title }), { contentAlignment: Alignment.Center },
      symbol("heart", s, [K.accent, K.accent, K.lit]), say(n, s >= 72 ? 34 : 28, Bold, K.onAccent, M.padding({ bottom: s * 0.12 }), { fontFeatureSettings: "tnum" }));
    const fs = Math.min(ctx.fontScale, 1.3), side = w - s - 12 >= 120 * fs;
    const tw = side ? w - s - 12 : w, tl = [...title].length * 0.56 * 17 > tw * 0.95 ? 2 : 1, ml = [...meta].length * 0.53 * 15 > tw * 0.95 ? 2 : 1, ll = [...label].length * 0.53 * 15 > w * 0.95 ? 2 : 1;
    const textH = tl * 22 * fs, metaH = 6 + ml * 20 * fs, labelH = ll * 20 * fs + 8, room0 = H - 2 * E;
    const showLabel = f !== "small" || s + 8 + textH + labelH <= room0, showMeta = f !== "small" || s + 8 + textH + metaH + (showLabel ? labelH : 0) <= room0;
    const words = m => Column(m, say(title, 17, SemiBold, K.ink, M, { maxLines: 2 }), showMeta ? say(meta, 15, Normal, K.soft, M.padding({ top: 6 }), { maxLines: 2 }) : null);
    const headH = (showLabel ? labelH : 0) + (side ? Math.max(s, textH + (showMeta ? metaH : 0)) : s + 8 + textH + (showMeta ? metaH : 0));
    const head = m => Column(m, showLabel ? say(label, 15, Normal, K.soft, M.padding({ bottom: 8 }), { maxLines: 2 }) : null,
      side ? Row({ verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) }, heart, words(M.weight(1))) : Column(heart, words(M.padding({ top: 8 }))));
    const flatHead = Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
      heart, Column(M.weight(1), say(flat ? title : label, flat ? 17 : 15, flat ? SemiBold : Normal, flat ? K.ink : K.soft, M, { maxLines: 2 }), flat ? null : say(title, 17, SemiBold, K.ink, M.padding({ top: 4 }), { maxLines: 2 }), say(meta, 15, Normal, K.soft, M.padding({ top: 4 }), { maxLines: 2 })));
    // Les jours suivants : la date, puis le programme, sur le fond.
    const narrow = W < 250, grid = !wide && W >= 330, ts = narrow ? 13 : 15, pitch = narrow ? 66 : grid ? 70 : 56;
    const row = k => ([day, t]) => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(10) },
      narrow ? null : say(sayDay(day, LOC, { day: "numeric" }), 15, Bold, K.ink, M.width(26), { fontFeatureSettings: "tnum" }),
      pair(K, t, sayDay(day, LOC, narrow ? { weekday: "short", day: "numeric" } : { weekday: "long" }), ts, M.weight(1), narrow || grid ? 2 : 1));
    const cols = Math.max(1, Math.floor((W - 2 * E + 12) / 150));
    const inner = k => !next.length ? Column(M.fillMaxSize(), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally }, say("16 jours à deux", 15, SemiBold, K.ink, M, { maxLines: 2, textAlign: TextAlign.Center }))
      : grid ? LazyVerticalGrid(M.fillMaxSize(), { columns: GridCells.Fixed(cols), horizontalArrangement: Arrangement.spacedBy(12) }, items(next, { key: r => r[0] }, row(k)))
      : LazyColumn(M.fillMaxSize(), items(next, { key: r => r[0] }, row(k)));
    const root = content => Surface({ color: K.ground, contentColor: K.ink }, content);
    if (flat || (wide && W < 330)) return root(flatHead);
    if (wide) return root(Row(M.fillMaxSize(), head(M.width(lw).fillMaxHeight().padding(E)),
      Column(M.weight(1).fillMaxHeight().padding({ vertical: E, end: E }), inner(fits(H - 2 * E, pitch, ctx)))));
    if (f === "small") return root(Column(M.fillMaxSize().padding(E), head(M)));
    const room = H - E - headH - 16;
    return root(Column(M.fillMaxSize().padding({ top: E }), head(M.padding({ horizontal: E })), Spacer(M.height(16)),
      Column(M.weight(1).fillMaxWidth().padding({ horizontal: E, bottom: 8 }), inner(fits(room - 8, pitch, ctx)))));
  },
};
