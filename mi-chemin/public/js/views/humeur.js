import { all, get, now, put, session } from "../store.js";
import { duo, Empty, Form, Head, html, Field, Modal, useState } from "../ui.js";
import { BESOINS, HUMEURS } from "../content.js";
import { dateIn, niceShort } from "../time.js";

export function MoodModal({ close }) {
  const { tz, you } = duo();
  const jour = dateIn(now(), tz), id = `hum:${jour}:${session.me}`, old = get(id);
  const [e, setE] = useState(old?.e), [b, setB] = useState(old?.b);
  const save = ({ n }) => {
    if (!e) return "Choisis une humeur.";
    put("hum", id, { jour, e, b, n }, { ring: !old });
    close();
  };
  return html`<${Modal} title="Comment tu te sens ?" close=${close}><${Form} save=${save} submit="Partager">
    <div class="moods" role="group" aria-label="Humeur">${HUMEURS.map(([x, l]) => html`<button type="button" aria-pressed=${x === e} onClick=${() => setE(x)}><b>${x}</b>${l}</button>`)}</div>
    <div class="stack" style="gap:8px"><p class="legend">J'aurais besoin de</p><div class="chips">${BESOINS.map((x) => html`<button type="button" class="chip" aria-pressed=${x === b} onClick=${() => setB(x === b ? null : x)}>${x}</button>`)}</div></div>
    <${Field} label=${`Un mot pour ${you?.nom ?? "ton amour"}`} name="n" maxlength="300" defaultValue=${old?.n ?? ""} placeholder="Facultatif" /><//><//>`;
}
export function Humeurs() {
  const [open, setOpen] = useState(false);
  const { you } = duo();
  const days = new Map();
  for (const h of all("hum")) days.set(h.jour, { ...days.get(h.jour), [h.by === session.me ? "me" : "you"]: h });
  const list = [...days].sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 60);
  const cell = (h) => (h ? html`<div><b>${h.e}</b> ${HUMEURS.find((x) => x[0] === h.e)?.[1]}${h.b && html`<p class="soft">Besoin : ${h.b.toLowerCase()}</p>`}${h.n && html`<p>${h.n}</p>`}</div>` : html`<div class="soft">Rien</div>`);
  return html`<${Head} title="Humeurs" back="#/nous"><button type="button" class="btn" onClick=${() => setOpen(true)}>Mon humeur</button><//>
    ${list.length ? html`<section class="card"><ul class="journal"><li style="border:0"><span></span><b style="font-size:1rem;font-weight:600">Toi</b><b style="font-size:1rem;font-weight:600">${you?.nom ?? "Ton amour"}</b></li>${list.map(([j, d]) => html`<li key=${j}><small>${niceShort(j)}</small>${cell(d.me)}${cell(d.you)}</li>`)}</ul></section>`
      : html`<${Empty}>Un émoji par jour suffit pour que l'autre sache comment tu vas, même sans appel.<//>`}
    ${open && html`<${MoodModal} close=${() => setOpen(false)} />`}`;
}
