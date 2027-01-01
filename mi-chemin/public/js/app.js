import { abandon, get, local, now, onArrival, pending, session, start, status, useStore } from "./store.js";
import { duo, html, Icon, render, toast, Toasts, useEffect, useState } from "./ui.js";
import { Home } from "./views/home.js";
import { Chat, unread } from "./views/chat.js";
import { Question } from "./views/question.js";
import { Cine, Defis, Dessin, Ensemble, Preferes, Puissance4, Qui } from "./views/ensemble.js";
import { Agenda } from "./views/agenda.js";
import { Lettres, Listes, Nous, Pages, Souvenirs, Voyages } from "./views/nous.js";
import { Humeurs } from "./views/humeur.js";
import { Reglages } from "./views/reglages.js";
import { Arrivee } from "./views/arrivee.js";
import { Jardin } from "./views/jour.js";
import { Bons } from "./views/bons.js";
import { Call } from "./views/call.js";

const ROUTES = {
  "": [Home, ""], messages: [Chat, "messages"], agenda: [Agenda, "agenda"],
  ensemble: [Ensemble, "ensemble"], question: [Question, "ensemble"], cine: [Cine, "ensemble"], dessin: [Dessin, "ensemble"],
  puissance4: [Puissance4, "ensemble"], preferes: [Preferes, "ensemble"], qui: [Qui, "ensemble"], defis: [Defis, "ensemble"],
  nous: [Nous, "nous"], voyages: [Voyages, "nous"], souvenirs: [Souvenirs, "nous"], lettres: [Lettres, "nous"],
  listes: [Listes, "nous"], humeurs: [Humeurs, "nous"], pages: [Pages, "nous"], jardin: [Jardin, "nous"], bons: [Bons, "nous"], reglages: [Reglages, "nous"],
};
const NAV = [["", "home", "Accueil"], ["messages", "chat", "Messages"], ["ensemble", "play", "Ensemble"], ["agenda", "cal", "Agenda"], ["nous", "duo", "Nous"]];
const route = () => location.hash.replace(/^#\/?/, "").split("/").map((x) => { try { return decodeURIComponent(x); } catch { return x; } });

/* ---- Ce qui arrive de l'autre ---- */
const ARRIVE = {
  msg: (r, n) => [r.d.genre === "photo" ? `${n} t'envoie une photo` : r.d.genre === "voix" ? `${n} t'envoie un vocal` : `${n} : ${r.d.texte.slice(0, 90)}`, "messages"],
  hum: (r, n) => [`${n} a partagé son humeur : ${r.d.e}`, ""],
  qj: (r, n) => [`${n} a répondu à la question du jour`, "question"],
  trip: (r, n) => [`Retrouvailles : ${r.d.titre}`, "voyages"],
  lettre: (r, n) => [`${n} t'a écrit une lettre`, "lettres"],
  souvenir: (r, n) => [`${n} a ajouté un souvenir`, "souvenirs"],
  ev: (r, n) => [`Dans l'agenda : ${r.d.titre}`, "agenda"],
  p4: (r, n) => [`À toi de jouer au puissance 4`, "puissance4"],
  rb: (r, n) => [`${n} a lu la blague du jour : ${r.d.e}`, ""],
  df: (r, n) => [`${n} a relevé le défi du jour`, ""],
  page: (r, n) => [`${n} a épinglé une page : ${r.d.titre}`, "pages"],
  bon: (r, n) => [r.d.utilise ? `${n} a utilisé un bon : ${r.d.titre}` : `Nouveau bon : ${r.d.titre}`, "bons"],
  moi: (r, n) => [`${n} est là`, ""],
};
function Arrivals() {
  const [hearts, setHearts] = useState([]);
  useEffect(() => {
    let batch = [], timer;
    const show = () => {
      const news = batch; batch = [];
      const thoughts = news.filter((r) => r.t === "pensee");
      const n = duo().you?.nom ?? "Ton amour", here = route()[0];
      if (thoughts.length) {
        navigator.vibrate?.([60, 60, 60]);
        const e = thoughts.slice(-6).map((r) => r.d.e);
        setHearts(Array.from({ length: 22 }, (_, i) => ({ k: Math.random(), e: e[i % e.length], x: Math.random() * 92, s: 1.4 + Math.random() * 2, d: Math.random() * 0.9, r: Math.random() * 60 - 30 })));
        setTimeout(() => setHearts([]), 4600);
        toast(thoughts.length > 1 ? `${n} a pensé à toi ${thoughts.length} fois` : `${n} pense à toi ${e[0]}`);
      }
      const rest = news.filter((r) => ARRIVE[r.t] && !r.x && r.at - (r.d.utilise ?? r.d.c) < 5000 && ARRIVE[r.t](r, n)[1] !== here);
      if (rest.length === 1) { const [text, to] = ARRIVE[rest[0].t](rest[0], n); toast(text, `#/${to}`); }
      else if (rest.length > 1) toast(`${rest.length} nouveautés de ${n}`, rest.every((r) => r.t === "msg") ? "#/messages" : "#/");
    };
    const off = onArrival((r) => { batch.push(r); clearTimeout(timer); timer = setTimeout(show, 250); });
    return () => { off(); clearTimeout(timer); };
  }, []);
  return html`<div class="float" aria-hidden="true">${hearts.map((h) => html`<span key=${h.k} style=${`left:${h.x}%;font-size:${h.s}rem;animation-delay:${h.d}s;--r:${h.r}deg`}>${h.e}</span>`)}</div>`;
}

function App() {
  useStore();
  const [[page, arg, ...more], setRoute] = useState(route());
  const [ready, setReady] = useState(!!session?.ready);
  useEffect(() => {
    const go = () => { setRoute(route()); scrollTo(0, 0); };
    addEventListener("hashchange", go);
    return () => removeEventListener("hashchange", go);
  }, []);
  const theme = session ? local("theme") ?? "auto" : "auto";
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const news = ready && session ? unread() : 0;
  useEffect(() => { document.title = news ? `(${news}) Mi-chemin` : "Mi-chemin"; navigator.setAppBadge?.(news).catch(() => {}); }, [news]);

  if (!ready || !session) return html`<${Arrivee} done=${() => { setReady(true); setRoute(route()); }} /><${Toasts} />`;
  if (!get(`moi:${session.me}`)) return html`<main><p class="banner" role="status">${status.tried && !status.online ? "Serveur injoignable. Vérifie ta connexion." : status.tried ? "Cet espace a été effacé, ou ne contient plus ton profil." : "Ouverture de votre espace…"}</p></main>`;
  const [View, tab] = ROUTES[page] ?? ROUTES[""];
  return html`<div class="app"><nav class="nav" aria-label="Principal"><a class="brand" href="#/">Mi-chemin</a>
      ${NAV.map(([h, i, l]) => html`<a href=${`#/${h}`} aria-current=${tab === h ? "page" : null}><${Icon} n=${i} size=${24} />${l}${h === "messages" && news > 0 && html`<span class="badge">${news > 99 ? "99+" : news}<span class="sr"> non lus</span></span>`}</a>`)}</nav>
    <main>${status.full && html`<p class="banner" role="alert">La mémoire de cet appareil est pleine ou indisponible : certaines données pourraient ne pas être gardées ici.</p>`}
      ${status.tried && !status.online && html`<p class="banner" role="status">Hors connexion.${pending() ? " Tes ajouts partiront au retour du réseau." : ""}</p>`}
      <${View} key=${page} arg=${arg} more=${more} /></main>
    <${Arrivals} /><${Call} /><${Toasts} /></div>`;
}

/* Une arrivée interrompue avant la fin repart de zéro. */
if (session && !session.ready) await abandon();
await start();
render(html`<${App} />`, document.getElementById("app"));
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(console.warn);
