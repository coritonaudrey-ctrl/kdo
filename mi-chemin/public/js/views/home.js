import { add, all, get, now, session, status } from "../store.js";
import { Avatar, duo, Head, html, Icon, plural, toast, trips, useEffect, useState, useTick, de } from "../ui.js";
import { PENSEES } from "../content.js";
import { DAY, dateIn, daysBetween, distanceKm, hm, nextYearly, niceDate, parts, shortDay, sunTimes, tzGap } from "../time.js";
import { today as todayQuestion } from "./question.js";
import { MoodModal } from "./humeur.js";
import { upcoming } from "./agenda.js";
import { pages } from "./nous.js";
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
  if (!p) return html`<div class="half nuit"><p class="who"><i></i>Ton amour</p><p class="clock">--:--</p><p class="place">Pas encore ici</p>
    <div class="foot"><a href="#/reglages" style="color:#fff">Envoyer l'invitation</a></div></div>`;
  const t = now(), { rise, set, noon } = sunTimes(t, p.ville), { hours } = parts(t, p.ville.tz);
  /* Heure ramenée autour du midi solaire, pour les fuseaux décalés. */
  const h = noon + ((((hours - noon + 12) % 24) + 24) % 24) - 12;
  const sun = h > rise && h < set;
  const phase = Math.min(Math.abs(h - rise), Math.abs(h - set)) < 0.8 ? "aube" : sun ? "jour" : "nuit";
  const nightLen = Math.max(0.5, 24 - (set - rise));
  const k = sun ? (h - rise) / (set - rise) : ((h >= set ? h - set : h + 24 - set)) / nightLen;
  const mood = get(`hum:${dateIn(t, p.ville.tz)}:${p.uid}`);
  const online = self || t - status.partnerSeen < 60_000;
  const foot = mood ? html`<b>${mood.e}</b><span>${mood.b && mood.b !== "Rien de spécial" ? `Besoin : ${mood.b.toLowerCase()}` : mood.n?.slice(0, 40) || ""}</span>` : null;
  return html`<div class="half ${phase}">
    <p class="who"><i class=${online ? "on" : ""}></i>${self ? "Toi" : p.nom}${online && !self && html`<span class="sr"> est en ligne</span>`}</p>
    <p class="clock">${hm(t, p.ville.tz)}</p>
    <p class="place">${p.ville.nom}${w && html`<br />${w}`}</p>
    <span class="orb ${sun ? "" : "moon"}" style=${{ left: `${12 + 76 * k}%`, top: `${236 - 62 * Math.sin(Math.PI * k)}px` }}></span>
    <div class="foot">${self ? html`<button type="button" class="btn small" style="background:#fff;color:#0c1030" onClick=${onMood}>${mood ? html`<span>${mood.e}</span> Changer` : "Mon humeur"}</button>` : foot ?? html`<span>Humeur pas encore partagée</span>`}</div></div>`;
}

export function countdown(ms) {
  const m = Math.max(0, Math.floor(ms / 60_000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  return d ? [[d, d > 1 ? "jours" : "jour"], [h, "h"]] : [[h, "h"], [m % 60, "min"]];
}

const Heart = ({ children }) => html`<div class="heart"><svg viewBox="0 0 200 180" aria-hidden="true"><path d="M100 174C38 130 6 96 6 56 6 27 28 7 55 7c19 0 35 10 45 27C110 17 126 7 145 7c27 0 49 20 49 49 0 40-32 74-94 118z" /><path class="shine" d="M27 57c0-17 11-29 26-30" /></svg><p>${children}</p></div>`;
const HELLO = (h) => (h < 5 ? "Encore debout" : h < 12 ? "Bonjour" : h < 18 ? "Coucou" : h < 23 ? "Bonsoir" : "Douce nuit");

function Count({ tz }) {
  const { current, next } = trips();
  if (current) return html`<div class="count"><${Heart}><span class="word">Enfin<br />ensemble</span><//><p>${current.titre}, jusqu'au ${shortDay(current.depart - 1, tz)}. Posez les téléphones.</p></div>`;
  if (!next) return html`<div class="count"><${Heart}><span class="word">À<br />bientôt</span><//><p>Quand vous revoyez-vous ? Même une date approximative change tout.</p><a class="btn" style="margin-top:12px" href="#/voyages/nouveau">Prévoir des retrouvailles</a></div>`;
  return html`<a class="count" style="display:block;color:inherit;text-decoration:none" href=${`#/voyages/${next.id}`}>
    <${Heart}>${countdown(next.arrivee - now()).map(([n, u], i) => html`<span class=${i ? "small" : "big"}>${n} ${u}</span>`)}<//>
    <p>avant <b>${next.titre}</b>${next.lieu && !next.titre.includes(next.lieu) && ` à ${next.lieu}`}, ${shortDay(next.arrivee, tz)}</p></a>`;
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
  const gap = you && tzGap(tz, you.ville.tz, t);

  return html`<h1 class="hello">${HELLO(parts(t, tz).h)} ${me.nom}</h1><section class="sky">
      <${Half} p=${me} self onMood=${() => setMood(true)} /><${Half} p=${you} /></section>
    <${Count} tz=${tz} />
    <p class="facts">
      ${you && html`<span><b>${distanceKm(me.ville, you.ville).toLocaleString("fr-FR")} km</b> entre vous</span>`}
      ${gap ? html`<span><b>${Math.floor(Math.abs(gap) / 60)} h${Math.abs(gap) % 60 ? ` ${Math.abs(gap) % 60}` : ""}</b> de décalage</span>` : null}
      ${cfg.depuis && html`<span><b>${plural(daysBetween(cfg.depuis, here), "jour")}</b> d'amour</span>`}
      ${cfg.depuis && daysBetween(here, nextYearly(cfg.depuis, here)) < 31 && html`<span>anniversaire le <b>${niceDate(nextYearly(cfg.depuis, here), { day: "numeric", month: "long" })}</b></span>`}
    </p>

    <section class="sec card think-card"><div class="sec-head"><h2>Je pense à toi</h2><small>${got || sent ? `Aujourd'hui : ${got} reçue${got > 1 ? "s" : ""}, ${sent} envoyée${sent > 1 ? "s" : ""}` : "Un geste suffit"}</small></div>
      <div class="think">${PENSEES.map((e) => html`<button type="button" onClick=${() => send(e)} aria-label=${`Envoyer ${e}`}>${e}</button>`)}</div></section>

    <div class="sec daily"><${Today} /><${Joke} />
      <a class="card ask" href="#/question"><p class="kick">La question du jour</p>
        <p class="quest">${q.texte}</p>
        <p>${qMine && qYours ? "Vous avez répondu tous les deux : va lire." : qMine ? `En attente de la réponse ${de(you?.nom ?? "ton amour")}.` : qYours ? `${you.nom} a répondu. Réponds pour découvrir sa réponse.` : "Personne n'a encore répondu."}</p></a><${Dare} /></div>
    <section class="sec"><h2 style="margin-bottom:10px">À ne pas oublier</h2>
      <div class="nexts">
        ${sealed > 0 && html`<a class="ev" href="#/lettres"><${Icon} n="letter" /><p><b>${plural(sealed, "lettre")} à ouvrir</b><br /><span class="soft">Quand ce sera le bon moment</span></p></a>`}
        ${old.map((s) => html`<a class="ev" href="#/souvenirs"><${Icon} n="photo" /><p><b>${s.titre}</b><br /><span class="soft">Il y a ${plural(+here.slice(0, 4) - +s.date.slice(0, 4), "an")}, jour pour jour</span></p></a>`)}
        ${next.map((e) => html`<a class="ev" href="#/agenda"><${Icon} n="cal" /><p><b>${e.titre}</b><br /><span class="soft">${e.quand}</span></p></a>`)}
        ${pages().slice(-3).map((p) => html`<a class="ev" key=${p.id} href=${p.url} target="_blank" rel="noopener noreferrer"><${Icon} n="share" /><p><b>${p.titre}</b><br /><span class="soft">Votre page épinglée</span></p></a>`)}
        ${!next.length && html`<a class="ev" href="#/agenda"><${Icon} n="cal" /><p><b>Caler un appel</b><br /><span class="soft">Voir vos heures libres en commun</span></p></a>`}
      </div></section>
    ${mood && html`<${MoodModal} close=${() => setMood(false)} />`}`;
}
