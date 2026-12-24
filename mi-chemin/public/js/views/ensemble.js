import { add, all, addMedia, del, get, now, patch, put, session } from "../store.js";
import { Avatar, duo, Empty, Field, Form, Head, html, Icon, Modal, plural, toast, useEffect, useHot, useLayoutEffect, useRef, useState, useTick } from "../ui.js";
import { ACTIONS, PREFERENCES, QUI, VERITES } from "../content.js";
import { dateIn } from "../time.js";
import { callPartner } from "./call.js";

const MENU = [
  ["question", "ask", "Question du jour", "Une question, deux réponses dévoilées en même temps"],
  ["cine", "film", "Ciné à distance", "Un départ synchronisé pour votre film"],
  ["dessin", "pen", "Dessin à deux", "Une seule feuille, vos deux mains"],
  ["puissance4", "grid", "Puissance 4", "En direct ou un coup par jour"],
  ["preferes", "or", "Tu préfères ?", "Découvrez à quel point vous êtes d'accord"],
  ["qui", "duo", "Qui de nous deux ?", "Désignez le coupable, chacun de votre côté"],
  ["defis", "dice", "Action ou vérité", "Des cartes pensées pour la distance"],
];
export const Ensemble = () => {
  const { you } = duo();
  return html`<${Head} title="Ensemble" />
    ${you && html`<div class="row wrap" style="margin-bottom:14px"><button type="button" class="btn" onClick=${() => callPartner(true)}><${Icon} n="video" />Appel vidéo</button><button type="button" class="btn quiet" onClick=${() => callPartner(false)}><${Icon} n="phone" />Appel audio</button></div>`}
    <nav class="menu" aria-label="Activités">${MENU.map(([h, i, t, d]) => html`<a href=${`#/${h}`}><${Icon} n=${i} size=${28} /><div><h2>${t}</h2><p>${d}</p></div></a>`)}</nav>`;
};

/* ---- Séries à deux réponses : « Tu préfères » et « Qui de nous deux » ---- */
function useSeries(type, total) {
  const { you } = duo();
  const ans = (i, uid) => uid && get(`${type}:${i}:${uid}`)?.v;
  const mine = (i) => ans(i, session.me), yours = (i) => ans(i, you?.uid);
  const [i, setI] = useState(() => { for (let k = 0; k < total; k++) if (mine(k) === undefined) return k; return 0; });
  const both = Array.from({ length: total }, (_, k) => k).filter((k) => mine(k) !== undefined && yours(k) !== undefined);
  const agree = both.filter((k) => mine(k) === yours(k)).length;
  const vote = (v) => put(type, `${type}:${i}:${session.me}`, { i, v });
  return { i, mine: mine(i), yours: yours(i), both, agree, vote, step: (n) => setI((i + n + total) % total) };
}
const Pager = ({ s, total }) => html`<div class="row"><button type="button" class="btn quiet" onClick=${() => s.step(-1)}><${Icon} n="back" size=${20} />Avant</button><p class="grow soft num" style="text-align:center">${s.i + 1} sur ${total}</p><button type="button" class="btn quiet" onClick=${() => s.step(1)}>Suite<${Icon} n="next" size=${20} /></button></div>`;

function Duel({ type, title, total, quest, options }) {
  useHot();
  const { me, you } = duo();
  const s = useSeries(type, total);
  const done = s.mine !== undefined, open = done && s.yours !== undefined;
  return html`<${Head} title=${title} back="#/ensemble" />
    <div class="stack"><p class="quest" style="min-height:2.4em">${quest(s.i)}</p>
      <div class="duel">${options(s.i, me, you).map(([v, l]) => html`<button type="button" class=${s.mine === v ? "sel" : ""} aria-pressed=${s.mine === v} disabled=${open} onClick=${() => s.vote(v)}>${l}<span class="votes">${s.mine === v && html`<${Avatar} p=${me} size=${24} />`}${open && s.yours === v && html`<${Avatar} p=${you} size=${24} />`}</span></button>`)}</div>
      <p class="soft" role="status" style="min-height:1.5em">${open ? (s.mine === s.yours ? "Même réponse !" : "Pas d'accord. À débattre au prochain appel.") : done ? `${you?.nom ?? "Ton amour"} n'a pas encore répondu.` : s.yours !== undefined ? `${you.nom} a déjà répondu.` : "Choisis, la réponse de l'autre reste cachée jusque-là."}</p>
      <${Pager} s=${s} total=${total} />
      ${s.both.length > 0 && html`<section class="card"><h2>${Math.round((s.agree / s.both.length) * 100)} % d'accord</h2><p class="soft">${plural(s.agree, "réponse commune", "réponses communes")} sur ${s.both.length}</p></section>`}</div>`;
}
export const Preferes = () => html`<${Duel} type="tp" title="Tu préfères ?" total=${PREFERENCES.length} quest=${() => "Tu préfères…"} options=${(i) => PREFERENCES[i].map((l, v) => [v, l])} />`;
export const Qui = () => html`<${Duel} type="qn" title="Qui de nous deux ?" total=${QUI.length} quest=${(i) => `Qui ${QUI[i]}`} options=${(i, me, you) => [[session.me, "Moi"], [you?.uid ?? "autre", you?.nom ?? "Ton amour"]]} />`;

/* ---- Action ou vérité ---- */
export function Defis() {
  useHot();
  const { me, you } = duo();
  const c = get("carte");
  const draw = (genre) => {
    const pool = (genre === "action" ? ACTIONS : VERITES).filter((x) => x !== c?.texte);
    const turn = c && you ? (c.pour === session.me ? you.uid : session.me) : session.me;
    put("carte", "carte", { genre, texte: pool[Math.floor(Math.random() * pool.length)], pour: turn });
  };
  const forMe = !c || c.pour === session.me;
  return html`<${Head} title="Action ou vérité" back="#/ensemble" />
    <div class="stack">${c ? html`<section class="card stack p-${forMe ? me.slot : you?.slot ?? "b"}" style="background:var(--p-bg);min-height:210px;align-content:center"><p><b>${c.genre === "action" ? "Action" : "Vérité"} pour ${forMe ? "toi" : you?.nom}</b></p><p class="quest">${c.texte}</p></section>`
        : html`<${Empty}>Tire la première carte. Vous voyez la même, chacun votre tour.<//>`}
      <div class="pair"><button type="button" class="btn" onClick=${() => draw("verite")}>Vérité</button><button type="button" class="btn" onClick=${() => draw("action")}>Action</button></div>
      <p class="soft">La prochaine carte sera pour ${c && forMe && you ? you.nom : "toi"}.</p></div>`;
}

/* ---- Puissance 4 : la partie est la liste des colonnes jouées ---- */
export function p4State(coups) {
  const cols = Array.from({ length: 7 }, () => []);
  coups.forEach((c, n) => cols[c].push(n % 2));
  const at = (c, r) => cols[c]?.[r];
  for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const v = at(c, r);
    const line = [0, 1, 2, 3].map((k) => [c + k * dc, r + k * dr]);
    if (v !== undefined && line.every(([x, y]) => at(x, y) === v)) return { cols, win: v, line };
  }
  return { cols, win: null, draw: coups.length === 42, line: [] };
}
export function Puissance4() {
  useHot();
  const { me, you } = duo();
  const games = all("p4"), g = games.at(-1);
  if (!you) return html`<${Head} title="Puissance 4" back="#/ensemble" /><${Empty}>Il faut être deux. Invite d'abord ton amour depuis les réglages.<//>`;
  const start = () => {
    const first = g ? (g.premier === session.me ? you.uid : session.me) : session.me;
    add("p4", { coups: [], premier: first }, { ring: true });
  };
  const winner = (x) => { const w = p4State(x.coups).win; return w === null ? null : (w === 0) === (x.premier === session.me) ? "me" : "you"; };
  const score = { me: 0, you: 0 };
  for (const x of games) { const w = winner(x); if (w) score[w]++; }
  if (!g) return html`<${Head} title="Puissance 4" back="#/ensemble" /><${Empty} action=${html`<button type="button" class="btn" onClick=${start}>Commencer</button>`}>Alignez quatre jetons. Jouez en direct, ou un coup quand vous avez une minute.<//>`;
  const st = p4State(g.coups), over = st.win !== null || st.draw;
  const myTurn = !over && (g.coups.length % 2 === 0) === (g.premier === session.me);
  const slot = (v) => ((v === 0) === (g.premier === session.me) ? me.slot : you.slot);
  const play = (c) => patch(g.id, { coups: [...g.coups, c] }, { ring: true });
  return html`<${Head} title="Puissance 4" back="#/ensemble" />
    <div class="stack"><div class="row" style="justify-content:center"><${Avatar} p=${me} /><p class="quest num">${score.me} – ${score.you}</p><${Avatar} p=${you} /></div>
      <p role="status" style="text-align:center"><b>${st.draw ? "Égalité" : over ? (winner(g) === "me" ? "Tu as gagné !" : `${you.nom} a gagné`) : myTurn ? "À toi de jouer" : `Au tour de ${you.nom}`}</b></p>
      <div class="p4">${st.cols.map((col, c) => html`<button type="button" disabled=${!myTurn || col.length > 5} aria-label=${`Colonne ${c + 1}, ${plural(col.length, "jeton")}`} onClick=${() => play(c)}>
        ${[5, 4, 3, 2, 1, 0].map((r) => html`<i class=${col[r] === undefined ? null : `p-${slot(col[r])} ${st.line.some(([x, y]) => x === c && y === r) ? "win" : ""}`}></i>`)}</button>`)}</div>
      ${over && html`<button type="button" class="btn" style="justify-self:center" onClick=${start}>Revanche</button>`}</div>`;
}

/* ---- Dessin partagé ---- */
const INKS = ["#1a1f3a", "#2b5fb8", "#bd4326", "#6d3c88", "#1b7f4e", "#e8a917", "#ffffff"];
function strokePath(ctx, s, size) {
  const k = size / 1000, p = s.p;
  ctx.strokeStyle = ctx.fillStyle = s.k; ctx.lineWidth = s.w * k; ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(p[0] * k, p[1] * k);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * k, p[i + 1] * k);
  if (p.length === 2) ctx.lineTo(p[0] * k + 0.1, p[1] * k);
  ctx.stroke();
}
export function Dessin() {
  useHot();
  const { tz } = duo();
  const [ink, setInk] = useState(INKS[0]);
  const [w, setW] = useState(10);
  const ref = useRef(), cur = useRef(null);
  const strokes = all("trait");
  const paint = () => {
    const c = ref.current, ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    for (const s of strokes) strokePath(ctx, s, c.width);
    if (cur.current) strokePath(ctx, cur.current, c.width);
  };
  useLayoutEffect(paint, [strokes]);
  const pt = (e) => { const r = ref.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top].map((v) => Math.round((v / r.width) * 1000)); };
  const down = (e) => { if (e.button) return; ref.current.setPointerCapture(e.pointerId); cur.current = { p: pt(e), k: ink, w }; paint(); };
  const move = (e) => {
    if (!cur.current) return;
    const p = cur.current.p, [x, y] = pt(e);
    if (Math.abs(x - p.at(-2)) + Math.abs(y - p.at(-1)) < 4) return;
    p.push(x, y); paint();
  };
  const up = () => { if (cur.current) { const s = cur.current; cur.current = null; add("trait", s); } };
  const undo = () => { const s = strokes.findLast((x) => x.by === session.me); if (s) del(s.id); };
  const clear = () => confirm("Effacer la feuille pour vous deux ?") && strokes.forEach((s) => del(s.id));
  const keep = () => ref.current.toBlob(async (b) => {
    add("souvenir", { titre: "Notre dessin", date: dateIn(now(), tz), photo: await addMedia(b), texte: "", lieu: "" });
    toast("Dessin rangé dans vos souvenirs", "#/souvenirs");
  }, "image/jpeg", 0.9);
  return html`<${Head} title="Dessin à deux" back="#/ensemble" />
    <div class="stack"><canvas ref=${ref} class="board" width="1000" height="1000" role="img" aria-label="Feuille de dessin partagée" onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up}></canvas>
      <div class="inks" role="group" aria-label="Couleur">${INKS.map((c, i) => html`<button type="button" style=${{ background: c }} aria-pressed=${c === ink} aria-label=${["Encre", "Bleu", "Corail", "Prune", "Vert", "Jaune", "Gomme"][i]} onClick=${() => { setInk(c); if (c === "#ffffff") setW(44); }}></button>`)}</div>
      <div class="chips" style="justify-content:center">${[[5, "Fin"], [10, "Moyen"], [24, "Large"], [44, "Énorme"]].map(([v, l]) => html`<button type="button" class="chip" aria-pressed=${v === w} onClick=${() => setW(v)}>${l}</button>`)}</div>
      <div class="row wrap" style="justify-content:center"><button type="button" class="btn quiet" onClick=${undo}>Annuler mon trait</button><button type="button" class="btn quiet" disabled=${!strokes.length} onClick=${keep}>Garder en souvenir</button><button type="button" class="btn danger" onClick=${clear}>Tout effacer</button></div></div>`;
}

/* ---- Ciné : même horloge des deux côtés ---- */
const clock = (s) => { const x = Math.max(0, Math.floor(s)); return `${Math.floor(x / 3600)}:${String(Math.floor((x % 3600) / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
export function Cine() {
  useHot(); useTick(200);
  const { you } = duo();
  const [form, setForm] = useState(false);
  const c = get("cine") ?? { titre: "", pos: 0, joue: false, t0: 0 };
  const lag = c.joue ? (now() - c.t0) / 1000 : 0;
  const pos = c.pos + Math.max(0, lag);
  const wait = c.joue && lag < 0 ? Math.ceil(-lag) : 0;
  const write = (d) => put("cine", "cine", { titre: c.titre, pos, joue: c.joue, t0: c.t0, ...d });
  const play = () => write({ joue: true, pos, t0: now() + 6000 });
  const pause = () => write({ joue: false, pos: Math.max(0, pos) });
  const jump = (n) => write({ pos: Math.max(0, pos + n), t0: c.joue ? now() : 0 });
  const films = all("item").filter((x) => x.liste === "films" && !x.fait);
  return html`<${Head} title="Ciné à distance" back="#/ensemble"><button type="button" class="btn quiet" onClick=${() => setForm(true)}>Régler</button><//>
    <div class="stack"><section class="reel"><p class="soft">${c.titre || "Choisissez un film avec « Régler »"}</p>
        <p class="time">${wait || clock(pos)}</p>
        <p role="status">${wait ? "Prêts à appuyer sur lecture…" : c.joue ? "Lecture en cours" : "En pause"}</p>
        <div class="row wrap" style="justify-content:center"><button type="button" class="btn quiet" onClick=${() => jump(-10)} disabled=${!!wait}>− 10 s</button>
          ${c.joue ? html`<button type="button" class="btn" onClick=${pause}><${Icon} n="pause" />Pause</button>` : html`<button type="button" class="btn" onClick=${play}><${Icon} n="play" />Lancer ensemble</button>`}
          <button type="button" class="btn quiet" onClick=${() => jump(10)} disabled=${!!wait}>+ 10 s</button></div></section>
      <ol class="card stack"><li><b>1.</b> Chacun ouvre le film sur sa plateforme, en pause à ${clock(c.joue ? 0 : pos)}.</li><li><b>2.</b> L'un de vous touche « Lancer ensemble » : le décompte s'affiche chez les deux.</li><li><b>3.</b> À zéro, appuyez sur lecture. Si l'un décroche, il se recale sur le minutage affiché.</li></ol>
      ${films.length > 0 && html`<p class="soft">Une idée dans votre liste : <b>${films[new Date().getDate() % films.length].texte}</b></p>`}</div>
    ${form && html`<${Modal} title="Régler la séance" close=${() => setForm(false)}><${Form} submit="Valider" save=${(d) => {
        const p = d.pos.split(":").map(Number);
        if (!p.length || p.length > 3 || p.some((x) => !(x >= 0))) return "Écris le minutage comme 0:42:10.";
        write({ titre: d.titre, pos: p.reduce((a, b) => a * 60 + b, 0), joue: false }); setForm(false);
      }}><${Field} label="Film ou épisode" name="titre" maxlength="120" defaultValue=${c.titre} list="films" /><datalist id="films">${films.map((f) => html`<option value=${f.texte}></option>`)}</datalist>
      <${Field} label="Reprendre à" name="pos" inputmode="numeric" defaultValue=${clock(pos)} hint="heures:minutes:secondes" /><//><//>`}`;
}
