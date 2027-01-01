import { add, all, del, get, now, patch, put, rec, session } from "../store.js";
import { amount, Del, duo, Empty, euro, Field, Form, Head, html, Icon, isMine, Modal, Photo, plural, savePhoto, Tabs, toast, trips, useState, de } from "../ui.js";
import { LETTRES, VALISE } from "../content.js";
import { addDays, dateIn, daysBetween, hm, niceDate, shortDay, wallToTime } from "../time.js";

const MENU = [
  ["voyages", "bag", "Retrouvailles", "Dates, trajets, budget, valise"],
  ["souvenirs", "photo", "Souvenirs", "Votre histoire en photos"],
  ["lettres", "letter", "Lettres « ouvre quand… »", "À écrire maintenant, à lire au bon moment"],
  ["bons", "ticket", "Nos bons", "Vos « bon pour… », à barrer une fois utilisés"],
  ["listes", "list", "Listes", "Envies, films, lieux, idées de cadeaux"],
  ["pages", "eye", "Nos pages", "Vos autres pages à deux, à portée de main"],
  ["jardin", "flower", "Votre jardin", "Une fleur par jour partagé"],
  ["humeurs", "smile", "Humeurs", "Comment vous allez, jour après jour"],
  ["reglages", "gear", "Réglages", "Profil, invitation, notifications, données"],
];
export function Nous() {
  const { me, you } = duo();
  return html`<${Head} title=${you ? `${me.nom} et ${you.nom}` : "Nous"} /><nav class="menu" aria-label="Rubriques">${MENU.map(([h, i, t, d]) => html`<a href=${`#/${h}`}><${Icon} n=${i} size=${28} /><div><h2>${t}</h2><p>${d}</p></div></a>`)}</nav>`;
}

/* ---- Souvenirs ---- */
function MemoForm({ m, close }) {
  const { tz } = duo();
  const save = async (d) => {
    if (!d.titre) return "Donne un titre à ce souvenir.";
    if (!d.date) return "Choisis une date.";
    let photo = m?.photo ?? null;
    try { photo = (await savePhoto(d.fichier)) ?? photo; } catch { return "Cette image n'a pas pu être lue. Essaie en JPEG ou PNG."; }
    const out = { titre: d.titre, date: d.date, lieu: d.lieu, texte: d.texte, photo };
    if (m) patch(m.id, out); else add("souvenir", out, { ring: true });
    close();
  };
  return html`<${Modal} title=${m ? "Modifier le souvenir" : "Nouveau souvenir"} close=${close}><${Form} save=${save} extra=${m && html`<${Del} onDel=${() => { del(m.id); close(); }} />`}>
    <${Field} label="Titre" name="titre" maxlength="120" defaultValue=${m?.titre ?? ""} />
    <${Field} label=${m?.photo ? "Remplacer la photo" : "Photo"} name="fichier" type="file" accept="image/*" />
    <div class="pair"><${Field} label="Date" name="date" type="date" defaultValue=${m?.date ?? dateIn(now(), tz)} /><${Field} label="Lieu" name="lieu" maxlength="80" defaultValue=${m?.lieu ?? ""} /></div>
    <${Field} as="textarea" label="Ce que tu veux retenir" name="texte" maxlength="3000" defaultValue=${m?.texte ?? ""} /><//><//>`;
}
export function Souvenirs() {
  const [form, setForm] = useState(null);
  const list = all("souvenir").slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.c - a.c));
  let year;
  const groups = [];
  for (const m of list) { const y = m.date.slice(0, 4); if (y !== year) groups.push([year = y, []]); groups.at(-1)[1].push(m); }
  return html`<${Head} title="Souvenirs" back="#/nous"><button type="button" class="btn" onClick=${() => setForm({})}><${Icon} n="plus" size=${20} />Ajouter</button><//>
    ${!list.length && html`<${Empty}>Commencez par le premier : le jour de votre rencontre.<//>`}
    ${groups.map(([y, ms]) => html`<section class="sec" key=${y}><h2 style="margin-bottom:10px">${y}</h2><div class="album">${ms.map((m) => html`<article class="memo" key=${m.id}>
      ${m.photo && html`<${Photo} id=${m.photo} alt=${m.titre} zoom />`}<div class="memo-in"><div class="row"><h3 class="grow">${m.titre}</h3><button type="button" class="ibtn" aria-label=${`Modifier ${m.titre}`} onClick=${() => setForm({ m })}><${Icon} n="edit" size=${19} /></button></div>
      <small>${niceDate(m.date, { day: "numeric", month: "long" })}${m.lieu && `, ${m.lieu}`}</small>${m.texte && html`<p class="pre" style="margin-top:8px">${m.texte}</p>`}</div></article>`)}</div></section>`)}
    ${form && html`<${MemoForm} ...${form} close=${() => setForm(null)} />`}`;
}

/* ---- Lettres ---- */
export function Lettres() {
  const { you, tz, slotOf } = duo();
  const [write, setWrite] = useState(false);
  const [read, setRead] = useState(null);
  const [tab, setTab] = useState("recues");
  const here = dateIn(now(), tz);
  const got = all("lettre").filter((l) => !isMine(l)), sent = all("lettre").filter(isMine);
  const open = (l) => {
    if (!l.ouverte) {
      if (!confirm(`« Ouvre quand ${l.quand} ». C'est le bon moment ? Une lettre ne se décachette qu'une fois.`)) return;
      patch(l.id, { ouverte: now() }, { ring: true });
    }
    setRead(l.id);
  };
  const r = read && get(read);
  const save = (d) => {
    if (!d.quand) return "Complète « Ouvre quand… ».";
    if (!d.texte) return "Écris ta lettre.";
    add("lettre", { quand: d.quand, texte: d.texte, des: d.des || null }, { ring: true });
    setWrite(false); setTab("envoyees");
  };
  const list = tab === "recues" ? got : sent;
  return html`<${Head} title="Lettres" back="#/nous"><button type="button" class="btn" onClick=${() => setWrite(true)}><${Icon} n="plus" size=${20} />Écrire</button><//>
    <${Tabs} label="Lettres" value=${tab} onChange=${setTab} items=${[["recues", `Reçues (${got.length})`], ["envoyees", `Envoyées (${sent.length})`]]} />
    <div class="stack" style="margin-top:14px">${list.slice().reverse().map((l) => {
      const locked = tab === "recues" && l.des && l.des > here && !l.ouverte;
      const state = l.ouverte ? `Ouverte le ${shortDay(l.ouverte, tz)}` : locked ? `Scellée jusqu'au ${niceDate(l.des)}` : tab === "recues" ? "Cachetée" : `Pas encore ouverte${l.des ? `, scellée jusqu'au ${niceDate(l.des)}` : ""}`;
      return html`<button type="button" class="letter p-${slotOf(l.by)}" key=${l.id} disabled=${locked} onClick=${() => (tab === "recues" ? open(l) : setRead(l.id))}><${Icon} n=${locked ? "lock" : "letter"} size=${28} /><p class="grow"><b>Ouvre quand ${l.quand}</b><br /><span class="soft">${state}</span></p></button>`;
    })}
    ${!list.length && html`<${Empty}>${tab === "recues" ? `Aucune lettre ${de(you?.nom ?? "ton amour")} pour l'instant.` : "Écris une lettre pour un soir difficile, un anniversaire, un long trajet. Elle attendra le bon moment."}<//>`}</div>
    ${r && html`<${Modal} title=${`Ouvre quand ${r.quand}`} close=${() => setRead(null)}><p class="letter-text">${r.texte}</p>${tab === "envoyees" && html`<${Del} label="Reprendre cette lettre" ask="Supprimer cette lettre ?" onDel=${() => { del(read); setRead(null); }} />`}<//>`}
    ${write && html`<${Modal} title="Nouvelle lettre" close=${() => setWrite(false)}><${Form} save=${save} submit="Cacheter">
      <${Field} label="Ouvre quand…" name="quand" maxlength="80" list="quand" placeholder="je te manque" /><datalist id="quand">${LETTRES.map((x) => html`<option value=${x}></option>`)}</datalist>
      <${Field} as="textarea" label="Ta lettre" name="texte" rows="9" maxlength="12000" />
      <${Field} label="Pas avant le (facultatif)" name="des" type="date" min=${addDays(here, 1)} /><//><//>`}`;
}

/* ---- Listes ---- */
const LISTES = { envies: ["Envies", "Voir une aurore boréale"], films: ["Films et séries", "Le Fabuleux Destin d'Amélie Poulain"], lieux: ["Lieux", "Ce petit resto à Lisbonne"], cadeaux: ["Idées cadeaux", "Le livre dont tu parlais"] };
export function Listes() {
  const { you } = duo();
  const [tab, setTab] = useState("envies");
  const [text, setText] = useState("");
  const mine = all("item").filter((x) => x.liste === tab && (tab !== "cadeaux" || isMine(x)));
  const list = [...mine.filter((x) => !x.fait), ...mine.filter((x) => x.fait)], left = mine.filter((x) => !x.fait);
  const push = (e) => { e.preventDefault(); if (text.trim()) { add("item", { liste: tab, texte: text.trim(), fait: false }); setText(""); } };
  return html`<${Head} title="Listes" back="#/nous" />
    <${Tabs} label="Liste" value=${tab} onChange=${setTab} items=${Object.entries(LISTES).map(([k, v]) => [k, v[0]])} />
    <div class="stack" style="margin-top:14px">${tab === "cadeaux" && html`<p class="soft">Cette liste ne s'affiche que chez toi, pas chez ${you?.nom ?? "ton amour"}.</p>`}
      <form class="quick" onSubmit=${push}><input class="bare" aria-label="Ajouter à la liste" maxlength="200" placeholder=${LISTES[tab][1]} value=${text} onInput=${(e) => setText(e.target.value)} /><button class="btn">Ajouter</button></form>
      <ul class="stack" style="gap:8px">${list.map((x) => html`<li class="todo ${x.fait ? "done" : ""}" key=${x.id}><label><input type="checkbox" checked=${x.fait} onChange=${() => patch(x.id, { fait: !x.fait })} /><span>${x.texte}</span></label><button type="button" class="ibtn" aria-label=${`Supprimer ${x.texte}`} onClick=${() => del(x.id)}><${Icon} n="x" size=${19} /></button></li>`)}</ul>
      ${left.length > 1 && html`<div><button type="button" class="btn quiet" onClick=${() => toast(`Le sort a choisi : ${left[Math.floor(Math.random() * left.length)].texte}`)}><${Icon} n="dice" />Tirer au sort</button></div>`}
      ${mine.some((x) => x.fait) && html`<p class="soft">${plural(mine.length - left.length, "case cochée", "cases cochées")} sur ${mine.length}.</p>`}</div>`;
}

/* ---- Pages web épinglées ---- */
/* Le lien peut venir de l'autre ou de l'adresse : seul https est accepté, à l'écriture comme à l'affichage. */
export function safeUrl(text) {
  try { const u = new URL(text); return u.protocol === "https:" ? u.href : null; } catch { return null; }
}
export const pages = () => all("page").filter((p) => safeUrl(p.url));
/* #/pages/ajouter/<titre>/<adresse> : une page peut proposer de s'épingler elle-même. */
export function Pages({ arg, more = [] }) {
  const offered = arg === "ajouter" && safeUrl(more[1]) ? { titre: more[0].slice(0, 80), url: safeUrl(more[1]) } : null;
  const list = pages(), known = offered && list.some((p) => p.url === offered.url);
  const [form, setForm] = useState(offered && !known ? offered : null);
  const close = () => { setForm(null); if (arg) location.hash = "#/pages"; };
  const save = (d) => {
    const url = safeUrl(d.url);
    if (!d.titre) return "Donne un nom à cette page.";
    if (!url) return "Colle une adresse complète, qui commence par https://";
    if (!list.some((p) => p.url === url)) add("page", { titre: d.titre, url }, { ring: true });
    toast("Page épinglée, aussi sur l'accueil"); close();
  };
  return html`<${Head} title="Nos pages" back="#/nous"><button type="button" class="btn" onClick=${() => setForm({ titre: "", url: "" })}><${Icon} n="plus" size=${20} />Ajouter</button><//>
    <div class="stack">${list.map((p) => html`<div class="row" key=${p.id}><a class="ev grow" href=${p.url} target="_blank" rel="noopener noreferrer"><${Icon} n="share" /><p class="grow"><b>${p.titre}</b><br /><span class="soft">${new URL(p.url).hostname}</span></p></a><button type="button" class="ibtn" aria-label=${`Retirer ${p.titre}`} onClick=${() => confirm("Retirer cette page pour vous deux ? La page elle-même ne sera pas supprimée.") && del(p.id)}><${Icon} n="x" size=${19} /></button></div>`)}
      ${!list.length && html`<${Empty}>Épinglez ici une page que vous avez créée, un album partagé, une playlist.<//>`}</div>
    ${form && html`<${Modal} title="Épingler une page" close=${close}><${Form} save=${save} submit="Épingler"><${Field} label="Nom" name="titre" maxlength="80" defaultValue=${form.titre} /><${Field} label="Adresse" name="url" type="url" inputmode="url" placeholder="https://" defaultValue=${form.url} hint="L'autre la verra aussi. Il faut parfois lui en donner l'accès sur le site d'origine." /><//><//>`}`;
}

/* ---- Retrouvailles ---- */
function TripForm({ v, close, done }) {
  const { tz } = duo();
  const save = (d) => {
    if (!d.titre) return "Donne un nom à ces retrouvailles.";
    if (!d.debut || !d.fin) return "Indique les deux dates.";
    const arrivee = wallToTime(d.debut, d.h1 || "12:00", tz), depart = wallToTime(d.fin, d.h2 || "18:00", tz);
    if (depart <= arrivee) return "Le départ doit être après l'arrivée.";
    const out = { titre: d.titre, lieu: d.lieu, arrivee, depart, trajet: d.trajet, note: d.note, budget: d.budget ? amount(d.budget) : null };
    if (d.budget && !out.budget) return "Le budget doit être un nombre.";
    if (v) { patch(v.id, out); close(); return; }
    const id = add("trip", out, { ring: true });
    VALISE.forEach((texte) => add("val", { trip: id, texte, pour: session.me, fait: false }));
    done(id);
  };
  return html`<${Modal} title=${v ? "Modifier" : "Nouvelles retrouvailles"} close=${close}><${Form} save=${save}>
    <${Field} label="Nom" name="titre" maxlength="100" placeholder="Week-end à Lisbonne" defaultValue=${v?.titre ?? ""} />
    <${Field} label="Lieu" name="lieu" maxlength="80" defaultValue=${v?.lieu ?? ""} />
    <div class="pair"><${Field} label="Vous vous retrouvez le" name="debut" type="date" defaultValue=${v ? dateIn(v.arrivee, tz) : ""} /><${Field} label="à" name="h1" type="time" defaultValue=${v ? hm(v.arrivee, tz) : "12:00"} /></div>
    <div class="pair"><${Field} label="Vous vous quittez le" name="fin" type="date" defaultValue=${v ? dateIn(v.depart, tz) : ""} /><${Field} label="à" name="h2" type="time" defaultValue=${v ? hm(v.depart, tz) : "18:00"} /></div>
    <small>Heures de ${duo().me.ville.nom}, ta ville.</small>
    <${Field} label="Trajet" name="trajet" maxlength="300" placeholder="Train 6607, voiture 4" defaultValue=${v?.trajet ?? ""} />
    <${Field} label="Budget à réunir (facultatif)" name="budget" inputmode="decimal" defaultValue=${v?.budget ?? ""} />
    <${Field} as="textarea" label="Notes" name="note" rows="3" maxlength="3000" defaultValue=${v?.note ?? ""} /><//><//>`;
}
export function Voyages({ arg }) {
  const { tz } = duo();
  const [form, setForm] = useState(arg === "nouveau");
  if (arg && arg !== "nouveau" && rec(arg)) return html`<${Voyage} id=${arg} key=${arg} />`;
  const { list } = trips(), t = now();
  const soon = list.filter((v) => v.depart > t), past = list.filter((v) => v.depart <= t).reverse();
  const nights = past.reduce((n, v) => n + daysBetween(dateIn(v.arrivee, tz), dateIn(v.depart, tz)), 0);
  const line = (v) => html`<a class="ev" key=${v.id} href=${`#/voyages/${v.id}`}><p class="date">${dateIn(v.arrivee, tz).slice(8)}<small>${niceDate(dateIn(v.arrivee, tz), { month: "short" })}</small></p><p class="grow"><b>${v.titre}</b><br /><span class="soft">${v.lieu ? `${v.lieu}, ` : ""}jusqu'au ${shortDay(v.depart, tz)}</span></p><${Icon} n="next" /></a>`;
  return html`<${Head} title="Retrouvailles" back="#/nous"><button type="button" class="btn" onClick=${() => setForm(true)}><${Icon} n="plus" size=${20} />Prévoir</button><//>
    <div class="stack">${soon.map(line)}${!soon.length && html`<${Empty}>Pas encore de date. Prévois-en une et le compte à rebours démarre sur l'accueil.<//>`}</div>
    ${past.length > 0 && html`<section class="sec stack"><h2>Déjà vécues</h2><p class="soft">${plural(past.length, "fois ensemble", "fois ensemble")}, ${plural(nights, "nuit")}.</p>${past.map(line)}</section>`}
    ${form && html`<${TripForm} close=${() => setForm(false)} done=${(id) => { location.hash = `#/voyages/${id}`; }} />`}`;
}

/* Équilibre : chaque dépense est partagée en deux, positif si l'autre me doit de l'argent. */
export const balance = (deps, me) => Math.round(deps.reduce((s, d) => s + (d.by === me ? d.montant : -d.montant) * 50, 0)) / 100;

function Money({ type, trip, label, place }) {
  const [err, setErr] = useState("");
  const go = (e) => {
    e.preventDefault();
    const f = e.target, montant = amount(f.montant.value);
    if (!montant) return setErr("Entre un montant, par exemple 42,50.");
    add(type, { trip, montant, texte: f.texte?.value.trim() ?? "" }); f.reset(); setErr("");
  };
  return html`<form class="stack" style="gap:6px" onSubmit=${go}><div class="quick">${place && html`<input class="bare" name="texte" aria-label="Quoi" placeholder=${place} maxlength="100" />`}<input class="bare" name="montant" aria-label="Montant" inputmode="decimal" placeholder="Montant" style=${place ? "flex:0 0 100px" : ""} /><button class="btn quiet">${label}</button></div>${err && html`<p class="error" role="alert">${err}</p>`}</form>`;
}
function Voyage({ id }) {
  const { you, tz, name } = duo();
  const [edit, setEdit] = useState(false);
  const v = { ...get(id), id }, of = (t) => all(t).filter((x) => x.trip === id);
  const deps = of("dep"), epg = of("epg"), val = of("val").filter((x) => x.pour === session.me), theirs = of("val").filter((x) => x.pour !== session.me);
  const saved = epg.reduce((s, x) => s + x.montant, 0), spent = deps.reduce((s, x) => s + x.montant, 0), bal = balance(deps, session.me);
  const [item, setItem] = useState("");
  const remove = () => { ["dep", "epg", "val"].forEach((t) => of(t).forEach((x) => del(x.id))); del(id); location.hash = "#/voyages"; };
  const money = (x) => html`<li class="row" key=${x.id}><p class="grow">${x.texte || "Versement"} <small>${name(x.by)}</small></p><b class="num">${euro(x.montant)}</b><button type="button" class="ibtn" aria-label="Supprimer la ligne" onClick=${() => del(x.id)}><${Icon} n="x" size=${18} /></button></li>`;
  return html`<${Head} title=${v.titre} back="#/voyages"><button type="button" class="ibtn" aria-label="Modifier" onClick=${() => setEdit(true)}><${Icon} n="edit" /></button><//>
    <div class="cols"><div class="stack"><section class="card stack"><p><b>${v.lieu || "Lieu à décider"}</b></p>
          <p>Du ${shortDay(v.arrivee, tz)} à ${hm(v.arrivee, tz)}<br />au ${shortDay(v.depart, tz)} à ${hm(v.depart, tz)}</p>
          ${v.trajet && html`<p><span class="soft">Trajet :</span> ${v.trajet}</p>`}${v.note && html`<p class="pre">${v.note}</p>`}</section>
        <section class="card stack"><h2>Ma valise</h2><p class="soft">${val.length ? `${val.filter((x) => x.fait).length} sur ${val.length} dans la valise` : "Rien de listé pour l'instant"}${theirs.length && you ? `. ${you.nom} : ${theirs.filter((x) => x.fait).length} sur ${theirs.length}` : ""}</p>
          <ul>${val.map((x) => html`<li class="todo ${x.fait ? "done" : ""}" style="padding-left:0" key=${x.id}><label><input type="checkbox" checked=${x.fait} onChange=${() => patch(x.id, { fait: !x.fait })} /><span>${x.texte}</span></label><button type="button" class="ibtn" aria-label=${`Retirer ${x.texte}`} onClick=${() => del(x.id)}><${Icon} n="x" size=${18} /></button></li>`)}</ul>
          <form class="quick" onSubmit=${(e) => { e.preventDefault(); if (item.trim()) { add("val", { trip: id, texte: item.trim(), pour: session.me, fait: false }); setItem(""); } }}><input class="bare" aria-label="Ajouter à la valise" placeholder="Pull préféré" maxlength="100" value=${item} onInput=${(e) => setItem(e.target.value)} /><button class="btn quiet">Ajouter</button></form>
          ${!val.length && html`<button type="button" class="link" onClick=${() => VALISE.forEach((texte) => add("val", { trip: id, texte, pour: session.me, fait: false }))}>Partir de la liste type</button>`}</section></div>
      <div class="stack"><section class="card stack"><h2>Cagnotte</h2><p><b class="num">${euro(saved)}</b>${v.budget ? ` sur ${euro(v.budget)}` : ""}</p>
          ${v.budget && html`<div class="bar" role="progressbar" aria-label="Cagnotte" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.min(100, Math.round((saved / v.budget) * 100))}><i style=${{ width: `${Math.min(100, (saved / v.budget) * 100)}%` }}></i></div>`}
          <ul>${epg.map(money)}</ul><${Money} type="epg" trip=${id} label="Mettre de côté" /><small>Un simple suivi : aucun argent ne circule dans l'application.</small></section>
        <section class="card stack"><h2>Dépenses partagées</h2>${deps.length ? html`<p>Total ${euro(spent)}. <b>${Math.abs(bal) < 0.01 ? "Vous êtes quittes." : bal > 0 ? `${you?.nom ?? "Ton amour"} te doit ${euro(bal)}.` : `Tu dois ${euro(-bal)} à ${you?.nom ?? "ton amour"}.`}</b></p><ul>${deps.map(money)}</ul>` : html`<p class="soft">Note ce que tu as payé pour vous deux, la moitié est comptée à l'autre.</p>`}
          <${Money} type="dep" trip=${id} label="J'ai payé" place="Billets" /></section>
        <div><${Del} label="Supprimer ces retrouvailles" onDel=${remove} /></div></div></div>
    ${edit && html`<${TripForm} v=${v} close=${() => setEdit(false)} />`}`;
}
