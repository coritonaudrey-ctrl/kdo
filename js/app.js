(function () {
  "use strict";

  const app = document.getElementById("app");

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const list = (items) => "<ul>" + items.map((i) => `<li>${esc(i)}</li>`).join("") + "</ul>";

  const sourcesBlock = (sources) => `
    <h3>Sources</h3>
    <ul class="sources">${sources.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;

  /* ---------- Pages ---------- */

  function home() {
    return `
      <section class="hero">
        <h1>L'économie, ça se discute.<br><em>D'autres modèles existent déjà.</em></h1>
        <p class="lead">Kdo est un outil d'éducation populaire pour comprendre comment fonctionne l'économie capitaliste,
        questionner les idées reçues et découvrir des organisations qui marchent selon d'autres règles :
        coopératives, communs, Sécurité sociale, monnaies locales…</p>
        <div class="cta-row">
          <a class="btn" href="#comprendre">Déconstruire les idées reçues</a>
          <a class="btn secondary" href="#alternatives">Voir les alternatives</a>
          <a class="btn secondary" href="#quiz">Tester ses connaissances</a>
        </div>
      </section>
      <section class="stats">
        ${STATS.map((s) => `<div class="stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join("")}
      </section>
      <section>
        <h2>Comment utiliser Kdo ?</h2>
        <div class="grid">
          <div class="card"><h3>1. Comprendre</h3><p>Sept fiches pour examiner les grandes notions : marché, profit, croissance, propriété, travail…</p></div>
          <div class="card"><h3>2. Découvrir</h3><p>Des alternatives concrètes, avec leurs points forts <strong>et</strong> leurs limites. Pas de solution miracle.</p></div>
          <div class="card"><h3>3. Débattre</h3><p>Chaque fiche se termine par une question pour lancer la discussion en groupe.</p></div>
          <div class="card"><h3>4. Agir</h3><p>Des pistes simples pour passer de la réflexion à l'action, seul ou à plusieurs.</p></div>
        </div>
      </section>`;
  }

  function notionsList() {
    return `
      <h1>Comprendre</h1>
      <p class="lead">Les idées reçues sur l'économie passent souvent pour des lois naturelles.
      Ces fiches les confrontent aux faits et à la recherche.</p>
      <div class="grid" style="margin-top:1.5rem">
        ${NOTIONS.map((n) => `
          <article class="card">
            <h3>${esc(n.title)}</h3>
            <p>${esc(n.summary)}</p>
            <a class="more" href="#comprendre/${n.id}">Lire la fiche →</a>
          </article>`).join("")}
      </div>`;
  }

  function notionDetail(id) {
    const n = NOTIONS.find((x) => x.id === id);
    if (!n) return notFound();
    return `
      <article class="detail">
        <a class="back" href="#comprendre">← Toutes les fiches</a>
        <h1>${esc(n.title)}</h1>
        <p class="lead">${esc(n.summary)}</p>
        <div class="cols">
          <div class="box myth"><h3>L'idée reçue</h3><p>${esc(n.myth)}</p></div>
          <div class="box reality"><h3>Ce que disent les faits</h3>${list(n.reality)}</div>
        </div>
        <div class="question"><strong>Pour en débattre :</strong> ${esc(n.question)}</div>
        ${sourcesBlock(n.sources)}
      </article>`;
  }

  let currentCategory = "Toutes";

  function alternativesList() {
    const categories = ["Toutes", ...new Set(ALTERNATIVES.map((a) => a.category))];
    const items = currentCategory === "Toutes"
      ? ALTERNATIVES
      : ALTERNATIVES.filter((a) => a.category === currentCategory);
    return `
      <h1>Des alternatives qui fonctionnent</h1>
      <p class="lead">Ces organisations existent, emploient des gens et rendent des services, parfois depuis des décennies.
      Chaque fiche présente aussi leurs limites : c'est en les connaissant qu'on peut les améliorer.</p>
      <div class="filters" role="group" aria-label="Filtrer par thème">
        ${categories.map((c) => `<button class="chip${c === currentCategory ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
      </div>
      <div class="grid">
        ${items.map((a) => `
          <article class="card">
            <span class="tag">${esc(a.category)}</span>
            <h3>${esc(a.title)}</h3>
            <p>${esc(a.summary)}</p>
            <a class="more" href="#alternatives/${a.id}">Découvrir →</a>
          </article>`).join("")}
      </div>`;
  }

  function alternativeDetail(id) {
    const a = ALTERNATIVES.find((x) => x.id === id);
    if (!a) return notFound();
    return `
      <article class="detail">
        <a class="back" href="#alternatives">← Toutes les alternatives</a>
        <span class="tag" style="display:inline-block;margin-left:.5rem">${esc(a.category)}</span>
        <h1>${esc(a.title)}</h1>
        <p class="lead">${esc(a.summary)}</p>
        <h2>Comment ça marche ?</h2>
        <p>${esc(a.how)}</p>
        <div class="cols">
          <div class="box plus"><h3>Points forts</h3>${list(a.plus)}</div>
          <div class="box limits"><h3>Limites et débats</h3>${list(a.limits)}</div>
        </div>
        ${sourcesBlock(a.sources)}
      </article>`;
  }

  const quizState = { index: 0, score: 0, answered: false };

  function quiz() {
    const total = QUIZ.length;
    if (quizState.index >= total) {
      const ratio = quizState.score / total;
      const msg = ratio === 1 ? "Parfait ! Vous pourriez animer un atelier."
        : ratio >= 0.5 ? "Bien joué ! Les fiches vous aideront à aller plus loin."
        : "C'est un bon début : les fiches sont là pour ça.";
      return `
        <section class="quiz">
          <h1>Résultat : ${quizState.score} / ${total}</h1>
          <p class="lead">${msg}</p>
          <div class="cta-row">
            <button class="btn" data-action="restart">Recommencer</button>
            <a class="btn secondary" href="#alternatives">Explorer les alternatives</a>
          </div>
        </section>`;
    }
    const item = QUIZ[quizState.index];
    return `
      <section class="quiz">
        <h1>Quiz</h1>
        <div class="progress" aria-hidden="true"><div style="width:${(quizState.index / total) * 100}%"></div></div>
        <p><strong>Question ${quizState.index + 1} sur ${total}</strong></p>
        <h2 style="margin-top:.25rem">${esc(item.q)}</h2>
        <div class="options">
          ${item.options.map((o, i) => `<button class="option" data-option="${i}">${esc(o)}</button>`).join("")}
        </div>
        <div id="feedback" aria-live="polite"></div>
      </section>`;
  }

  function answerQuiz(choice) {
    if (quizState.answered) return;
    quizState.answered = true;
    const item = QUIZ[quizState.index];
    const good = choice === item.answer;
    if (good) quizState.score++;
    app.querySelectorAll(".option").forEach((btn) => {
      const i = Number(btn.dataset.option);
      btn.disabled = true;
      if (i === item.answer) btn.classList.add("correct");
      else if (i === choice) btn.classList.add("wrong");
    });
    const last = quizState.index === QUIZ.length - 1;
    app.querySelector("#feedback").innerHTML = `
      <div class="explain">
        <p><strong>${good ? "Bonne réponse !" : "Pas tout à fait."}</strong> ${esc(item.explain)}</p>
        <button class="btn" data-action="next">${last ? "Voir mon résultat" : "Question suivante"}</button>
      </div>`;
  }

  function act() {
    return `
      <h1>Agir</h1>
      <p class="lead">Les alternatives ne tombent pas du ciel : elles sont construites par des gens ordinaires.
      Voici des pistes, du plus simple au plus engageant.</p>
      <ol class="steps" style="margin-top:1.5rem">
        ${ACTIONS.map((a) => `<li><h3>${esc(a.title)}</h3><p style="margin:0">${esc(a.text)}</p></li>`).join("")}
      </ol>
      <div class="note">
        <strong>Animer un atelier ?</strong> Choisissez une fiche « Comprendre », lisez l'idée reçue à voix haute,
        laissez le groupe réagir, puis présentez les faits et lancez la question de débat.
        Terminez par une alternative concrète liée au sujet.
      </div>`;
  }

  function sources() {
    return `
      <h1>Pour aller plus loin</h1>
      <p class="lead">Kdo est un point de départ. Ces lectures permettent d'approfondir, et parfois de se contredire entre elles.
      L'esprit critique s'applique aussi aux alternatives.</p>
      <div class="grid" style="margin-top:1.5rem">
        ${READINGS.map((r) => `
          <article class="card">
            <span class="tag">${r.year}</span>
            <h3>${esc(r.title)}</h3>
            <p><strong>${esc(r.author)}</strong></p>
            <p>${esc(r.note)}</p>
          </article>`).join("")}
      </div>
      <div class="note">
        <strong>Une erreur, une source à ajouter ?</strong> Le contenu de Kdo est dans le fichier <code>js/data.js</code> :
        chacun peut le corriger et l'enrichir.
      </div>`;
  }

  /* ---------- Carte ---------- */

  const mapState = { me: null, selected: null, category: "Toutes" };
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
    const shapes = GEO.shapes.map((s) =>
      `<path d="${s.d}" class="${s.home ? "land home" : "land"}"><title>${esc(s.name)}</title></path>`).join("");
    const markers = visiblePlaces().map((p) => {
      const [x, y] = project(p.lat, p.lon);
      const sel = mapState.selected === p.id;
      return `<g class="marker${sel ? " selected" : ""}" data-place="${p.id}" tabindex="0" role="button"
        aria-label="${esc(p.name + ", " + p.town)}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
        <circle r="${sel ? 11 : 8}" fill="${CATEGORY_COLORS[p.category]}"></circle>
        <title>${esc(p.name + " — " + p.town)}</title></g>`;
    }).join("");
    let me = "";
    if (mapState.me) {
      const [x, y] = project(mapState.me.lat, mapState.me.lon);
      me = `<g class="me" transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
        <circle r="14" class="halo"></circle><circle r="6"></circle>
        <text y="-18" text-anchor="middle">${esc(mapState.me.name)}</text></g>`;
    }
    return `<svg id="map" viewBox="0 0 ${GEO.width} ${GEO.height}" role="img"
      aria-label="Carte de France des alternatives">${shapes}${me}${markers}</svg>`;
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
      ${p.link ? `<a href="#alternatives/${p.link}">Lire la fiche →</a>` : ""}`;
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

  function mapPage() {
    const categories = ["Toutes", ...Object.keys(CATEGORY_COLORS)];
    const cityName = mapState.me && mapState.me.city ? mapState.me.name : "";
    return `
      <h1>La carte des alternatives</h1>
      <p class="lead">Des exemples emblématiques partout en France, et des pistes pour trouver ceux qui existent près de chez vous.</p>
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
      <section class="detail" style="margin-top:1rem" id="nearby">${nearbyBlock()}</section>
      <h2>Les réseaux qui recensent les alternatives</h2>
      <div class="grid">
        ${DIRECTORIES.map((d) => `<article class="card"><h3>${esc(d.name)}</h3><p>${esc(d.text)}</p>
          <a class="more" href="${d.url}" target="_blank" rel="noopener">Ouvrir le site →</a></article>`).join("")}
      </div>
      <p class="note">Cette carte montre une sélection d'exemples, pas un recensement complet. Votre ville n'est pas dans la liste ?
      Touchez directement la carte. Votre position reste dans votre navigateur et n'est envoyée nulle part.</p>`;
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
  }

  function notFound() {
    return `<h1>Page introuvable</h1><p><a href="#accueil">Retour à l'accueil</a></p>`;
  }

  /* ---------- Routeur ---------- */

  function route() {
    const hash = location.hash.replace(/^#/, "") || "accueil";
    const [page, id] = hash.split("/");
    const pages = {
      accueil: home,
      comprendre: () => (id ? notionDetail(id) : notionsList()),
      alternatives: () => (id ? alternativeDetail(id) : alternativesList()),
      quiz: quiz,
      carte: mapPage,
      agir: act,
      sources: sources
    };
    app.innerHTML = (pages[page] || notFound)();

    document.querySelectorAll(".nav a").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === "#" + page);
    });
    document.querySelector(".nav").classList.remove("open");
    document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  /* ---------- Événements ---------- */

  app.addEventListener("click", (e) => {
    const mapCat = e.target.closest("[data-mapcat]");
    if (mapCat) {
      mapState.category = mapCat.dataset.mapcat;
      app.querySelectorAll("[data-mapcat]").forEach((b) => b.classList.toggle("active", b === mapCat));
      refreshMap();
      return;
    }
    const place = e.target.closest("[data-place]");
    if (place) {
      mapState.selected = place.dataset.place;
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
      } else if (action.dataset.action === "restart") {
        Object.assign(quizState, { index: 0, score: 0, answered: false });
      }
      app.innerHTML = quiz();
    }
  });

  app.addEventListener("change", (e) => {
    if (e.target.id !== "city") return;
    const c = CITIES.find((x) => x.name === e.target.value);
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

  const toggle = document.querySelector(".menu-toggle");
  toggle.addEventListener("click", () => {
    const nav = document.querySelector(".nav");
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  window.addEventListener("hashchange", route);
  route();
})();
