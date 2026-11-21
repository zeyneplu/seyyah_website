/* ==========================================================================
   SEYYAH SOCIETY — BEHAVIOUR
   Reads the content from js/content.js (window.SEYYAH) and builds the page.
   You normally do NOT need to edit this file to change content.

   Map of this file (search for the ▸ markers):
   ▸ Helpers          small tools used everywhere
   ▸ Data prep        sort journeys, work out past/upcoming
   ▸ Render           one function per section
   ▸ Interactions     compass, route, spinner, theme, menu, reveal
   ▸ Start            runs everything
   ========================================================================== */
(function () {
  "use strict";

  const C = window.SEYYAH;
  if (!C) {
    document.body.prepend("content.js failed to load — check it for a typo (run: node scripts/check-content.mjs).");
    return;
  }
  document.documentElement.classList.add("js"); // lets CSS know JS is running

  /* ▸ Helpers ------------------------------------------------------------ */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /**
   * h("p", { class: "x" }, "hello") → <p class="x">hello</p>
   * Builds elements safely: text is always inserted as text, never as HTML (NFR-4.1).
   */
  function h(tag, props = {}, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === "class") el.className = value;
      else if (key === "style") el.style.cssText = value;
      else if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? "" : value);
    }
    for (const child of children.flat()) {
      if (child == null || child === false) continue;
      el.append(child instanceof Node ? child : String(child));
    }
    return el;
  }

  /** Reads a nested value like "site.definition.word" from the content. */
  const get = (path) => path.split(".").reduce((obj, key) => (obj == null ? obj : obj[key]), C);

  /** "2027-03-14" → Date at local midnight (avoids time-zone surprises). */
  function parseDate(str) {
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const formatDate = (date) =>
    date.toLocaleDateString(C.site.locale || "en-GB", { day: "numeric", month: "long", year: "numeric" });

  /** Same string → same number, so each crew stamp keeps its tilt (FR-6.2). */
  function hash(str) {
    let n = 0;
    for (const ch of str) n = (n * 31 + ch.charCodeAt(0)) | 0;
    return Math.abs(n);
  }

  /* ▸ Data prep ---------------------------------------------------------- */

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const DAY = 24 * 60 * 60 * 1000;

  const journeys = (C.journeys || [])
    .map((j) => ({ ...j, when: parseDate(j.date) }))
    .sort((a, b) => a.when - b.when)
    .map((j) => ({ ...j, status: j.when < today ? "past" : "upcoming" }));

  const nextJourney = journeys.find((j) => j.status === "upcoming");
  if (nextJourney) nextJourney.status = "next";

  const STAMP_TEXT = { past: "Visited", next: "Next", upcoming: "Upcoming" };

  /* ▸ Render ------------------------------------------------------------- */

  /** Fills every element that has data-bind="some.path" with that text. */
  function renderBindings() {
    $$("[data-bind]").forEach((el) => {
      const value = get(el.dataset.bind);
      if (value != null) el.textContent = value;
    });
    document.title = C.site.name;
  }

  function renderHeroExtras() {
    // Next-journey badge (FR-2.4)
    const badge = $("#next-badge");
    if (nextJourney) {
      const days = Math.round((nextJourney.when - today) / DAY);
      const countdown = days === 0 ? "today!" : days === 1 ? "tomorrow" : `in ${days} days`;
      badge.replaceChildren(
        h("span", { "aria-hidden": "true" }, nextJourney.emoji || "🧭"),
        h("span", {}, "Next stop: ", h("strong", {}, nextJourney.title), ` — ${countdown}`)
      );
      badge.hidden = false;
    }

    // Stats strip (FR-2.5) — numbers are computed, never typed by hand.
    const done = journeys.filter((j) => j.status === "past");
    const places = new Set(done.map((j) => j.place.split(",")[0].trim().toLowerCase()));
    const stats = [
      [done.length, "Journeys made"],
      [places.size, "Places explored"],
      [(C.team || []).length, "Crew members"],
    ];
    $("#stats").replaceChildren(
      ...stats.map(([num, label]) =>
        h("div", {}, h("dt", {}, label), h("dd", { "data-count": num }, reduceMotion ? num : 0))
      )
    );
  }

  function renderPostcards() {
    const cards = (C.about.values || []).map((v) =>
      h("li", { class: "postcard reveal" },
        h("button", {
          type: "button",
          "aria-pressed": "false",
          "aria-label": `${v.title}. Flip postcard`,
          onclick: (e) => {
            const btn = e.currentTarget;
            btn.setAttribute("aria-pressed", btn.getAttribute("aria-pressed") === "true" ? "false" : "true");
          },
        },
          h("div", { class: "postcard-inner" },
            h("div", { class: "postcard-face postcard-front" },
              h("span", { class: "pc-icon", "aria-hidden": "true" }, v.icon),
              h("h3", {}, v.title),
              h("span", { class: "pc-flip", "aria-hidden": "true" }, "tap to flip ↻")
            ),
            h("div", { class: "postcard-face postcard-back" },
              h("p", {}, v.back),
              h("span", { class: "pc-stamp", "aria-hidden": "true" }, v.icon)
            )
          )
        )
      )
    );
    $("#postcards").replaceChildren(...cards);
  }

  /** Draws the list of stops for the chosen filter, then re-draws the route line. */
  function renderStops(filter = "all") {
    const list = journeys.filter((j) =>
      filter === "all" ? true : filter === "past" ? j.status === "past" : j.status !== "past"
    );
    $("#route-empty").hidden = list.length > 0;
    $("#route-svg").style.display = list.length ? "" : "none";

    $("#stops").replaceChildren(
      ...list.map((j) =>
        h("li", { class: `stop is-${j.status}` },
          h("span", { class: "stop-pin", "aria-hidden": "true" }, j.emoji || "📍"),
          h("button", { type: "button", class: "stop-card", onclick: () => openLogbook(j) },
            h("span", { class: "stop-date" }, formatDate(j.when)),
            h("h3", {}, j.title),
            h("span", { class: "stop-place" }, "📍 ", j.place),
            h("span", { class: "stamp" }, STAMP_TEXT[j.status])
          )
        )
      )
    );
    layoutRoute();
  }

  function renderCrew() {
    const stamps = (C.team || []).map((m, i) => {
      const initials = m.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
      const tilt = ((hash(m.name + m.role + i) % 9) - 4) * 0.75; // -3deg … +3deg
      return h("li", { class: "crew-stamp reveal", style: `--tilt:${tilt}deg`, tabindex: "0" },
        m.photo
          ? h("img", { class: "crew-photo", src: m.photo, alt: "", loading: "lazy" })
          : h("span", { class: "crew-photo", "aria-hidden": "true" }, initials),
        h("h3", {}, m.name),
        h("p", { class: "crew-role" }, m.role),
        m.from ? h("p", { class: "crew-from" }, m.from) : null
      );
    });
    $("#stamps").replaceChildren(...stamps);
  }

  function renderJoinAndFooter() {
    const join = $("#join-btn");
    if (C.site.joinUrl) join.href = C.site.joinUrl;
    else join.hidden = true;

    const email = $("#email-btn");
    email.href = `mailto:${C.site.email}`;
    email.textContent = `✉ ${C.site.email}`;

    $("#suggest-link").href =
      `mailto:${C.site.email}?subject=${encodeURIComponent("Journey idea for Seyyah Society")}`;

    $("#year").textContent = new Date().getFullYear();
    $("#socials").replaceChildren(
      ...(C.site.socials || []).map((s) =>
        h("li", {}, h("a", { href: s.url, target: "_blank", rel: "noopener" }, s.label))
      )
    );
  }

  /* ▸ Interactions ------------------------------------------------------- */

  /** Journey detail dialog (FR-4.5). <dialog> gives us Esc-to-close for free. */
  function openLogbook(j) {
    const dlg = $("#logbook");
    $("#logbook-emoji").textContent = j.emoji || "📍";
    $("#logbook-date").textContent = `${formatDate(j.when)} · ${STAMP_TEXT[j.status]}`;
    $("#logbook-title").textContent = j.title;
    $("#logbook-place").textContent = `📍 ${j.place}`;
    $("#logbook-desc").textContent = j.description || "";
    const link = $("#logbook-link");
    link.hidden = !j.link;
    if (j.link) link.href = j.link;
    dlg.showModal();
  }
  function setupLogbook() {
    const dlg = $("#logbook");
    // Clicking the dark backdrop (outside the box) closes the dialog.
    dlg.addEventListener("click", (e) => {
      const r = dlg.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dlg.close();
    });
  }

  /** Filter chips (FR-4.6). */
  function setupFilters() {
    $$("#filters .chip").forEach((chip) =>
      chip.addEventListener("click", () => {
        $$("#filters .chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        renderStops(chip.dataset.filter);
      })
    );
  }

  /* ---- The route (FR-4.1 – 4.3, 4.7) ----
     1. Find the centre of every pin on screen.
     2. Join them with smooth curves → an SVG path.
     3. On scroll, reveal that path up to "progress" and move the traveler.  */
  const route = { length: 0, pinYs: [] };

  function layoutRoute() {
    const box = $("#route");
    const svg = $("#route-svg");
    const pins = $$(".stop-pin", box);
    if (!pins.length) return;

    const origin = box.getBoundingClientRect();
    const pts = pins.map((p) => {
      const r = p.getBoundingClientRect();
      return { x: r.left + r.width / 2 - origin.left, y: r.top + r.height / 2 - origin.top };
    });

    // Start a little above the first pin and end a little below the last one.
    const first = pts[0], last = pts[pts.length - 1];
    const all = [{ x: first.x, y: first.y - 60 }, ...pts, { x: last.x, y: last.y + 60 }];

    // Each segment is a cubic Bézier curve with vertical "handles" → an S-shaped road.
    let d = `M ${all[0].x} ${all[0].y}`;
    for (let i = 1; i < all.length; i++) {
      const a = all[i - 1], b = all[i];
      const midY = (a.y + b.y) / 2;
      d += ` C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
    }

    svg.setAttribute("viewBox", `0 0 ${origin.width} ${origin.height}`);
    $("#route-bg").setAttribute("d", d);
    const line = $("#route-line");
    line.setAttribute("d", d);
    route.length = line.getTotalLength();
    line.style.strokeDasharray = route.length;
    route.pinYs = pts.map((p) => p.y);
    updateRoute();
  }

  function updateRoute() {
    if (!route.length) return;
    const box = $("#route").getBoundingClientRect();
    // progress = 0 when the route's top reaches the middle of the screen, 1 at its bottom.
    const progress = reduceMotion ? 1 : clamp((innerHeight * 0.6 - box.top) / box.height, 0, 1);
    const line = $("#route-line");
    line.style.strokeDashoffset = route.length * (1 - progress);

    const pt = line.getPointAtLength(route.length * progress);
    $("#traveler").setAttribute("transform", `translate(${pt.x} ${pt.y})`);

    $$(".stop", $("#stops")).forEach((stop, i) =>
      stop.classList.toggle("is-reached", pt.y >= route.pinYs[i] - 4)
    );
  }

  /* ---- Compass (FR-2.3) ---- */
  function setupCompass() {
    // Draw the tick marks around the dial once.
    const ticks = $("#compass-ticks");
    const NS = "http://www.w3.org/2000/svg";
    for (let i = 0; i < 72; i++) {
      const a = (i * 5 * Math.PI) / 180;
      const major = i % 9 === 0;
      const r1 = 94, r2 = major ? 85 : 89; // between the outer rim and the dashed ring
      const line = document.createElementNS(NS, "line");
      line.setAttribute("x1", 100 + r1 * Math.sin(a)); line.setAttribute("y1", 100 - r1 * Math.cos(a));
      line.setAttribute("x2", 100 + r2 * Math.sin(a)); line.setAttribute("y2", 100 - r2 * Math.cos(a));
      if (major) line.setAttribute("class", "major");
      ticks.append(line);
    }

    const needle = $("#needle");
    const compass = $(".compass");
    let current = 0, target = 0, lastMove = -Infinity;

    window.addEventListener("pointermove", (e) => {
      const r = compass.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      target = (Math.atan2(dy, dx) * 180) / Math.PI + 90; // +90 because the needle points up
      lastMove = performance.now();
    }, { passive: true });

    if (reduceMotion) return; // keep the needle still for people who prefer less motion

    (function tick(now) {
      if (now - lastMove > 2500) target = Math.sin(now / 1400) * 25; // idle drift
      // Turn the shortest way round (e.g. 350° → 10° goes +20°, not −340°).
      const diff = ((target - current + 540) % 360) - 180;
      current += diff * 0.08;
      needle.style.transform = `rotate(${current}deg)`;
      requestAnimationFrame(tick);
    })(performance.now());
  }

  /* ---- "Where next?" spinner (FR-5) ---- */
  function setupSpinner() {
    const ideas = C.ideas || [];
    const btn = $("#spin-btn");
    const box = $("#spin-result");
    if (ideas.length < 2) { btn.disabled = true; return; }
    let lastIndex = -1;

    const show = (idea) => {
      $(".spin-emoji", box).textContent = idea.emoji;
      $(".spin-place", box).textContent = idea.place;
      $(".spin-why", box).textContent = idea.why;
    };

    btn.addEventListener("click", () => {
      let pick;
      do pick = Math.floor(Math.random() * ideas.length); while (pick === lastIndex);
      lastIndex = pick;

      if (reduceMotion) { show(ideas[pick]); return; }

      btn.disabled = true;
      box.classList.remove("is-landed");
      box.classList.add("is-spinning");
      box.setAttribute("aria-busy", "true");
      let step = 0;
      const steps = 14;
      (function flick() {
        show(ideas[(pick + steps - step) % ideas.length]); // cycles, ends exactly on pick
        if (step++ < steps) setTimeout(flick, 40 + step * step * 1.6); // slows down like a wheel
        else {
          show(ideas[pick]);
          box.classList.remove("is-spinning");
          box.classList.add("is-landed");
          box.removeAttribute("aria-busy");
          btn.disabled = false;
          btn.textContent = "Spin again";
        }
      })();
    });
  }

  /* ---- Theme toggle (FR-1.3) ---- */
  function setupTheme() {
    const root = document.documentElement;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
    const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches;
    const sync = () => {
      $(".theme-toggle").setAttribute("aria-label", isDark() ? "Switch to day theme" : "Switch to night theme");
      $('meta[name="theme-color"]').setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim());
    };
    $(".theme-toggle").addEventListener("click", () => {
      root.dataset.theme = isDark() ? "light" : "dark";
      try { localStorage.setItem("seyyah-theme", root.dataset.theme); } catch (e) { /* private mode */ }
      sync();
    });
    systemDark.addEventListener("change", sync);
    sync();
  }

  /* ---- Mobile menu (FR-1.2) ---- */
  function setupMenu() {
    const btn = $(".menu-toggle");
    const links = $("#nav-links");
    const set = (open) => { btn.setAttribute("aria-expanded", String(open)); links.classList.toggle("is-open", open); };
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
    links.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  }

  /* ---- Fade-in on scroll + counting stats ---- */
  function setupReveal() {
    const countUp = (el) => {
      const end = Number(el.dataset.count);
      const start = performance.now();
      (function step(now) {
        const t = clamp((now - start) / 1200, 0, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3))); // ease-out
        if (t < 1) requestAnimationFrame(step);
      })(start);
    };

    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach((el) => el.classList.add("is-visible"));
      $$("[data-count]").forEach((el) => (el.textContent = el.dataset.count));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (!reduceMotion) $$("[data-count]", entry.target).forEach(countUp);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    $$(".reveal").forEach((el) => io.observe(el));
  }

  /* ▸ Start -------------------------------------------------------------- */

  renderBindings();
  renderHeroExtras();
  renderPostcards();
  renderCrew();
  renderJoinAndFooter();
  renderStops("all");

  setupLogbook();
  setupFilters();
  setupCompass();
  setupSpinner();
  setupTheme();
  setupMenu();
  setupReveal(); // last, so it also sees the elements rendered above

  // Keep the route correct while scrolling, resizing, and once fonts have loaded.
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateRoute(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", layoutRoute);
  if (document.fonts) document.fonts.ready.then(layoutRoute);
  if ("ResizeObserver" in window) new ResizeObserver(layoutRoute).observe($("#route"));
})();
