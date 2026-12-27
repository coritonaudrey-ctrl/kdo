/* Le rituel du jour : blague, petit défi, et la fleur que ces gestes font pousser. */
import { all, del, get, now, put, session } from "../store.js";
import { duo, Empty, Head, html, Icon, plural, useState, de } from "../ui.js";
import { BLAGUES, DEFIS } from "../content.js";
import { DAY, niceDate, utc } from "../time.js";
import { todayKey } from "./question.js";

/* Même tirage des deux côtés ; le pas parcourt toute la liste avant de se répéter. */
const pick = (list, day, step) => list[(Math.floor(utc(day) / DAY) * step) % list.length];
export const joke = (day) => pick(BLAGUES, day, 32);
export const dare = (day) => pick(DEFIS, day, 7);

/* ---- La fleur : cinq pétales, un par geste ---- */
export const PETALES = [
  ["pensee", "Une pensée", "#e2453a"], ["rb", "La blague", "#ffd166"], ["qj", "La question", "#f2958b"],
  ["df", "Le défi", "#8c2f3c"], ["hum", "L'humeur", "#3f97ad"],
];
const utcDay = (t) => new Date(t).toISOString().slice(0, 10);
/* jour → geste → personnes. Déduit de ce qui existe déjà : rien à stocker. */
export function gestures() {
  const days = new Map();
  for (const [t] of PETALES) for (const r of all(t)) {
    const day = t === "pensee" || t === "hum" ? utcDay(r.c) : r.jour;
    if (!days.has(day)) days.set(day, {});
    (days.get(day)[t] ??= new Set()).add(r.by);
  }
  return days;
}
/* Une journée fleurit dès que chacun a fait un geste, même différent. */
export const bloomed = (g) => new Set(Object.values(g ?? {}).flatMap((s) => [...s])).size > 1;

export const Flower = ({ g = {}, size = 88 }) => html`<svg class="flower" width=${size} height=${size} viewBox="-50 -50 100 100" aria-hidden="true">
  ${PETALES.map(([t, , c], i) => { const n = g[t]?.size ?? 0; return html`<path key=${t} transform=${`rotate(${i * 72})`} d="M0-6C-25-18-23-47 0-47S25-18 0-6Z" fill=${n ? c : "none"} fill-opacity=${n > 1 ? 1 : 0.45} stroke=${n ? c : "currentColor"} stroke-opacity=${n ? 1 : 0.35} stroke-width="2" stroke-dasharray=${n ? "none" : "4 4"} />`; })}
  <circle r="11" fill="#fff1c9" />${bloomed(g) && html`<path d="M-4.5-1.5v.1M4.5-1.5v.1M-4 3.2q4 3.5 8 0" stroke="#3a0d12" stroke-width="2.2" fill="none" stroke-linecap="round" />`}</svg>`;

export function Today() {
  const { you } = duo();
  const g = gestures().get(todayKey()) ?? {}, mine = PETALES.filter(([t]) => g[t]?.has(session.me)).length;
  const full = PETALES.every(([t]) => g[t]?.size > 1);
  return html`<a class="card bloom" href="#/jardin"><${Flower} g=${g} size=${104} /><div class="grow"><h2>Votre fleur du jour</h2>
    <p>${full ? "Tous les pétales sont pleins. Magnifique !" : bloomed(g) ? "Elle a fleuri ! Chaque geste à deux colore un pétale de plus." : mine ? `Tes pétales sont là. Un geste ${de(you?.nom ?? "ton amour")} et elle fleurit.` : "Chaque petit geste fait pousser un pétale. À deux, elle fleurit."}</p></div></a>`;
}

const RIRES = ["😂", "😏", "🙄"];
export function Joke() {
  const { you } = duo();
  const day = todayKey(), [q, a] = joke(day), id = `rb:${day}:${session.me}`;
  const mine = get(id)?.e, yours = you && get(`rb:${day}:${you.uid}`)?.e;
  const [open, setOpen] = useState(false);
  const show = open || mine;
  return html`<section class="card joke"><p class="kick">La blague du jour</p><p class="quest">${q}</p>
    ${show ? html`<p class="punch" role="status">${a}</p>
      <div class="row wrap"><div class="laughs" role="group" aria-label="Ta réaction">${RIRES.map((e, i) => html`<button type="button" aria-pressed=${mine === e} aria-label=${["Très drôle", "Pas mal", "Au secours"][i]} onClick=${() => put("rb", id, { jour: day, e }, { ring: !mine })}>${e}</button>`)}</div>
        <p class="grow">${mine ? (yours ? `${you.nom} : ${yours}` : `${you?.nom ?? "Ton amour"} ne l'a pas encore lue.`) : "Alors ?"}</p></div>`
      : html`<button type="button" class="btn" onClick=${() => setOpen(true)}>Voir la chute</button>`}</section>`;
}

export function Dare() {
  const { you } = duo();
  const day = todayKey(), id = `df:${day}:${session.me}`, mine = get(id), yours = you && get(`df:${day}:${you.uid}`);
  return html`<section class="card dare"><p class="kick">Le petit défi</p><p class="quest">${dare(day)}</p>
    <div class="row wrap"><button type="button" class="btn" aria-pressed=${!!mine} onClick=${() => (mine ? del(id) : put("df", id, { jour: day }, { ring: true }))}>${mine && html`<${Icon} n="check" size=${20} />`}${mine ? "C'est fait" : "Je l'ai fait"}</button>
      ${mine ? null : html`<a href="#/messages">Ouvrir les messages</a>`}</div>
    ${yours && html`<p>${you.nom} a relevé le défi.</p>`}</section>`;
}

export function Jardin() {
  const days = gestures(), here = todayKey(), today = days.get(here) ?? {};
  const { you } = duo();
  const list = [...days].filter(([, g]) => bloomed(g)).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  const months = [];
  for (const [d, g] of list) { const m = d.slice(0, 7); if (months.at(-1)?.[0] !== m) months.push([m, []]); months.at(-1)[1].push([d, g]); }
  return html`<${Head} title="Votre jardin" back="#/nous" />
    <section class="card row wrap" style="justify-content:center;gap:20px"><${Flower} g=${today} size=${170} />
      <ul class="petals">${PETALES.map(([t, l, c]) => { const n = today[t]?.size ?? 0, me = today[t]?.has(session.me); return html`<li><i style=${{ background: n ? c : "transparent", opacity: n === 1 ? 0.55 : 1 }}></i><span>${l}</span> <small>${n > 1 ? "à deux" : me ? "toi" : n ? you?.nom : "à faire"}</small></li>`; })}</ul></section>
    <section class="sec"><h2>${list.length ? `${plural(list.length, "fleur")} dans votre jardin` : "Bientôt vos premières fleurs"}</h2>
      ${!list.length && html`<div style="margin-top:12px"><${Empty}>Une journée fleurit quand vous avez fait chacun un geste. Et un jour sans, ce n'est pas grave : aucune fleur ne fane.<//></div>`}
      ${months.map(([m, fs]) => html`<h3 class="mname">${niceDate(`${m}-01`, { month: "long", year: "numeric" })}</h3><ul class="bed">${fs.map(([d, g]) => html`<li key=${d}><${Flower} g=${g} size=${58} /><small>${+d.slice(8)}</small></li>`)}</ul>`)}</section>`;
}
