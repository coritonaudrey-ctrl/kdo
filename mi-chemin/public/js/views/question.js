import { all, get, now, put, session } from "../store.js";
import { duo, Empty, Field, Form, Head, html, plural, useHot, useState, de } from "../ui.js";
import { QUESTIONS } from "../content.js";
import { addDays, DAY, niceDate } from "../time.js";

/* La question change à minuit UTC pour être la même des deux côtés du monde. */
const at = (jour) => ({ jour, texte: QUESTIONS[(Math.floor(Date.parse(`${jour}T00:00:00Z`) / DAY) * 37) % QUESTIONS.length] });
export const todayKey = () => new Date(now()).toISOString().slice(0, 10);
export const today = () => at(todayKey());

function byDay() {
  const days = new Map();
  for (const a of all("qj")) days.set(a.jour, [...(days.get(a.jour) ?? []), a]);
  return days;
}
export function streak() {
  const days = byDay();
  const both = (d) => (days.get(d)?.length ?? 0) > 1;
  let d = todayKey(), n = 0;
  if (!both(d)) d = addDays(d, -1);
  while (both(d)) { n++; d = addDays(d, -1); }
  return n;
}
const Answer = ({ slot, nom, children }) => html`<div class="answer p-${slot}"><b>${nom}</b>${children}</div>`;

export function Question() {
  useHot();
  const [edit, setEdit] = useState(false);
  const { me, you } = duo();
  const q = today();
  const mine = get(`qj:${q.jour}:${session.me}`), yours = you && get(`qj:${q.jour}:${you.uid}`);
  const save = ({ r }) => {
    if (!r) return "Écris quelques mots.";
    put("qj", `qj:${q.jour}:${session.me}`, { jour: q.jour, r, q: q.texte }, { ring: !mine });
    setEdit(false);
  };
  const run = streak();
  const past = [...byDay()].filter(([j]) => j !== q.jour).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  return html`<${Head} title="Question du jour" back="#/ensemble" />
    <section class="card stack"><p class="quest">${q.texte}</p>
      ${!mine || edit ? html`<${Form} save=${save} submit="Répondre"><${Field} as="textarea" label="Ta réponse" name="r" maxlength="3000" defaultValue=${mine?.r ?? ""} hint=${mine ? null : "Vos réponses se dévoilent quand vous avez répondu tous les deux."} /><//>`
        : html`<${Answer} slot=${me.slot} nom="Toi">${mine.r}<//>`}
      ${yours ? mine ? html`<${Answer} slot=${you.slot} nom=${you.nom}>${yours.r}<//>` : html`<p class="answer hidden">${you.nom} a déjà répondu. Sa réponse t'attend.</p>`
        : mine && html`<p class="answer hidden">En attente de la réponse ${de(you?.nom ?? "ton amour")}.</p>`}
      ${mine && !yours && !edit && html`<div><button type="button" class="link" onClick=${() => setEdit(true)}>Modifier ma réponse</button></div>`}
      ${run > 0 && html`<p class="soft">${plural(run, "jour")} d'affilée avec deux réponses.</p>`}</section>
    <section class="sec"><h2 style="margin-bottom:10px">Vos réponses passées</h2>
      ${!past.length && html`<${Empty}>Elles se rangeront ici, jour après jour.<//>`}
      <div class="stack">${past.slice(0, 60).map(([jour, list]) => {
        const own = list.find((a) => a.by === session.me);
        return html`<details class="card" key=${jour}><summary><b>${list[0].q}</b> <small>${niceDate(jour)}</small></summary><div class="stack" style="margin-top:12px">
          ${list.map((a) => a.by === session.me ? html`<${Answer} slot=${me.slot} nom="Toi">${a.r}<//>` : html`<${Answer} slot=${you?.slot ?? "b"} nom=${you?.nom ?? "Ton amour"}>${a.r}<//>`)}
          ${!own && html`<p class="soft">Tu n'avais pas répondu ce jour-là.</p>`}</div></details>`;
      })}</div></section>`;
}
