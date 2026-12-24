import { add, all, del, now, patch, session } from "../store.js";
import { Del, duo, Empty, Field, Form, Head, html, Icon, Modal, Tabs, useState } from "../ui.js";
import { addDays, commonSlots, dateIn, dayGrid, dayLabel, hm, nextYearly, niceDate, niceShort, utc, wallToTime } from "../time.js";

const GENRES = [["appel", "Appel"], ["sortie", "Sortie ou soirée"], ["anniv", "Anniversaire"], ["autre", "Autre"]];
/* jour : « AAAA-MM-JJ » dans mon fuseau ; t : instant, absent pour une journée entière. */
const dayOf = (e, tz) => (e.t ? dateIn(e.t, tz) : e.jour);
function occursOn(e, day, tz) {
  return e.annuel ? nextYearly(e.jour, day) === day && day >= e.jour : dayOf(e, tz) === day;
}
const byTime = (a, b) => (a.t ?? 0) - (b.t ?? 0);

export function upcoming(tz, n) {
  const t = now(), here = dateIn(t, tz), { you } = duo();
  return all("ev").map((e) => ({ ...e, day: e.annuel ? nextYearly(e.jour, here) : dayOf(e, tz) }))
    .filter((e) => e.day >= here && (!e.t || e.t > t - 3_600_000))
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : byTime(a, b))).slice(0, n)
    .map((e) => ({ ...e, quand: `${niceShort(e.day)}${e.t ? `, ${hm(e.t, tz)}${you && hm(e.t, you.ville.tz) !== hm(e.t, tz) ? ` (${hm(e.t, you.ville.tz)} pour ${you.nom})` : ""}` : ""}` }));
}

function EventForm({ ev, day, time, close }) {
  const { tz, you } = duo();
  const [whole, setWhole] = useState(ev ? !ev.t : false);
  const save = (d) => {
    if (!d.titre) return "Donne un titre.";
    if (!d.jour) return "Choisis une date.";
    if (!whole && !d.heure) return "Choisis une heure, ou coche « Toute la journée ».";
    const out = { titre: d.titre, genre: d.genre, note: d.note, jour: d.jour, annuel: whole && !!d.annuel, t: whole ? null : wallToTime(d.jour, d.heure, tz) };
    if (ev) patch(ev.id, out); else add("ev", out, { ring: true });
    close();
  };
  return html`<${Modal} title=${ev ? "Modifier" : "Nouveau rendez-vous"} close=${close}><${Form} save=${save} extra=${ev && html`<${Del} onDel=${() => { del(ev.id); close(); }} />`}>
    <${Field} label="Titre" name="titre" maxlength="120" defaultValue=${ev?.titre ?? (time ? "Appel" : "")} placeholder="Appel du dimanche" />
    <${Field} as="select" label="Type" name="genre">${GENRES.map(([k, l]) => html`<option value=${k} selected=${k === (ev?.genre ?? "appel")}>${l}</option>`)}<//>
    <label class="checkline"><input type="checkbox" checked=${whole} onChange=${(e) => setWhole(e.target.checked)} />Toute la journée</label>
    <div class="pair"><${Field} label="Date" name="jour" type="date" defaultValue=${ev ? dayOf(ev, tz) : day} />
      ${!whole && html`<${Field} label="Heure pour toi" name="heure" type="time" defaultValue=${ev?.t ? hm(ev.t, tz) : time ?? "20:00"} />`}</div>
    ${!whole && you && tz !== you.ville.tz && html`<small>L'heure sera convertie automatiquement pour ${you.nom}.</small>`}
    ${whole && html`<label class="checkline"><input type="checkbox" name="annuel" defaultChecked=${ev?.annuel} />Se répète chaque année</label>`}
    <${Field} as="textarea" label="Note" name="note" rows="2" maxlength="1000" defaultValue=${ev?.note ?? ""} /><//><//>`;
}

function Slots({ day, onPick }) {
  const { me, you, tz } = duo();
  if (!you) return html`<${Empty}>Vos heures libres en commun s'afficheront dès que ton amour aura rejoint l'espace.<//>`;
  const grid = dayGrid(day, me, you), slots = commonSlots(grid);
  const same = tz === you.ville.tz;
  const band = (who, k) => html`<div><small>${who}</small><div class="band p-${k === "a" ? me.slot : you.slot}" aria-hidden="true">${grid.map((g) => html`<i class=${g.a === "libre" && g.b === "libre" ? "both" : g[k]}></i>`)}</div></div>`;
  return html`<div class="card stack"><h2>Quand s'appeler ?</h2><p class="soft">${dayLabel(utc(day), "UTC")}${same ? "" : ", à ton heure"}</p>
    <div class="bands">${band("Toi", "a")}${band(you.nom, "b")}<div class="hours"><span>${hm(grid[0].t, tz)}</span><span>${hm(grid[12].t, tz)}</span><span>${hm(grid[24].t, tz)}</span><span>${hm(grid[36].t, tz)}</span><span>24:00</span></div></div>
    <p class="legend-line"><span><span class="band"><i class="both"></i></span>libres ensemble</span><span class="p-${me.slot}"><span class="band"><i class="pris"></i></span>au travail ou en cours</span><span><span class="band"><i class="dodo"></i></span>dodo</span></p>
    ${slots.length ? html`<div class="stack">${slots.map((s) => html`<button type="button" class="ev" style="background:var(--us-bg)" onClick=${() => onPick(hm(s.start, tz))}><${Icon} n="phone" /><p class="grow"><b>${hm(s.start, tz)} à ${hm(s.end, tz)}</b>${!same && html`<br /><span class="soft">${hm(s.start, you.ville.tz)} à ${hm(s.end, you.ville.tz)} pour ${you.nom}</span>`}</p><${Icon} n="plus" /></button>`)}</div>`
      : html`<p>Aucun créneau commun ce jour-là. Essayez un autre jour, ou un vocal pour patienter.</p>`}
    <p><a href="#/reglages">Ajuster tes horaires</a></p></div>`;
}

const esc = (s) => String(s ?? "").replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");
function exportIcs() {
  const at = (t) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, "");
  const d = (j) => j.replaceAll("-", "");
  const rows = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mi-chemin//FR"];
  const put = (id, title, note, when) => rows.push("BEGIN:VEVENT", `UID:${id}@mi-chemin`, `DTSTAMP:${at(now())}`, ...when, `SUMMARY:${esc(title)}`, ...(note ? [`DESCRIPTION:${esc(note)}`] : []), "END:VEVENT");
  for (const e of all("ev")) put(e.id, e.titre, e.note, e.t ? [`DTSTART:${at(e.t)}`, `DTEND:${at(e.t + 3_600_000)}`] : [`DTSTART;VALUE=DATE:${d(e.jour)}`, `DTEND;VALUE=DATE:${d(addDays(e.jour, 1))}`, ...(e.annuel ? ["RRULE:FREQ=YEARLY"] : [])]);
  for (const v of all("trip")) put(v.id, v.titre, v.lieu, [`DTSTART:${at(v.arrivee)}`, `DTEND:${at(v.depart)}`]);
  rows.push("END:VCALENDAR");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.join("\r\n")], { type: "text/calendar" }));
  a.download = "mi-chemin.ics"; a.click();
}

export function Agenda() {
  const { tz, me, you, slotOf } = duo();
  const here = dateIn(now(), tz);
  const [sel, setSel] = useState(here);
  const [month, setMonth] = useState(here.slice(0, 7));
  const [form, setForm] = useState(null);
  const [tab, setTab] = useState("mois");
  const first = `${month}-01`, lead = (new Date(utc(first)).getUTCDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i - lead));
  if (cells[35].slice(0, 7) !== month) cells.length = 35;
  const evs = all("ev"), voy = all("trip");
  const on = (day) => evs.filter((e) => occursOn(e, day, tz)).sort(byTime);
  const tripOn = (day) => voy.find((v) => dateIn(v.arrivee, tz) <= day && dateIn(v.depart - 1, tz) >= day);
  const shift = (n) => { const d = new Date(utc(first)); d.setUTCMonth(d.getUTCMonth() + n); setMonth(d.toISOString().slice(0, 7)); };
  const list = on(sel), trip = tripOn(sel), next = upcoming(tz, 30);
  const line = (e, sub) => html`<button type="button" class="ev p-${slotOf(e.by)}" key=${e.id} onClick=${() => setForm({ ev: e })}><p class="grow"><b>${e.titre}</b><br /><span class="soft">${sub}${e.note ? ` · ${e.note}` : ""}</span></p><${Icon} n="edit" size=${19} /></button>`;
  const when = (e) => !e.t ? (e.annuel ? "Chaque année" : "Toute la journée") : `${hm(e.t, tz)}${you && tz !== you.ville.tz ? `, ${hm(e.t, you.ville.tz)} pour ${you.nom}` : ""}`;
  return html`<${Head} title="Agenda"><button type="button" class="btn" onClick=${() => setForm({})}><${Icon} n="plus" size=${20} />Ajouter</button><//>
    <${Tabs} label="Affichage" value=${tab} onChange=${setTab} items=${[["mois", "Mois et créneaux"], ["liste", "À venir"]]} />
    ${tab === "mois" ? html`<div class="cols" style="margin-top:14px"><div class="stack"><section class="card">
        <div class="row"><h2 class="grow">${niceDate(first, { month: "long", year: "numeric" })}</h2><button type="button" class="ibtn" aria-label="Mois précédent" onClick=${() => shift(-1)}><${Icon} n="back" /></button><button type="button" class="ibtn" aria-label="Mois suivant" onClick=${() => shift(1)}><${Icon} n="next" /></button></div>
        <div class="month">${["lun", "mar", "mer", "jeu", "ven", "sam", "dim"].map((d) => html`<span class="dow">${d}</span>`)}
          ${cells.map((d) => html`<button type="button" key=${d} aria-pressed=${d === sel} aria-label=${niceDate(d)} onClick=${() => setSel(d)} class="${d.slice(0, 7) !== month ? "out" : ""} ${tripOn(d) ? "trip" : ""} ${d === here ? "today" : ""}"><span>${+d.slice(8)}</span><span class="dots">${on(d).slice(0, 3).map((e) => html`<i class="p-${slotOf(e.by)}"></i>`)}</span></button>`)}</div></section>
        <section class="stack"><h2>${dayLabel(utc(sel), "UTC")}</h2>
          ${trip && html`<a class="ev" href=${`#/voyages/${trip.id}`}><${Icon} n="bag" /><p><b>${trip.titre}</b><br /><span class="soft">Retrouvailles</span></p></a>`}
          ${list.map((e) => line(e, when(e)))}
          ${!list.length && !trip && html`<p class="soft">Rien de prévu.</p>`}</section></div>
        <${Slots} day=${sel} onPick=${(time) => setForm({ time })} /></div>`
      : html`<div class="stack" style="margin-top:14px">${next.map((e) => line(e, e.quand))}
          ${!next.length && html`<${Empty}>Rien à venir. Ajoute votre prochain appel ou une date qui compte.<//>`}
          ${(evs.length > 0 || voy.length > 0) && html`<div><button type="button" class="link" onClick=${exportIcs}>Exporter vers un autre calendrier (.ics)</button></div>`}</div>`}
    ${form && html`<${EventForm} ...${form} day=${sel} close=${() => setForm(null)} />`}`;
}
