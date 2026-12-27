(function () {
  "use strict";

  const app = document.getElementById("app");

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const list = (items) => "<ul>" + items.map((i) => `<li>${esc(i)}</li>`).join("") + "</ul>";

  /* ---------- Rubriques : 4 sections, chacune avec ses onglets ---------- */

  const ICONS = {
    accueil: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
    comprendre: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z",
    alternatives: "M12 21v-9M12 12c0-4-3-7-8-7 0 4 3 7 8 7zM12 12c0-3 2.5-6 7-6 0 3.5-2.5 6-7 6z",
    agir: "M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1zM17 8a5 5 0 0 1 0 8M20 5a9 9 0 0 1 0 14",
    carte: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
    quiz: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4.5M12 17.5h.01",
    atelier: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6",
    sources: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5V4.5M20 19v3H6.5",
    courants: "M5 21V4M5 4h11l-2 4 2 4H5"
  };

  const icon = (name, size = 24) => `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

  const SECTIONS = [
    { id: "apprendre", label: "Apprendre", color: "#e0412c", icon: "comprendre",
      desc: "Les idées reçues sur l'économie, et l'histoire des grands courants de gauche.",
      tabs: [{ id: "comprendre", label: "Idées reçues" }, { id: "courants", label: "Grands courants" }] },
    { id: "alternatives", label: "Alternatives", color: "#0f8a5f", icon: "alternatives",
      desc: "Ce qui fonctionne déjà autrement, en fiches et sur une carte.",
      tabs: [{ id: "alternatives", label: "Les fiches" }, { id: "carte", label: "La carte" }] },
    { id: "quiz", label: "Quiz", color: "#7442d8", icon: "quiz",
      desc: `${QUIZ.length} questions pour tester ses connaissances.`, tabs: [] },
    { id: "agir", label: "Agir", color: "#d6246e", icon: "agir",
      desc: "Passer à l'action, animer un atelier, aller plus loin.",
      tabs: [{ id: "agir", label: "Passer à l'action" }, { id: "atelier", label: "Animer un atelier" }, { id: "sources", label: "Pour aller plus loin" }] }
  ];
  /* Une clé de page (comprendre, carte, atelier…) mène à sa section */
  const sec = (key) => SECTIONS.find((s) => s.id === key || s.tabs.some((t) => t.id === key));
  const tabOf = (key) => { const s = sec(key); return s ? s.tabs.find((t) => t.id === key) : null; };
  const homeOf = (s) => (s.tabs.length ? s.tabs[0].id : s.id);

  /* Bandeau de page : titre, et onglets de la section (ou fil d'Ariane sur une fiche) */
  function band(key, title, lead, detail) {
    const s = sec(key), t = tabOf(key);
    const trail = [`<a href="#accueil">Accueil</a>`, `<a href="#${homeOf(s)}">${esc(s.label)}</a>`];
    if (t && s.tabs.length > 1) trail.push(`<a href="#${t.id}">${esc(t.label)}</a>`);
    const tabs = !detail && s.tabs.length > 1 ? `
      <nav class="tabs" aria-label="${esc(s.label)}">
        ${s.tabs.map((x) => `<a href="#${x.id}"${x.id === key ? ` class="on" aria-current="page"` : ""}>${esc(x.label)}</a>`).join("")}
      </nav>` : "";
    return `
      <header class="band" style="--c:${s.color}">
        <div class="wrap">
          ${detail ? `<nav class="crumbs" aria-label="Fil d'Ariane">${trail.join(`<span aria-hidden="true">›</span>`)}</nav>` : ""}
          <h1>${esc(title)}</h1>
          ${lead ? `<p class="band-lead">${esc(lead)}</p>` : ""}
          ${tabs}
        </div>
      </header>`;
  }

  /* Bloc repliable « En savoir plus » */
  const fold = (title, body) => `<details class="fold"><summary>${esc(title)}</summary><div class="fold-body">${body}</div></details>`;
  const sourcesList = (sources) => `<ul class="sources">${sources.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;

  /* Liens précédent / suivant entre fiches */
  function pager(items, index, base, noun) {
    const prev = items[index - 1], next = items[index + 1];
    return `
      <nav class="pager" aria-label="Autres ${noun}s">
        ${prev ? `<a href="#${base}/${prev.id}"><small>← ${noun} précédente</small><strong>${esc(prev.title)}</strong></a>` : "<span></span>"}
        <span class="pager-count">${noun} ${index + 1} sur ${items.length}</span>
        ${next ? `<a class="next" href="#${base}/${next.id}"><small>${noun} suivante →</small><strong>${esc(next.title)}</strong></a>` : "<span></span>"}
      </nav>`;
  }

  const sectionTile = (s) => `
    <a class="tile" href="#${homeOf(s)}" style="--c:${s.color}">
      ${icon(s.icon, 34)}
      <strong>${esc(s.label)}</strong>
      <span>${esc(s.desc)}</span>
    </a>`;

  const nextCard = (key, href, small, strong, attrs = "") => `
    <a class="next-card" href="${href}" ${attrs} style="--c:${sec(key).color}">
      ${icon(key, 28)}<span><small>${esc(small)}</small><strong>${esc(strong)}</strong></span></a>`;

  /* ---------- Pages ---------- */

  function home() {
    return `
      <section class="hero">
        <div class="wrap hero-grid">
          <div>
            <p class="hero-kicker">Éducation populaire</p>
            <h1>L'économie, ça se discute.</h1>
            <p class="hero-lead">D'autres façons de produire, de se loger, de se soigner et de décider existent déjà.
            Kdo vous aide à les comprendre, à en débattre et à les faire vivre.</p>
            <div class="cta-row">
              <a class="btn light" href="#comprendre">Commencer →</a>
            </div>
          </div>
          <div class="mosaic" aria-label="Rubriques">${SECTIONS.map(sectionTile).join("")}</div>
        </div>
      </section>
      ${document.documentElement.classList.contains("standalone") ? "" : `
      <section class="wrap block">
        <div class="install-card">
          <div>
            <h2>Kdo sur votre téléphone</h2>
            <p>Installez l'appli sur votre écran d'accueil : elle fonctionne même sans connexion.</p>
            <div id="install-help" class="install-help" hidden>
              <p><strong>Sur iPhone ou iPad (Safari) :</strong> touchez le bouton Partager, puis « Sur l'écran d'accueil ».</p>
              <p><strong>Sur Android (Chrome) :</strong> ouvrez le menu ⋮, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».</p>
              <p><strong>Sur ordinateur (Chrome, Edge) :</strong> cliquez sur l'icône d'installation à droite de la barre d'adresse.</p>
            </div>
          </div>
          <button class="btn" data-install>Installer l'appli</button>
        </div>
      </section>`}`;
  }

  function notionsList() {
    return band("comprendre", "Apprendre",
      "Sept idées reçues sur l'économie, confrontées aux faits et à la recherche.") + `
      <div class="wrap block">
        <div class="grid">
          ${NOTIONS.map((n, i) => `
            <a class="card link-card" href="#comprendre/${n.id}">
              <span class="num">${i + 1}</span>
              <h3>${esc(n.title)}</h3>
              <p class="myth-line">${esc(n.myth)}</p>
            </a>`).join("")}
        </div>
      </div>`;
  }

  function notionDetail(id) {
    const i = NOTIONS.findIndex((x) => x.id === id);
    if (i < 0) return notFound();
    const n = NOTIONS[i];
    const alt = ALTERNATIVES.find((a) => a.id === n.alt);
    return band("comprendre", n.title, n.summary, true) + `
      <div class="wrap block">
        <div class="cols">
          <div class="box myth"><h3>L'idée reçue</h3><p class="quote">${esc(n.myth)}</p></div>
          <div class="box reality"><h3>Ce que disent les faits</h3>${list(n.reality)}</div>
        </div>
        ${fold("Pour en débattre", `<p>${esc(n.question)}</p>`)}
        ${fold("Sources", sourcesList(n.sources))}
        <div class="next-up">
          ${alt ? nextCard("alternatives", `#alternatives/${alt.id}`, "Une alternative liée", alt.title) : ""}
          ${nextCard("atelier", `#atelier/${n.id}`, "En groupe", "Animer cette fiche en atelier")}
        </div>
        ${pager(NOTIONS, i, "comprendre", "Fiche")}
      </div>`;
  }

  function courantsList() {
    return band("courants", "Apprendre",
      "Socialisme, marxisme, anarchisme, syndicalisme, communisme… leurs idées, leurs conquêtes et leurs pages sombres.") + `
      <div class="wrap block">
        <div class="grid">
          ${COURANTS.map((k) => `
            <a class="card link-card" href="#courants/${k.id}">
              <span class="period">${esc(k.period)}</span>
              <h3>${esc(k.title)}</h3>
              <p>${esc(k.summary)}</p>
            </a>`).join("")}
        </div>
        ${fold("Frise chronologique", `<ol class="timeline">
          ${TIMELINE.map(([y, t, id]) => `<li><a href="#courants/${id}"><b>${y}</b><span>${esc(t)}</span></a></li>`).join("")}
        </ol>`)}
      </div>`;
  }

  function courantDetail(id) {
    const i = COURANTS.findIndex((x) => x.id === id);
    if (i < 0) return notFound();
    const k = COURANTS[i];
    const alt = ALTERNATIVES.find((a) => a.id === k.alt);
    const dates = TIMELINE.filter((t) => t[2] === k.id);
    const place = PLACES.find((p) => p.link === "courants/" + k.id);
    return band("courants", k.title, k.summary, true) + `
      <div class="wrap block">
        <span class="period">${esc(k.period)}</span>
        <div class="box ideas" style="margin-top:1rem"><h3>Les idées clés</h3>${list(k.ideas)}</div>
        <div class="cols">
          <div class="box plus"><h3>Ce qui a été obtenu</h3>${list(k.legacy)}</div>
          <div class="box limits"><h3>Débats et pages sombres</h3>${list(k.debates)}</div>
        </div>
        ${fold("Quelques figures", list(k.figures))}
        ${dates.length ? fold("Dates clés", `<ul>${dates.map(([y, t]) => `<li><strong>${y}</strong> : ${esc(t)}</li>`).join("")}</ul>`) : ""}
        ${fold("Pour en débattre", `<p>${esc(k.question)}</p>`)}
        ${fold("Sources", sourcesList(k.sources))}
        <div class="next-up">
          ${alt ? nextCard("alternatives", `#alternatives/${alt.id}`, "Une alternative héritière", alt.title) : ""}
          ${place ? nextCard("carte", "#carte", "Sur la carte", `${place.name}, ${place.town}`, `data-focus-place="${place.id}"`) : ""}
        </div>
        ${pager(COURANTS, i, "courants", "Fiche")}
      </div>`;
  }

  let currentCategory = "Toutes";

  function alternativesList() {
    const categories = ["Toutes", ...new Set(ALTERNATIVES.map((a) => a.category))];
    const items = currentCategory === "Toutes"
      ? ALTERNATIVES
      : ALTERNATIVES.filter((a) => a.category === currentCategory);
    return band("alternatives", "Alternatives",
      "Des organisations qui fonctionnent déjà autrement, avec leurs forces et leurs limites.") + `
      <div class="wrap block">
        <div class="figures">
          ${STATS.map((s) => `<div><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join("")}
        </div>
        <div class="filters" role="group" aria-label="Filtrer par thème">
          ${categories.map((c) => `<button class="chip${c === currentCategory ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
        </div>
        <div class="grid">
          ${items.map((a) => `
            <a class="card link-card" href="#alternatives/${a.id}">
              <span class="tag">${esc(a.category)}</span>
              <h3>${esc(a.title)}</h3>
              <p>${esc(a.summary)}</p>
            </a>`).join("")}
        </div>
      </div>`;
  }

  function alternativeDetail(id) {
    const i = ALTERNATIVES.findIndex((x) => x.id === id);
    if (i < 0) return notFound();
    const a = ALTERNATIVES[i];
    const notions = NOTIONS.filter((n) => n.alt === a.id);
    const places = PLACES.filter((p) => p.link === "alternatives/" + a.id);
    return band("alternatives", a.title, a.summary, true) + `
      <div class="wrap block">
        <span class="tag">${esc(a.category)}</span>
        <p class="body-text">${esc(a.how)}</p>
        <div class="cols">
          <div class="box plus"><h3>Points forts</h3>${list(a.plus)}</div>
          <div class="box limits"><h3>Limites et débats</h3>${list(a.limits)}</div>
        </div>
        ${fold("Sources", sourcesList(a.sources))}
        <div class="next-up">
          ${notions.map((n) => nextCard("comprendre", `#comprendre/${n.id}`, "L'idée reçue que ça bouscule", n.title)).join("")}
          ${places.length ? nextCard("carte", "#carte", "Sur la carte", places.map((p) => p.town).join(", "), `data-focus-place="${places[0].id}"`) : ""}
          ${nextCard("agir", "#agir", "Et maintenant ?", "Comment agir")}
        </div>
        ${pager(ALTERNATIVES, i, "alternatives", "Fiche")}
      </div>`;
  }

  const quizState = { deck: null, index: 0, score: 0, answered: false, missed: [] };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* Tire n questions et mélange leurs réponses (sauf les réponses ordonnées : oui/non, dates, nombres) */
  function newDeck(n) {
    return shuffle(QUIZ).slice(0, n).map((item) => {
      const order = item.order ? item.options.map((_, i) => i) : shuffle(item.options.map((_, i) => i));
      return { ...item, options: order.map((i) => item.options[i]), answer: order.indexOf(item.answer) };
    });
  }

  const learnMore = (link) => link ? ` <a class="inline-link" href="#${link}">En savoir plus →</a>` : "";

  function quiz() {
    const head = band("quiz", "Quiz", `${QUIZ.length} questions pour tester ce que vous savez, et apprendre au passage.`);
    const deck = quizState.deck;
    if (!deck) {
      return head + `
        <div class="wrap block quiz">
          <h2>Choisissez votre partie</h2>
          <p class="lead">Les questions sont tirées au hasard à chaque partie : rejouez pour en découvrir de nouvelles.</p>
          <div class="quiz-modes">
            <button class="mode" data-action="start" data-n="10"><strong>Partie rapide</strong><span>10 questions au hasard · 5 minutes environ</span></button>
            <button class="mode" data-action="start" data-n="${QUIZ.length}"><strong>Le grand quiz</strong><span>Les ${QUIZ.length} questions · 15 minutes environ</span></button>
          </div>
        </div>`;
    }
    const total = deck.length;
    if (quizState.index >= total) {
      const ratio = quizState.score / total;
      const msg = ratio === 1 ? "Parfait ! Vous pourriez animer un atelier."
        : ratio >= 0.7 ? "Très bien ! Vous connaissez déjà bien le sujet."
        : ratio >= 0.4 ? "Bien joué ! Les fiches vous aideront à aller plus loin."
        : "C'est un bon début : les fiches sont là pour ça.";
      return head + `
        <div class="wrap block quiz">
          <p class="score">${quizState.score}<small> / ${total}</small></p>
          <p class="lead">${msg}</p>
          ${quizState.missed.length ? `
            <h3>À revoir</h3>
            <ul class="missed">${quizState.missed.map((m) => `<li><strong>${esc(m.q)}</strong><br>
              <span class="muted">Réponse : ${esc(m.options[m.answer])}.</span>${learnMore(m.link)}</li>`).join("")}</ul>` : ""}
          <div class="cta-row">
            <button class="btn" data-action="start" data-n="10">Nouvelle partie rapide</button>
            <button class="btn secondary" data-action="restart">Changer de mode</button>
          </div>
        </div>`;
    }
    const item = deck[quizState.index];
    return head + `
      <div class="wrap block quiz">
        <div class="progress" aria-hidden="true"><div style="width:${(quizState.index / total) * 100}%"></div></div>
        <p class="muted"><strong>Question ${quizState.index + 1} sur ${total}</strong> · score : ${quizState.score}</p>
        <h2 style="margin-top:.25rem">${esc(item.q)}</h2>
        <div class="options">
          ${item.options.map((o, i) => `<button class="option" data-option="${i}"><b>${"ABCD"[i]}</b>${esc(o)}</button>`).join("")}
        </div>
        <div id="feedback" aria-live="polite"></div>
      </div>`;
  }

  function answerQuiz(choice) {
    if (quizState.answered || !quizState.deck) return;
    quizState.answered = true;
    const item = quizState.deck[quizState.index];
    const good = choice === item.answer;
    if (good) quizState.score++;
    else quizState.missed.push(item);
    app.querySelectorAll(".option").forEach((btn) => {
      const i = Number(btn.dataset.option);
      btn.disabled = true;
      if (i === item.answer) btn.classList.add("correct");
      else if (i === choice) btn.classList.add("wrong");
    });
    const last = quizState.index === quizState.deck.length - 1;
    app.querySelector("#feedback").innerHTML = `
      <div class="explain ${good ? "good" : "bad"}">
        <p><strong>${good ? "Bonne réponse !" : "Pas tout à fait."}</strong> ${esc(item.explain)}${learnMore(item.link)}</p>
        <button class="btn" data-action="next">${last ? "Voir mon résultat" : "Question suivante →"}</button>
      </div>`;
    const next = app.querySelector("[data-action=next]");
    if (next) next.focus({ preventScroll: true });
  }

  function act() {
    return band("agir", "Agir",
      "Les alternatives sont construites par des gens ordinaires. Voici des pistes, du plus simple au plus engageant.") + `
      <div class="wrap block">
        <ol class="steps">
          ${ACTIONS.map((a) => `<li><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></li>`).join("")}
        </ol>
        <div class="next-up">
          ${nextCard("carte", "#carte", "Près de chez vous", "Ouvrir la carte")}
          ${nextCard("atelier", "#atelier", "En groupe", "Animer un atelier")}
        </div>
      </div>`;
  }

  function sources() {
    return band("sources", "Agir",
      "Des lectures pour approfondir, et parfois se contredire. L'esprit critique s'applique aussi aux alternatives.") + `
      <div class="wrap block">
        <div class="grid">
          ${READINGS.map((r) => `
            <article class="card book">
              <span class="tag">${r.year}</span>
              <h3>${esc(r.title)}</h3>
              <p><strong>${esc(r.author)}</strong></p>
              <p>${esc(r.note)}</p>
            </article>`).join("")}
        </div>
        <div class="note">
          <strong>Une erreur, une source à ajouter ?</strong> Le contenu de Kdo est dans le fichier <code>js/data.js</code> :
          chacun peut le corriger et l'enrichir.
        </div>
      </div>`;
  }

  /* ---------- Carte ---------- */

  const mapState = { me: null, selected: null, category: "Toutes", view: null };
  const fullView = () => ({ x: 0, y: 0, w: GEO.width, h: GEO.height });

  /* Zoom : facteur > 1 rapproche, centré sur (cx, cy) en coordonnées de la carte */
  function zoomView(factor, cx, cy) {
    const v = mapState.view || fullView();
    const w = Math.min(GEO.width, Math.max(GEO.width / 48, v.w / factor));
    const h = w * GEO.height / GEO.width;
    if (cx === undefined) { cx = v.x + v.w / 2; cy = v.y + v.h / 2; }
    mapState.view = clampView({ x: cx - w / 2, y: cy - h / 2, w, h });
  }
  function clampView(v) {
    v.x = Math.min(Math.max(v.x, 0), GEO.width - v.w);
    v.y = Math.min(Math.max(v.y, 0), GEO.height - v.h);
    return v;
  }
  /* Zoom assez fort pour séparer un lieu de ses voisins proches */
  function zoomForPlace(p) {
    const d = Math.min(...PLACES.filter((q) => q !== p).map((q) => distanceKm(p, q)));
    return d < 4 ? 32 : d < 15 ? 16 : d < 40 ? 8 : 4;
  }
  function zoomTo(lat, lon, factor = 4) {
    const [x, y] = project(lat, lon);
    mapState.view = fullView();
    zoomView(factor, x, y);
  }
  try {
    const saved = JSON.parse(localStorage.getItem("kdo-me"));
    if (saved && typeof saved.lat === "number") mapState.me = saved;
  } catch (e) { /* stockage indisponible : pas grave */ }

  const project = (lat, lon) => [
    (lon - GEO.bbox.w) * GEO.k * GEO.scale,
    (GEO.bbox.n - lat) * GEO.scale
  ];
  const unproject = (x, y) => ({
    lon: x / (GEO.k * GEO.scale) + GEO.bbox.w,
    lat: GEO.bbox.n - y / GEO.scale
  });

  function distanceKm(a, b) {
    const r = Math.PI / 180;
    const h = Math.sin((b.lat - a.lat) * r / 2) ** 2 +
      Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(h));
  }

  function visiblePlaces() {
    return mapState.category === "Toutes" ? PLACES : PLACES.filter((p) => p.category === mapState.category);
  }

  function mapSvg() {
    const v = mapState.view || fullView();
    const k = v.w / GEO.width;
    const shapes = GEO.shapes.map((s) =>
      `<path d="${s.d}" class="${s.home ? "land home" : "land"}"><title>${esc(s.name)}</title></path>`).join("");
    const markers = visiblePlaces().map((p) => {
      const [x, y] = project(p.lat, p.lon);
      const sel = mapState.selected === p.id;
      return `<g class="marker${sel ? " selected" : ""}" data-place="${p.id}" tabindex="0" role="button"
        aria-label="${esc(p.name + ", " + p.town)}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
        <circle r="${((sel ? 11 : 8) * k).toFixed(2)}" fill="${CATEGORY_COLORS[p.category]}"></circle>
        <title>${esc(p.name + " — " + p.town)}</title></g>`;
    }).join("");
    /* Noms des villes pour se repérer quand on zoome */
    const labels = k < 0.6 ? CITIES.map((c) => {
      const [x, y] = project(c.lat, c.lon);
      return `<text class="city" x="${x.toFixed(1)}" y="${(y + 18 * k).toFixed(1)}" text-anchor="middle"
        style="font-size:${(12 * k).toFixed(2)}px;stroke-width:${(3 * k).toFixed(2)}px">${esc(c.name)}</text>`;
    }).join("") : "";
    let me = "";
    if (mapState.me) {
      const [x, y] = project(mapState.me.lat, mapState.me.lon);
      me = `<g class="me" transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
        <circle r="${(14 * k).toFixed(2)}" class="halo"></circle><circle r="${(6 * k).toFixed(2)}"></circle>
        <text y="${(-18 * k).toFixed(2)}" text-anchor="middle" style="font-size:${(15 * k).toFixed(2)}px;stroke-width:${(4 * k).toFixed(2)}px">${esc(mapState.me.name)}</text></g>`;
    }
    return `<svg id="map" class="${mapState.view ? "zoomed" : ""}" viewBox="${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}" role="img"
      aria-label="Carte de France des alternatives">${shapes}${labels}${me}${markers}</svg>
      <div class="zoom" role="group" aria-label="Zoom">
        <button data-zoom="in" aria-label="Zoomer">+</button>
        <button data-zoom="out" aria-label="Dézoomer">−</button>
        <button data-zoom="reset" aria-label="Voir toute la carte">⤢</button>
      </div>`;
  }

  function placePanel() {
    const p = PLACES.find((x) => x.id === mapState.selected);
    if (!p) {
      return `<p class="hint">Touchez un point pour découvrir une alternative,
        ou touchez la carte pour indiquer où vous habitez.</p>`;
    }
    const dist = mapState.me ? ` · à ${Math.round(distanceKm(mapState.me, p))} km de ${esc(mapState.me.name)}` : "";
    return `
      <span class="tag" style="background:${CATEGORY_COLORS[p.category]};color:#fff">${esc(p.category)}</span>
      <h3 style="margin-top:.5rem">${esc(p.name)}</h3>
      <p class="muted">${esc(p.town)}${dist}</p>
      <p>${esc(p.text)}</p>
      ${p.link ? `<a href="#${p.link}">Lire la fiche →</a>` : ""}`;
  }

  function nearbyBlock() {
    if (!mapState.me) {
      return `<p class="muted">Choisissez votre ville ci-dessus, ou touchez la carte, pour voir
        les exemples les plus proches et lancer une recherche dans votre coin.</p>`;
    }
    const near = PLACES.map((p) => ({ p, d: distanceKm(mapState.me, p) }))
      .sort((a, b) => a.d - b.d).slice(0, 4);
    const where = mapState.me.city ? mapState.me.name : `${mapState.me.lat.toFixed(3)},${mapState.me.lon.toFixed(3)}`;
    return `
      <h3>Les exemples les plus proches de ${esc(mapState.me.name)}</h3>
      <ul class="near">
        ${near.map(({ p, d }) => `<li><button class="linklike" data-place="${p.id}">${esc(p.name)}</button>
          <span class="muted">${esc(p.town)} · ${Math.round(d)} km</span></li>`).join("")}
      </ul>
      <h3>Chercher autour de ${esc(mapState.me.name)}</h3>
      <p class="muted">Ces liens ouvrent OpenStreetMap, la carte libre et collaborative, dans un nouvel onglet.</p>
      <div class="filters">
        ${LOCAL_SEARCHES.map((q) => `<a class="chip" target="_blank" rel="noopener"
          href="https://www.openstreetmap.org/search?query=${encodeURIComponent(q + " " + where)}">${esc(q)}</a>`).join("")}
      </div>`;
  }

  function placesList() {
    const items = visiblePlaces();
    const groups = [...new Set(items.map((p) => p.category))];
    return `
      <h2>Tous les lieux <span class="count">${items.length}</span></h2>
      <div class="places">
        ${groups.map((g) => `
          <div class="place-group">
            <h3><i class="dot" style="background:${CATEGORY_COLORS[g]}"></i>${esc(g)}</h3>
            <ul>${items.filter((p) => p.category === g).map((p) => `
              <li><button class="linklike${p.id === mapState.selected ? " on" : ""}" data-place="${p.id}" data-zoom-place>${esc(p.name)}</button>
              <span class="muted">${esc(p.town)}</span></li>`).join("")}</ul>
          </div>`).join("")}
      </div>`;
  }

  function mapPage() {
    const categories = ["Toutes", ...Object.keys(CATEGORY_COLORS)];
    const cityName = mapState.me && mapState.me.city ? mapState.me.name : "";
    return band("carte", "Alternatives",
      `${PLACES.length} lieux emblématiques : coopératives, monnaies locales, villes en transition, lieux de l'histoire ouvrière… et des pistes pour trouver ce qui existe près de chez vous.`) + `
      <div class="wrap block">
      <div class="map-controls">
        <label for="city">Où habitez-vous ?</label>
        <select id="city">
          <option value="">Choisir une ville…</option>
          ${CITIES.map((c) => `<option${c.name === cityName ? " selected" : ""}>${esc(c.name)}</option>`).join("")}
        </select>
        ${mapState.me ? `<button class="chip" data-action="forget-me">Effacer ma position</button>` : ""}
      </div>
      <div class="filters" role="group" aria-label="Filtrer la carte">
        ${categories.map((c) => `<button class="chip${c === mapState.category ? " active" : ""}" data-mapcat="${esc(c)}">
          ${c === "Toutes" ? "" : `<i class="dot" style="background:${CATEGORY_COLORS[c]}"></i>`}${esc(c)}</button>`).join("")}
      </div>
      <div class="map-layout">
        <div class="map-wrap">${mapSvg()}</div>
        <aside class="map-panel" id="panel" aria-live="polite">${placePanel()}</aside>
      </div>
      <p class="muted map-help">Glissez pour déplacer la carte, utilisez + et − pour zoomer. Touchez la carte pour indiquer où vous habitez.</p>
      <section class="detail" style="margin-top:1rem" id="nearby">${nearbyBlock()}</section>
      <section id="places-list">${placesList()}</section>
      <h2>Les réseaux qui recensent les alternatives</h2>
      <div class="grid">
        ${DIRECTORIES.map((d) => `<article class="card"><h3>${esc(d.name)}</h3><p>${esc(d.text)}</p>
          <a class="more" href="${d.url}" target="_blank" rel="noopener">Ouvrir le site →</a></article>`).join("")}
      </div>
      <p class="note">Cette carte montre une sélection d'exemples, pas un recensement complet. Votre ville n'est pas dans la liste ?
      Touchez directement la carte. Votre position reste dans votre navigateur et n'est envoyée nulle part.</p>
      </div>`;
  }

  function setMe(me) {
    mapState.me = me;
    try {
      if (me) localStorage.setItem("kdo-me", JSON.stringify(me));
      else localStorage.removeItem("kdo-me");
    } catch (e) { /* stockage indisponible */ }
    app.innerHTML = mapPage();
  }

  function refreshMap() {
    app.querySelector(".map-wrap").innerHTML = mapSvg();
    app.querySelector("#panel").innerHTML = placePanel();
    const listEl = app.querySelector("#places-list");
    if (listEl) listEl.innerHTML = placesList();
  }

  /* Déplacer la carte en la faisant glisser */
  let drag = null, justDragged = false;
  app.addEventListener("pointerdown", (e) => {
    const svg = e.target.closest("#map");
    if (!svg || !mapState.view || mapState.view.w >= GEO.width) return;
    drag = { x: e.clientX, y: e.clientY, v: { ...mapState.view }, svg, moved: false, id: e.pointerId };
  });
  app.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) { drag.moved = true; try { drag.svg.setPointerCapture(e.pointerId); } catch (err) { /* ignoré */ } }
    const scale = drag.v.w / drag.svg.clientWidth;
    mapState.view = clampView({ ...drag.v, x: drag.v.x - dx * scale, y: drag.v.y - dy * scale });
    const v = mapState.view;
    drag.svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
  });
  const endDrag = () => { if (drag && drag.moved) justDragged = true; drag = null; };
  app.addEventListener("pointerup", endDrag);
  app.addEventListener("pointercancel", endDrag);

  /* ---------- Mode atelier ---------- */

  const ws = { notion: null, step: 0, revealed: 1, remaining: 0, running: false, timer: null };

  function stopTimer() {
    clearInterval(ws.timer);
    ws.timer = null;
    ws.running = false;
  }

  function workshopSteps(n) {
    const alt = ALTERNATIVES.find((a) => a.id === n.alt);
    return [
      {
        phase: "Accueil", minutes: 0,
        body: () => `
          <h1>${esc(n.title)}</h1>
          <p class="big">${esc(n.summary)}</p>
          <ol class="plan">
            <li>L'idée reçue : on se positionne <span>5 min</span></li>
            <li>Ce que disent les faits <span>10 min</span></li>
            <li>Débat en petits groupes <span>15 min</span></li>
            <li>Une alternative qui existe <span>10 min</span></li>
            <li>Et nous, que peut-on faire ? <span>5 min</span></li>
          </ol>`,
        tip: "Présentez-vous, rappelez que toutes les opinions sont bienvenues et qu'on critique les idées, pas les personnes."
      },
      {
        phase: "L'idée reçue", minutes: 5,
        body: () => `
          <p class="kicker">Êtes-vous d'accord ?</p>
          <blockquote>${esc(n.myth)}</blockquote>
          <div class="sides"><span>D'accord</span><span>Pas d'accord</span></div>`,
        tip: "Débat mouvant : chacun se place d'un côté de la salle. Donnez la parole à deux ou trois personnes de chaque côté. Elles peuvent changer de place si un argument les convainc."
      },
      {
        phase: "Ce que disent les faits", minutes: 10, reveal: n.reality.length,
        body: () => `
          <p class="kicker">Ce que disent les faits</p>
          <ul class="facts">${n.reality.map((r, i) =>
            `<li class="${i < ws.revealed ? "shown" : ""}${i === ws.revealed - 1 && i > 0 ? " new" : ""}">${esc(r)}</li>`).join("")}</ul>`,
        tip: "Dévoilez les points un par un avec la flèche →. Après chacun, demandez : « Est-ce que ça vous surprend ? »"
      },
      {
        phase: "Débat", minutes: 15,
        body: () => `
          <p class="kicker">Pour en débattre</p>
          <p class="question-big">${esc(n.question)}</p>`,
        tip: "Formez des groupes de 3 ou 4. Chaque groupe désigne une personne pour restituer en une minute ce qui est ressorti, y compris les désaccords."
      },
      {
        phase: "Une alternative", minutes: 10,
        body: () => alt ? `
          <p class="kicker">Ça existe déjà</p>
          <h2>${esc(alt.title)}</h2>
          <p class="big">${esc(alt.how)}</p>
          <div class="cols">
            <div class="box plus"><h3>Points forts</h3>${list(alt.plus)}</div>
            <div class="box limits"><h3>Limites et débats</h3>${list(alt.limits)}</div>
          </div>` : `<h2>Une alternative</h2>`,
        tip: "Demandez au groupe : « Qu'est-ce qui vous paraît le plus convaincant ? Et le plus fragile ? » Les limites font partie de la discussion."
      },
      {
        phase: "Et nous ?", minutes: 5,
        body: () => `
          <p class="kicker">Et nous, que peut-on faire ?</p>
          <div class="grid">${ACTIONS.slice(1, 5).map((a) =>
            `<div class="card"><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></div>`).join("")}</div>`,
        tip: "Faites un tour de table rapide : chacun nomme une chose qu'il aimerait essayer. Notez-les au tableau."
      },
      {
        phase: "Merci !", minutes: 0,
        body: () => `
          <h1>Merci !</h1>
          <p class="big">Pour aller plus loin :</p>
          <ul class="sources big-sources">${n.sources.concat(alt ? alt.sources : []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`,
        tip: "Proposez de partager le lien de l'application, et pourquoi pas de fixer la prochaine rencontre."
      }
    ];
  }

  function workshopPicker() {
    return band("atelier", "Agir",
      "Animez une séance de 45 minutes à partir d'une fiche, en plein écran, avec un minuteur et des consignes.") + `
      <div class="wrap block">
        <ol class="flow">
          ${["L'idée reçue", "Les faits", "Débat", "Une alternative", "Et nous ?"].map((t, i) =>
            `<li><b>${i + 1}</b>${t}</li>`).join("")}
        </ol>
        <div class="grid">
          ${NOTIONS.map((n) => `
            <a class="card link-card" href="#atelier/${n.id}">
              <h3>${esc(n.title)}</h3>
              <p>${esc(n.summary)}</p>
              <span class="more">Lancer l'atelier →</span>
            </a>`).join("")}
        </div>
        ${fold("Raccourcis clavier", "<p>→ étape suivante, ← étape précédente, T démarrer ou arrêter le minuteur, F plein écran, Échap quitter.</p>")}
      </div>`;
  }

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  function workshopView() {
    const n = ws.notion;
    const steps = workshopSteps(n);
    const st = steps[ws.step];
    const timer = st.minutes ? `
      <div class="timer${ws.remaining === 0 ? " done" : ""}">
        <span id="clock">${ws.remaining === 0 ? "Temps écoulé" : fmt(ws.remaining)}</span>
        <button class="ws-btn" data-ws="toggle">${ws.running ? "Pause" : "Démarrer"}</button>
        <button class="ws-btn" data-ws="minus" aria-label="Retirer une minute">−1</button>
        <button class="ws-btn" data-ws="plus" aria-label="Ajouter une minute">+1</button>
        <button class="ws-btn" data-ws="reset">Remettre</button>
      </div>` : "";
    return `
      <div class="stage" id="stage">
        <div class="stage-top">
          <span class="stage-phase">${ws.step + 1}/${steps.length} · ${esc(st.phase)}</span>
          ${timer}
          <span class="stage-actions">
            <button class="ws-btn" data-ws="fullscreen">Plein écran</button>
            <button class="ws-btn" data-ws="quit">Quitter</button>
          </span>
        </div>
        <div class="stage-body">${st.body()}</div>
        <div class="stage-bottom">
          <p class="tip"><strong>Pour l'animation :</strong> ${esc(st.tip)}</p>
          <div class="stage-nav">
            <button class="ws-btn" data-ws="prev" ${ws.step === 0 ? "disabled" : ""}>← Précédent</button>
            <div class="dots">${steps.map((_, i) => `<i class="${i === ws.step ? "on" : ""}"></i>`).join("")}</div>
            <button class="ws-btn primary" data-ws="next" ${ws.step === steps.length - 1 ? "disabled" : ""}>Suivant →</button>
          </div>
        </div>
      </div>`;
  }

  function startWorkshop(id) {
    const n = NOTIONS.find((x) => x.id === id);
    if (!n) return notFound();
    stopTimer();
    Object.assign(ws, { notion: n, step: 0, revealed: 1, remaining: 0 });
    return workshopView();
  }

  function goStep(i) {
    const steps = workshopSteps(ws.notion);
    if (i < 0 || i >= steps.length) return;
    stopTimer();
    ws.step = i;
    ws.revealed = 1;
    ws.remaining = steps[i].minutes * 60;
    app.innerHTML = workshopView();
  }

  function workshopAction(a) {
    const steps = workshopSteps(ws.notion);
    const st = steps[ws.step];
    if (a === "next") {
      if (st.reveal && ws.revealed < st.reveal) { ws.revealed++; app.innerHTML = workshopView(); }
      else goStep(ws.step + 1);
    } else if (a === "prev") {
      goStep(ws.step - 1);
    } else if (a === "toggle" && st.minutes) {
      if (ws.running) stopTimer();
      else {
        if (ws.remaining === 0) ws.remaining = st.minutes * 60;
        ws.running = true;
        ws.timer = setInterval(() => {
          ws.remaining = Math.max(0, ws.remaining - 1);
          const clock = document.getElementById("clock");
          if (ws.remaining === 0 || !clock) { stopTimer(); if (clock) app.innerHTML = workshopView(); }
          else clock.textContent = fmt(ws.remaining);
        }, 1000);
      }
      app.innerHTML = workshopView();
    } else if (a === "plus" || a === "minus") {
      ws.remaining = Math.max(0, ws.remaining + (a === "plus" ? 60 : -60));
      if (ws.remaining === 0) stopTimer();
      app.innerHTML = workshopView();
    } else if (a === "reset") {
      stopTimer();
      ws.remaining = st.minutes * 60;
      app.innerHTML = workshopView();
    } else if (a === "fullscreen") {
      const el = document.documentElement;
      try {
        const r = document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen();
        if (r && r.catch) r.catch(() => {});
      } catch (e) { /* plein écran refusé par le navigateur */ }
    } else if (a === "quit") {
      stopTimer();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      location.hash = "#atelier";
    }
  }

  function notFound() {
    return `<div class="wrap block"><h1>Page introuvable</h1><p><a href="#accueil">Retour à l'accueil</a></p></div>`;
  }

  /* ---------- Routeur ---------- */

  function route() {
    const hash = location.hash.replace(/^#/, "") || "accueil";
    const [page, id] = hash.split("/");
    const pages = {
      accueil: home,
      apprendre: notionsList,
      comprendre: () => (id ? notionDetail(id) : notionsList()),
      alternatives: () => (id ? alternativeDetail(id) : alternativesList()),
      quiz: quiz,
      carte: mapPage,
      courants: () => (id ? courantDetail(id) : courantsList()),
      atelier: () => (id ? startWorkshop(id) : workshopPicker()),
      agir: act,
      sources: sources
    };
    stopTimer();
    document.body.classList.toggle("in-workshop", page === "atelier" && !!id);
    app.innerHTML = (pages[page] || notFound)();

    const s = sec(page);
    document.documentElement.style.setProperty("--section", s ? s.color : "#e0412c");
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const on = !!s && a.dataset.nav === s.id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  /* ---------- Événements ---------- */

  app.addEventListener("click", (e) => {
    const wsBtn = e.target.closest("[data-ws]");
    if (wsBtn) { workshopAction(wsBtn.dataset.ws); return; }
    const mapCat = e.target.closest("[data-mapcat]");
    if (mapCat) {
      mapState.category = mapCat.dataset.mapcat;
      app.querySelectorAll("[data-mapcat]").forEach((b) => b.classList.toggle("active", b === mapCat));
      refreshMap();
      return;
    }
    const zoomBtn = e.target.closest("[data-zoom]");
    if (zoomBtn) {
      const z = zoomBtn.dataset.zoom;
      if (z === "reset") mapState.view = null;
      else zoomView(z === "in" ? 2 : 0.5);
      if (mapState.view && mapState.view.w >= GEO.width) mapState.view = null;
      refreshMap();
      return;
    }
    if (justDragged && e.target.closest("#map")) { justDragged = false; return; }
    justDragged = false;
    const focusPlace = e.target.closest("[data-focus-place]");
    if (focusPlace) {
      mapState.selected = focusPlace.dataset.focusPlace;
      const fp = PLACES.find((x) => x.id === mapState.selected);
      if (fp) zoomTo(fp.lat, fp.lon, zoomForPlace(fp));
    }
    const place = e.target.closest("[data-place]");
    if (place) {
      mapState.selected = place.dataset.place;
      if (place.hasAttribute("data-zoom-place") || place.tagName === "BUTTON") {
        const pp = PLACES.find((x) => x.id === mapState.selected);
        if (pp) zoomTo(pp.lat, pp.lon, zoomForPlace(pp));
      }
      refreshMap();
      if (place.tagName === "BUTTON") app.querySelector(".map-wrap").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const svg = e.target.closest("#map");
    if (svg) {
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const { lat, lon } = unproject(pt.x, pt.y);
      setMe({ name: "Ma position", lat, lon, city: false });
      return;
    }
    if (e.target.closest("[data-action=forget-me]")) {
      setMe(null);
      return;
    }
    const chip = e.target.closest("[data-cat]");
    if (chip) {
      currentCategory = chip.dataset.cat;
      app.innerHTML = alternativesList();
      return;
    }
    const option = e.target.closest("[data-option]");
    if (option) {
      answerQuiz(Number(option.dataset.option));
      return;
    }
    const action = e.target.closest("[data-action]");
    if (action) {
      if (action.dataset.action === "next") {
        quizState.index++;
        quizState.answered = false;
      } else if (action.dataset.action === "start") {
        Object.assign(quizState, { deck: newDeck(Number(action.dataset.n)), index: 0, score: 0, answered: false, missed: [] });
      } else if (action.dataset.action === "restart") {
        Object.assign(quizState, { deck: null, index: 0, score: 0, answered: false, missed: [] });
      }
      app.innerHTML = quiz();
    }
  });

  app.addEventListener("change", (e) => {
    if (e.target.id !== "city") return;
    const c = CITIES.find((x) => x.name === e.target.value);
    if (c) zoomTo(c.lat, c.lon, 3); else mapState.view = null;
    setMe(c ? { name: c.name, lat: c.lat, lon: c.lon, city: true } : null);
  });

  app.addEventListener("keydown", (e) => {
    const m = e.target.closest && e.target.closest(".marker");
    if (m && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      mapState.selected = m.dataset.place;
      refreshMap();
      const again = app.querySelector(`.marker[data-place="${m.dataset.place}"]`);
      if (again) again.focus();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!document.getElementById("stage") || e.target.closest("input,select,textarea")) return;
    const keys = { ArrowRight: "next", PageDown: "next", ArrowLeft: "prev", PageUp: "prev",
      t: "toggle", T: "toggle", f: "fullscreen", F: "fullscreen", Escape: "quit" };
    if (e.key === "Escape" && document.fullscreenElement) return;
    const a = keys[e.key];
    if (a) { e.preventDefault(); workshopAction(a); }
  });

  /* ---------- Navigation ---------- */

  const navLink = (s, cls) =>
    `<a href="#${homeOf(s)}" data-nav="${s.id}" class="${cls}" style="--c:${s.color}">${icon(s.icon, 20)}<span>${esc(s.label)}</span></a>`;
  document.querySelector(".nav").innerHTML = SECTIONS.map((s) => navLink(s, "nav-link")).join("");
  document.querySelector(".tabbar").innerHTML = SECTIONS.map((s) => navLink(s, "tab")).join("");
  document.querySelector(".footer-links").innerHTML = [`<a href="#accueil">Accueil</a>`,
    ...SECTIONS.flatMap((s) => s.tabs.length ? s.tabs.map((t) => `<a href="#${t.id}">${esc(t.label)}</a>`) : [`<a href="#${s.id}">${esc(s.label)}</a>`])].join("");

  /* ---------- Application installable ---------- */

  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone) document.documentElement.classList.add("standalone");

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => { /* refusé (aperçu, navigation privée) : l'appli marche quand même */ });
    });
  }

  let installPrompt = null;
  const installBtn = document.getElementById("install");
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installPrompt = e;
    installBtn.hidden = false;
    if (location.hash === "#accueil" || !location.hash) route();
  });
  addEventListener("appinstalled", () => { installPrompt = null; installBtn.hidden = true; });
  async function install() {
    if (!installPrompt) return false;
    installPrompt.prompt();
    try { await installPrompt.userChoice; } catch (e) { /* ignoré */ }
    installPrompt = null;
    installBtn.hidden = true;
    return true;
  }
  installBtn.addEventListener("click", install);
  app.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-install]");
    if (!b) return;
    if (!(await install())) {
      const help = document.getElementById("install-help");
      if (help) help.hidden = !help.hidden;
    }
  });

  const offline = document.getElementById("offline");
  const updateOnline = () => { offline.hidden = navigator.onLine; };
  addEventListener("online", updateOnline);
  addEventListener("offline", updateOnline);
  updateOnline();

  window.addEventListener("hashchange", route);
  route();
})();
