/* Les bons à s'offrir : « bon pour… ». On touche pour barrer, l'autre le voit aussi. */
import { add, all, del, now, patch, session } from "../store.js";
import { Del, duo, Empty, Field, Form, Head, html, Icon, Modal, Photo, plural, savePhoto, toast, useState } from "../ui.js";
import { dateIn, niceDate } from "../time.js";

export const bons = () => all("bon").slice().sort((a, b) => (a.utilise ?? 0) - (b.utilise ?? 0) || b.c - a.c);
export const mesBons = () => bons().filter((b) => !b.utilise && (b.pour === "deux" || b.pour === session.me));

const use = (b) => {
  if (b.utilise) { patch(b.id, { utilise: null, par: null }); toast("Le bon est de nouveau valable"); return; }
  patch(b.id, { utilise: now(), par: session.me }, { ring: true });
  navigator.vibrate?.(30); toast("Bon utilisé. Touche-le encore pour le remettre.");
};

/* `court` : sur l'accueil, le titre seul. Les détails peuvent être intimes. */
export function Bon({ b, onEdit, court }) {
  const { me, you, tz } = duo();
  const who = b.pour === "deux" ? "Pour vous deux" : b.pour === session.me ? `Pour ${me.nom}` : `Pour ${you?.nom ?? "ton amour"}`;
  return html`<article class="bon ${b.utilise ? "used" : ""}"><button type="button" class="bon-in" aria-pressed=${!!b.utilise} onClick=${() => use(b)}>
      <small>${who}</small><b>${b.titre}</b>${!court && b.note && html`<span class="pre">${b.note}</span>`}
      <em>${b.utilise ? `Utilisé le ${niceDate(dateIn(b.utilise, tz), { day: "numeric", month: "long" })}` : "Toucher pour barrer"}</em>
      ${b.utilise && html`<svg class="rature" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 27C22 24 34 12 52 14S74 19 95 7" /></svg>`}</button>
    ${!court && b.photo && html`<${Photo} id=${b.photo} alt=${`Photo du bon : ${b.titre}`} zoom />`}
    ${onEdit && html`<button type="button" class="ibtn" aria-label=${`Modifier ${b.titre}`} onClick=${onEdit}><${Icon} n="edit" size=${19} /></button>`}</article>`;
}

/* #/bons/ajouter/<titre>/<détail> ouvre un bon prérempli. */
export function Bons({ arg, more = [] }) {
  const { me, you } = duo();
  const [form, setForm] = useState(arg === "ajouter" ? { titre: (more[0] ?? "").slice(0, 120), note: (more[1] ?? "").slice(0, 600) } : null);
  const close = () => { setForm(null); if (arg) location.hash = "#/bons"; };
  const save = async (d) => {
    if (!d.titre) return "Écris ce que le bon offre.";
    let photo = form.photo ?? null;
    try { photo = (await savePhoto(d.fichier)) ?? photo; } catch { return "Cette image n'a pas pu être lue. Essaie en JPEG ou PNG."; }
    const out = { titre: d.titre, note: d.note, pour: d.pour, photo };
    if (form.id) patch(form.id, out); else add("bon", out, { ring: true });
    close();
  };
  const list = bons(), left = list.filter((b) => !b.utilise), used = list.filter((b) => b.utilise).reverse();
  const grid = (bs) => html`<div class="bons">${bs.map((b) => html`<${Bon} key=${b.id} b=${b} onEdit=${() => setForm(b)} />`)}</div>`;
  return html`<${Head} title="Nos bons" back="#/nous"><button type="button" class="btn" onClick=${() => setForm({})}><${Icon} n="plus" size=${20} />Ajouter</button><//>
    ${!list.length && html`<${Empty}>Recopiez ici vos petits papiers « bon pour… ». Touchez un bon pour le barrer une fois utilisé.<//>`}
    ${left.length > 0 && grid(left)}
    ${used.length > 0 && html`<section class="sec"><h2 style="margin-bottom:12px">${plural(used.length, "bon utilisé", "bons utilisés")}</h2>${grid(used)}</section>`}
    ${form && html`<${Modal} title=${form.id ? "Modifier le bon" : "Nouveau bon"} close=${close}><${Form} save=${save} extra=${form.id && html`<${Del} onDel=${() => { del(form.id); close(); }} />`}>
      <${Field} label="Bon pour" name="titre" maxlength="120" placeholder="Un petit-déj au lit" defaultValue=${form.titre ?? ""} />
      <${Field} as="textarea" label="Détails" name="note" maxlength="600" defaultValue=${form.note ?? ""} />
      <${Field} as="select" label="Qui peut l'utiliser ?" name="pour">${[["deux", "Vous deux"], [session.me, me.nom], ...(you ? [[you.uid, you.nom]] : [])].map(([k, l]) => html`<option value=${k} selected=${k === (form.pour ?? "deux")}>${l}</option>`)}<//>
      <${Field} label=${form.photo ? "Remplacer la photo" : "Photo du papier (facultatif)"} name="fichier" type="file" accept="image/*" /><//><//>`}`;
}
