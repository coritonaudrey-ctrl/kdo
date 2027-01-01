import { add, all, get, now, session, status } from "../store.js";
import { Avatar, duo, Head, html, Icon, plural, toast, trips, useEffect, useState, useTick, de } from "../ui.js";
import { Carte } from "../carte.js";
import { PENSEES } from "../content.js";
import { DAY, dateIn, daysBetween, distanceKm, hm, nextYearly, niceDate, parts, shortDay, sunTimes, tzGap } from "../time.js";
import { today as todayQuestion } from "./question.js";
import { MoodModal } from "./humeur.js";
import { upcoming } from "./agenda.js";
import { pages } from "./nous.js";
import { Bon, mesBons } from "./bons.js";
import { Dare, Joke, Today } from "./jour.js";

/* ---- Météo : Open-Meteo, gardée 30 minutes ---- */
const weather = new Map();
const WMO = (c) => c === 0 ? "ciel clair" : c < 3 ? "éclaircies" : c === 3 ? "couvert" : c < 50 ? "brouillard" : c < 68 ? "pluie" : c < 78 ? "neige" : c < 83 ? "averses" : c < 87 ? "neige" : "orage";
function useWeather(v) {
  const [w, set] = useState(null);
  const k = v && `${v.lat},${v.lon}`;
  useEffect(() => {
    if (!k) return;
    let on = true;
    const load = async () => {
      const old = weather.get(k);
      if (old && Date.now() - old.t < 1_800_000) return set(old);
      try {
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${v.lat}&longitude=${v.lon}&current=temperature_2m,weather_code`);
        const { current } = await r.json();
        const x = { t: Date.now(), text: `${Math.round(current.temperature_2m)} °C, ${WMO(current.weather_code)}` };
        weather.set(k, x);
        if (on) set(x);
      } catch { /* sans météo, l'accueil reste complet */ }
    };
    load();
    const x = setInterval(load, 600_000);
    return () => { on = false; clearInterval(x); };
  }, [k]);
  return w?.text;
}

function Half({ p, self, onMood }) {
  const w = useWeather(p?.ville);
  if (!p) return html`<div class="side"><p class="who"><i></i>Ton amour</p><p class="clock">--:--</p><p class="place">Pas encore ici</p>
    <a class="btn small" href="#/reglages">Envoyer l'invitation</a></div>`;
  const t = now(), { rise, set, noon } = sunTimes(t, p.ville), { hours } = parts(t, p.ville.tz);
  /* Heure ramenée autour du midi solaire, pour les fuseaux décalés. */
  const h = noon + ((((hours - noon + 12) % 24) + 24) % 24) - 12;
  const sun = h > rise && h < set;
  const mood = get(`hum:${dateIn(t, p.ville.tz)}:${p.uid}`);
  const online = self || t - status.partnerSeen < 60_000;
  const foot = mood && (mood.b && mood.b !== "Rien de spécial" ? `Besoin : ${mood.b.toLowerCase()}` : mood.n?.slice(0, 40));
  return html`<div class="side">
    <p class="who"><i class=${online ? "on" : ""}></i>${self ? "Toi" : p.nom}${online && !self && html`<span class="sr"> est en ligne</span>`}</p>
    <p class="clock">${hm(t, p.ville.tz)}</p>
    <p class="place"><i class=${sun ? "sun" : "moon"}></i>${p.ville.nom}${w && html`, ${w}`}</p>
    ${self ? html`<button type="button" class="btn small" onClick=${onMood}>${mood ? html`<span>${mood.e}</span> Changer` : "Mon humeur"}</button>` : html`<p class="mood">${mood ? html`<b>${mood.e}</b> ${foot}` : "Humeur pas encore partagée"}</p>`}</div>`;
}

export function countdown(ms) {
  const m = Math.max(0, Math.floor(ms / 60_000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  return d ? [[d, d > 1 ? "jours" : "jour"], [h, "h"]] : [[h, "h"], [m % 60, "min"]];
}

const HELLO = (h) => (h < 5 ? "Encore debout" : h < 12 ? "Bonjour" : h < 18 ? "Coucou" : h < 23 ? "Bonsoir" : "Douce nuit");

function Count({ tz }) {
  const { current, next } = trips(), t = now();
  if (current) {
    const day = (x) => dateIn(x, tz), n = daysBetween(day(current.arrivee), day(t)) + 1, of = daysBetween(day(current.arrivee), day(current.depart - 1)) + 1;
    return html`<a class="count" href=${`#/voyages/${current.id}`}><span class="huge">${n}</span><span><b>Enfin ensemble</b>Jour ${n} sur ${of} : ${current.titre}, jusqu'au ${shortDay(current.depart - 1, tz).replace(/\.$/, "")}.</span></a>`;
  }
  if (!next) return html`<div class="count"><span class="huge">?</span><span><b>Quand vous revoyez-vous ?</b>Même une date approximative change tout.<br /><a class="btn" style="margin-top:14px" href="#/voyages/nouveau">Prévoir des retrouvailles</a></span></div>`;
  const [[n, u], [m, w]] = countdown(next.arrivee - t);
  return html`<a class="count" href=${`#/voyages/${next.id}`}><span class="huge">${n}</span><span><b>${u === "h" ? (n > 1 ? "heures" : "heure") : u} et ${m} ${w}</b>avant ${next.titre}${next.lieu && !next.titre.includes(next.lieu) ? ` à ${next.lieu}` : ""}, ${shortDay(next.arrivee, tz)}</span></a>`;
}

export function Home() {
  useTick(5000);
  const [mood, setMood] = useState(false);
  const { me, you, tz, cfg } = duo();
  const t = now(), here = dateIn(t, tz);
  const thoughts = all("pensee").filter((p) => dateIn(p.c, tz) === here);
  const got = thoughts.filter((p) => p.by !== session.me).length, sent = thoughts.length - got;
  const send = (e) => { add("pensee", { e }, { ring: true }); navigator.vibrate?.(30); toast(`${e} envoyé${you ? ` à ${you.nom}` : ""}`); };
  const q = todayQuestion();
  const qMine = get(`qj:${q.jour}:${session.me}`), qYours = you && get(`qj:${q.jour}:${you.uid}`);
  const next = upcoming(tz, 3);
  const old = all("souvenir").filter((s) => s.date.slice(5) === here.slice(5) && s.date < here);
  const sealed = all("lettre").filter((l) => l.by !== session.me && !l.ouverte && (!l.des || l.des <= here)).length;
  const tickets = mesBons();
  const together = !!trips().current;
  const gap = you && tzGap(tz, you.ville.tz, t);

  /* Comme sur une vraie carte : la ville la plus à l'ouest est à gauche. */
  const west = you && you.ville.lon < me.ville.lon;
  const mine = html`<${Half} key="moi" p=${me} self onMood=${() => setMood(true)} />`, yours = html`<${Half} key="toi" p=${you} />`;
  const agenda = html`<section class="sec"><h2>${together ? "Au programme" : "À ne pas oublier"}</h2><div class="nexts">
        ${next.map((e) => html`<a class="ev jour ${e.day === here ? "now" : ""}" href="#/agenda" key=${e.id}><span class="date">${+e.day.slice(8)}</span><p><b>${e.titre}</b><br /><span class="soft">${e.day === here ? "Aujourd'hui" : e.quand}</span></p></a>`)}
        ${sealed > 0 && html`<a class="ev" href="#/lettres"><${Icon} n="letter" /><p><b>${plural(sealed, "lettre")} à ouvrir</b><br /><span class="soft">Quand ce sera le bon moment</span></p></a>`}
        ${old.map((s) => html`<a class="ev" href="#/souvenirs"><${Icon} n="photo" /><p><b>${s.titre}</b><br /><span class="soft">Il y a ${plural(+here.slice(0, 4) - +s.date.slice(0, 4), "an")}, jour pour jour</span></p></a>`)}
        ${pages().slice(-3).map((p) => html`<a class="ev" key=${p.id} href=${p.url} target="_blank" rel="noopener noreferrer"><${Icon} n="share" /><p><b>${p.titre}</b><br /><span class="soft">Votre page épinglée</span></p></a>`)}
        ${!next.length && html`<a class="ev" href="#/agenda"><${Icon} n="cal" /><p><b>Caler un appel</b><br /><span class="soft">Voir vos heures libres en commun</span></p></a>`}
      </div></section>`;

  return html`<section class="sky"><h1>${HELLO(parts(t, tz).h)} ${me.nom}</h1>
      <p class="facts">
        ${you && html`<span><b>${distanceKm(me.ville, you.ville).toLocaleString("fr-FR")} km</b> entre vous</span>`}
        ${gap ? html`<span><b>${Math.floor(Math.abs(gap) / 60)} h${Math.abs(gap) % 60 ? ` ${Math.abs(gap) % 60}` : ""}</b> de décalage</span>` : null}
        ${cfg.depuis && html`<span><b>${plural(daysBetween(cfg.depuis, here), "jour")}</b> d'amour</span>`}
        ${cfg.depuis && daysBetween(here, nextYearly(cfg.depuis, here)) < 31 && html`<span>anniversaire le <b>${niceDate(nextYearly(cfg.depuis, here), { day: "numeric", month: "long" })}</b></span>`}
      </p>
      <${Carte} ensemble=${together} /><div class="sides">${west ? [yours, mine] : [mine, yours]}</div></section>
    <${Count} tz=${tz} />
    ${together && agenda}
    <section class="sec card think-card"><div class="sec-head"><h2>Je pense à toi</h2><small>${got || sent ? `Aujourd'hui : ${got} reçue${got > 1 ? "s" : ""}, ${sent} envoyée${sent > 1 ? "s" : ""}` : "Un geste suffit"}</small></div>
      <div class="think">${PENSEES.map((e) => html`<button type="button" onClick=${() => send(e)} aria-label=${`Envoyer ${e}`}>${e}</button>`)}</div></section>

    <div class="sec daily"><${Today} /><${Joke} />
      <a class="card ask" href="#/question"><p class="kick">La question du jour</p>
        <p class="quest">${q.texte}</p>
        <p>${qMine && qYours ? "Vous avez répondu tous les deux : va lire." : qMine ? `En attente de la réponse ${de(you?.nom ?? "ton amour")}.` : qYours ? `${you.nom} a répondu. Réponds pour découvrir sa réponse.` : "Personne n'a encore répondu."}</p></a><${Dare} /></div>
    ${tickets.length > 0 && html`<section class="sec"><div class="sec-head"><h2>Tes bons à utiliser</h2><a href="#/bons">${tickets.length > 2 ? `Voir les ${tickets.length}` : "Tous les bons"}</a></div><div class="bons">${tickets.slice(0, 2).map((b) => html`<${Bon} key=${b.id} b=${b} court />`)}</div></section>`}
    ${!together && agenda}
    ${mood && html`<${MoodModal} close=${() => setMood(false)} />`}`;
}
