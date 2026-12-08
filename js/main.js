/* ==========================================================================
   SEYYAH SOCIETY — BEHAVIOUR
   Reads the content from js/content.js (window.SEYYAH) and builds the page.
   You normally do NOT need to edit this file to change content.

   Map of this file (search for the ▸ markers):
   ▸ Helpers         small tools used everywhere
   ▸ Data prep       sort events, work out next / upcoming / past
   ▸ Render          one function per section
   ▸ Porthole        the animated logo scene (FR-2)
   ▸ Story viewer    Instagram-style highlights (FR-4)
   ▸ Halaqa nights   the regular circle and its week strip (FR-10)
   ▸ Gatherings      flyer wall, details dialog, calendar file (FR-5)
   ▸ Moon            Hijri date, moon phase, countdowns (FR-6)
   ▸ Friday Letter   newsletter sign-up form (FR-9.8)
   ▸ Page chrome     theme, menu, fade-in
   ▸ Start           runs everything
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
  const SVG_NS = "http://www.w3.org/2000/svg";
  const locale = C.site.locale || "en-US";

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

  /** Same idea for SVG elements, which need a special "namespace". */
  function svg(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  /** Reads a nested value like "site.greeting.arabic" from the content. */
  const get = (path) => path.split(".").reduce((obj, key) => (obj == null ? obj : obj[key]), C);

  /** "2026-03-23" → Date at local midnight (avoids time-zone surprises). */
  function parseDate(str) {
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  const formatDate = (date, opts = { weekday: "long", month: "long", day: "numeric", year: "numeric" }) =>
    date.toLocaleDateString(locale, opts);

  /** "18:00" on a given day → "6:00 PM" */
  function formatClock(date, hhmm) {
    const [hh, mm] = hhmm.split(":").map(Number);
    const d = new Date(date);
    d.setHours(hh, mm);
    return d.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
  }
  /** event.time "18:00-21:00" → "6:00 PM – 9:00 PM" (or "" when there is no time) */
  function timeRange(e) {
    if (!e.time) return "";
    const [start, end] = e.time.split("-");
    return end ? `${formatClock(e.when, start)} – ${formatClock(e.when, end)}` : formatClock(e.when, start);
  }

  // n = days until the first day. Negative means a several-day gathering has already started (FR-5.8).
  const daysWord = (n) => (n < 0 ? "happening now" : n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);

  /** Tiny deterministic random numbers, so the stars are in the same place every visit. */
  function seededRandom(seed) {
    return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  }

  /** Closes a <dialog> when the dark backdrop (outside the box) is clicked. */
  function closeOnBackdrop(dialog) {
    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dialog.close();
    });
  }

  /* ▸ Data prep ---------------------------------------------------------- */

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const DAY = 24 * 60 * 60 * 1000;

  // We store facts (dates) and derive conclusions (status) — so nothing goes stale.
  // "when" = first day, "end" = last day (the same day unless endDate is given, FR-5.8).
  // A gathering only becomes "past" once its LAST day is over, so a retreat never
  // shows as past while the sisters are still there.
  const allEvents = (C.events || []).map((e) => ({ ...e, when: parseDate(e.date), end: parseDate(e.endDate || e.date) }));
  const isMultiDay = (e) => e.end > e.when;
  const upcoming = allEvents.filter((e) => e.end >= today).sort((a, b) => a.when - b.when);
  const past = allEvents.filter((e) => e.end < today).sort((a, b) => b.when - a.when);
  upcoming.forEach((e, i) => (e.status = i === 0 ? "next" : "upcoming"));
  past.forEach((e) => (e.status = "past"));
  const events = [...upcoming, ...past]; // FR-5.2: soonest first, then most recent past
  const nextEvent = upcoming[0];

  const STATUS = { next: "Next", upcoming: "Upcoming", past: "Past" };

  /* ▸ Render ------------------------------------------------------------- */

  /** Fills every element that has data-bind="some.path" with that text. */
  function renderBindings() {
    $$("[data-bind]").forEach((el) => {
      const value = get(el.dataset.bind);
      if (value != null) el.textContent = value;
    });
    document.title = C.site.name;
  }

  function renderLinks() {
    $$(".join-link").forEach((a) => (a.href = C.site.joinUrl || C.site.instagram));
    $$(".insta-link").forEach((a) => (a.href = C.site.instagram));
    if (C.site.email) {
      const mail = $("#email-link");
      mail.href = `mailto:${C.site.email}`;
      mail.textContent = C.site.email;
      mail.hidden = false;
    }
    $("#year").textContent = new Date().getFullYear();

    const partners = C.partners || [];
    if (partners.length) {
      $("#partners").replaceChildren(
        "In partnership with ",
        ...partners.flatMap((p, i) => [
          i ? " · " : "",
          p.url ? h("a", { href: p.url, target: "_blank", rel: "noopener" }, p.name) : p.name,
        ])
      );
    }
  }

  /** FR-2.5 — "Next gathering: Title — in 3 days" */
  function renderNextBadge() {
    if (!nextEvent) return;
    const days = Math.round((nextEvent.when - today) / DAY);
    const badge = $("#next-badge");
    badge.replaceChildren(
      h("span", { "aria-hidden": "true" }, "🌙"),
      h("span", {}, "Next gathering: ", h("strong", {}, nextEvent.title), ` — ${daysWord(days)}`)
    );
    badge.hidden = false;
  }

  /** FR-2.6 — the motto banner. Two identical halves make the scroll loop seamless. */
  function renderMotto() {
    const words = C.motto || [];
    const group = (hidden) =>
      h("div", { class: "motto-group", "aria-hidden": hidden ? "true" : null },
        ...[0, 1, 2].flatMap(() => words.flatMap((w) => [
          h("span", { class: "motto-word" }, w),
          h("span", { class: "motto-sep", "aria-hidden": "true" }, "♡"),
        ]))
      );
    $("#motto-track").replaceChildren(...(reduceMotion ? [group(false)] : [group(false), group(true)]));
  }

  function renderPillars() {
    $("#pillars").replaceChildren(
      ...(C.pillars || []).map((p) =>
        h("li", { class: "pillar reveal" },
          h("div", { class: "pillar-icon", "aria-hidden": "true" }, p.icon),
          h("h3", {}, p.title),
          h("p", {}, p.text),
          h("ul", { class: "tags", "aria-label": "For example" }, ...(p.examples || []).map((x) => h("li", {}, x)))
        )
      )
    );
  }

  function renderHighlights() {
    $("#highlight-row").replaceChildren(
      ...(C.highlights || []).map((hl, i) =>
        h("li", { class: "highlight reveal" },
          h("button", { type: "button", "aria-label": `${hl.title} — watch story`, onclick: () => openStory(i) },
            h("span", { class: "highlight-ring", "aria-hidden": "true" },
              h("span", { class: "highlight-inner" }, hl.cover)
            ),
            h("span", { class: "highlight-label", "aria-hidden": "true" }, hl.title)
          )
        )
      )
    );
  }

  function renderTeam() {
    const team = C.team || [];
    if (!team.length) return; // FR-7.2: hidden when empty
    $("#team").hidden = false;
    $("#team-list").replaceChildren(
      ...team.map((m) => {
        const initials = m.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
        return h("li", { class: "member reveal" },
          m.photo
            ? h("img", { class: "member-photo", src: m.photo, alt: "", loading: "lazy" })
            : h("span", { class: "member-photo", "aria-hidden": "true" }, initials),
          h("h3", {}, m.name),
          h("p", {}, m.role)
        );
      })
    );
  }

  function renderInvite() {
    $("#invite-details").replaceChildren(
      ...(C.join || []).map((row) => h("div", {}, h("dt", {}, row.label), h("dd", {}, row.text)))
    );
  }

  /* ▸ Porthole (FR-2.1, FR-2.2) ----------------------------------------- */

  /**
   * A wave as an SVG path: a chain of curves, one wavelength = 160 units.
   * "Q" draws the first hump, then each "T" automatically mirrors the previous
   * curve, so the line keeps going up-down-up-down.
   */
  function wavePath(baseY, amp) {
    let d = `M 0 ${baseY} Q 40 ${baseY - amp} 80 ${baseY}`;
    for (let x = 160; x <= 560; x += 80) d += ` T ${x} ${baseY}`;
    return d + " L 560 400 L 0 400 Z";
  }

  function setupPorthole() {
    $("#wave-back").setAttribute("d", wavePath(246, 12));
    $("#wave-mid").setAttribute("d", wavePath(272, 14));
    $("#wave-front").setAttribute("d", wavePath(302, 9));

    // Stars in the sky (fixed positions thanks to the seeded random generator).
    const rand = seededRandom(7);
    const stars = $("#stars");
    for (let i = 0; i < 26; i++) {
      stars.append(svg("circle", {
        cx: (40 + rand() * 320).toFixed(1),
        cy: (40 + rand() * 170).toFixed(1),
        r: (0.7 + rand() * 1.5).toFixed(2),
        style: `animation-delay:${(rand() * 3).toFixed(2)}s`,
      }));
    }

    // Text running around the circle, built from the content.
    const ring = `${C.site.name} ✦ ${C.site.location} ✦ `;
    $("#ring-text").textContent = ring + ring;
    $(".ring-text text").setAttribute("textLength", "1150");

    const boat = $("#boat");
    const BASE_Y = 262;
    if (reduceMotion) {
      boat.setAttribute("transform", `translate(200 ${BASE_Y})`);
      return;
    }

    // The boat eases towards the pointer — "linear interpolation": each frame it
    // moves 4% of the remaining distance, which looks smooth and natural.
    const porthole = $("#porthole");
    let x = 200, targetX = 200, lastMove = -Infinity, visible = true;
    window.addEventListener("pointermove", (e) => {
      const r = porthole.getBoundingClientRect();
      targetX = clamp(((e.clientX - r.left) / r.width) * 400, 110, 290);
      lastMove = performance.now();
    }, { passive: true });

    // Don't spend battery animating when the hero is scrolled away.
    new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(porthole);

    (function frame(now) {
      if (visible) {
        if (now - lastMove > 3000) targetX = 200 + Math.sin(now / 2600) * 55; // idle drifting
        const speed = (targetX - x) * 0.04;
        x += speed;
        const y = BASE_Y + Math.sin(now / 520) * 4;
        const tilt = Math.sin(now / 700) * 3 + clamp(speed * 2, -8, 8);
        boat.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(2)})`);
      }
      requestAnimationFrame(frame);
    })(performance.now());
  }

  /* ▸ Story viewer (FR-4.2, FR-4.3) ------------------------------------- */

  const STORY_MS = 5000;
  const story = { hi: 0, si: 0, elapsed: 0, paused: false, last: 0 };

  function openStory(highlightIndex) {
    story.hi = highlightIndex;
    story.si = 0;
    story.paused = false;
    syncPauseButton();
    showSlide();
    $("#story").showModal();
    story.last = performance.now();
    requestAnimationFrame(storyFrame);
  }

  function showSlide() {
    const hl = C.highlights[story.hi];
    const slide = hl.slides[story.si];
    story.elapsed = 0;
    $("#story-title").textContent = hl.title;
    $("#story-cover").textContent = hl.cover;
    $("#story-heading").textContent = slide.heading;
    $("#story-text").textContent = slide.text;
    $("#story-bars").replaceChildren(
      ...hl.slides.map((_, i) =>
        h("div", { class: "story-bar" },
          h("span", { style: `width:${i < story.si || (reduceMotion && i === story.si) ? 100 : 0}%` })
        )
      )
    );
  }

  /** Runs every frame while the story is open: fills the current bar, then moves on. */
  function storyFrame(now) {
    const dialog = $("#story");
    if (!dialog.open) return;
    const dt = now - story.last;
    story.last = now;
    if (!story.paused && !reduceMotion) {
      story.elapsed += dt;
      const bar = $$(".story-bar span", dialog)[story.si];
      if (bar) bar.style.width = `${Math.min(100, (story.elapsed / STORY_MS) * 100)}%`;
      if (story.elapsed >= STORY_MS) nextSlide();
    }
    requestAnimationFrame(storyFrame);
  }

  function nextSlide() {
    const hl = C.highlights[story.hi];
    if (story.si < hl.slides.length - 1) story.si++;
    else if (story.hi < C.highlights.length - 1) { story.hi++; story.si = 0; } // like Instagram: on to the next highlight
    else return $("#story").close();
    showSlide();
  }

  function prevSlide() {
    if (story.si > 0) story.si--;
    else if (story.hi > 0) { story.hi--; story.si = C.highlights[story.hi].slides.length - 1; }
    showSlide();
  }

  function syncPauseButton() {
    const btn = $("#story-pause");
    btn.hidden = reduceMotion; // nothing auto-plays, so nothing to pause
    btn.textContent = story.paused ? "▶" : "❚❚";
    btn.setAttribute("aria-label", story.paused ? "Play" : "Pause");
  }

  function setupStory() {
    const dialog = $("#story");
    $("#story-next").addEventListener("click", nextSlide);
    $("#story-prev").addEventListener("click", prevSlide);
    $("#story-close").addEventListener("click", () => dialog.close());
    $("#story-pause").addEventListener("click", () => { story.paused = !story.paused; syncPauseButton(); });
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
    });
    closeOnBackdrop(dialog);
  }

  /* ▸ Halaqa nights (FR-10) ---------------------------------------------- */

  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  /**
   * The section stays hidden unless content.js has a "halaqa" block (FR-10.4).
   * The week strip is built from one fact, the weekday's name, so changing the
   * day in content.js moves the highlight by itself.
   */
  function renderHalaqa() {
    const H = C.halaqa;
    if (!H) return;
    $("#halaqa").hidden = false;
    $("#nav-halaqa").hidden = false;

    $("#halaqa-week").replaceChildren(
      ...WEEKDAYS.map((day) => {
        const now = day === H.day;
        const before = !now && day === H.previousDay; // FR-10.3: where it used to be
        return h("li", { class: now ? "is-on" : before ? "was-on" : null },
          h("span", { class: "week-dot" }, now ? "☾" : day[0]),
          h("span", { class: "week-tag" }, now ? day.slice(0, 3) : before ? "before" : "")
        );
      })
    );

    if (H.note) {
      const note = $("#halaqa-note");
      note.textContent = H.note;
      note.hidden = false;
    }
  }

  /* ▸ Gatherings (FR-5) -------------------------------------------------- */

  /** The three lines of the date on a flyer. Several days → "FRI – MON / 18–21 / DECEMBER 2026" (FR-5.8). */
  function flyerDate(e) {
    if (!isMultiDay(e)) {
      return [formatDate(e.when, { weekday: "long" }), e.when.getDate(), formatDate(e.when, { month: "long", year: "numeric" })];
    }
    const sameMonth = e.when.getMonth() === e.end.getMonth() && e.when.getFullYear() === e.end.getFullYear();
    return [
      `${formatDate(e.when, { weekday: "short" })} – ${formatDate(e.end, { weekday: "short" })}`,
      `${e.when.getDate()}–${e.end.getDate()}`,
      sameMonth
        ? formatDate(e.when, { month: "long", year: "numeric" })
        : `${formatDate(e.when, { month: "short" })} – ${formatDate(e.end, { month: "short", year: "numeric" })}`,
    ];
  }
  /** "Friday, December 18, 2026", or for several days "Fri, Dec 18 – Mon, Dec 21, 2026". */
  const whenText = (e) =>
    isMultiDay(e)
      ? `${formatDate(e.when, { weekday: "short", month: "short", day: "numeric" })} – ${formatDate(e.end, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}`
      : formatDate(e.when);

  function renderFlyers(filter = "all") {
    const list = events.filter((e) =>
      filter === "all" ? true : filter === "past" ? e.status === "past" : e.status !== "past"
    );
    $("#flyer-empty").hidden = list.length > 0;
    $("#flyer-wall").replaceChildren(
      ...list.map((e) =>
        h("li", {},
          h("button", { type: "button", class: `flyer flyer--${e.theme} is-${e.status}`, onclick: () => openDetails(e) },
            h("span", { class: "flyer-status" }, STATUS[e.status]),
            h("span", { class: "flyer-paper" },
              h("span", { class: "flyer-brand" }, C.site.name),
              h("span", { class: "flyer-title" }, e.title),
              h("span", { class: "flyer-date" },
                ...flyerDate(e).map((text, i) => h("span", { class: ["fd-wd", "fd-day", "fd-mon"][i] }, text))
              ),
              e.time ? h("span", { class: "flyer-time" }, timeRange(e)) : null,
              h("span", { class: "flyer-place" }, e.place)
            )
          )
        )
      )
    );
  }

  function setupFilters() {
    $$("#filters .chip").forEach((chip) =>
      chip.addEventListener("click", () => {
        $$("#filters .chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        renderFlyers(chip.dataset.filter);
      })
    );
  }

  let openEvent = null;
  function openDetails(e) {
    openEvent = e;
    const days = Math.round((e.when - today) / DAY);
    $("#details-status").textContent =
      e.status === "past" ? "Past gathering" : `${STATUS[e.status]} gathering · ${daysWord(days)}`;
    $("#details-title").textContent = e.title;
    $("#details-when").textContent = [whenText(e), timeRange(e)].filter(Boolean).join(" · ");
    $("#details-where").textContent = e.place;
    $("#details-desc").textContent = e.description || "";
    $("#details-ics").hidden = e.status === "past";
    const link = $("#details-link");
    link.hidden = !e.link;
    if (e.link) link.href = e.link;
    $("#details").showModal();
  }

  /**
   * FR-5.5 — builds an .ics calendar file (a plain-text standard every calendar
   * app understands) and hands it to the browser as a download.
   */
  function downloadIcs(e) {
    const pad = (n) => String(n).padStart(2, "0");
    const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
    let start, end;
    if (e.time) {
      const [a, b] = e.time.split("-");
      start = `DTSTART:${ymd(e.when)}T${a.replace(":", "")}00`;
      end = `DTEND:${ymd(e.end)}T${(b || a).replace(":", "")}00`;
    } else { // no time given → an all-day event (the standard wants the day AFTER the last day as the end)
      start = `DTSTART;VALUE=DATE:${ymd(e.when)}`;
      end = `DTEND;VALUE=DATE:${ymd(addDays(e.end, 1))}`;
    }
    const slug = e.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Seyyah Society//Website//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${e.date}-${slug}@seyyah-society`, `DTSTAMP:${stamp}`, start, end,
      `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.place)}`, `DESCRIPTION:${esc(e.description || "")}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n"); // the standard requires Windows-style line endings

    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = h("a", { href: url, download: `${slug}.ics` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function setupDetails() {
    $("#details-ics").addEventListener("click", () => openEvent && downloadIcs(openEvent));
    closeOnBackdrop($("#details"));
  }

  /* ▸ Moon (FR-6) -------------------------------------------------------- */

  /**
   * Draws the lit part of the moon for a given day of the lunar month.
   * Outline = half of the circle (the lit edge) + half of an ellipse (the
   * shadow line). The ellipse's width is r·|cos(phase)|: thin at the half moon,
   * full-width at new and full moon.
   */
  function moonPath(lunarDay, cx = 60, cy = 60, r = 50) {
    const phase = (lunarDay % 29.53) / 29.53;     // 0 = new, 0.5 = full
    const k = Math.cos(2 * Math.PI * phase);       // 1 → -1 → 1
    const rx = (r * Math.abs(k)).toFixed(2);
    const waxing = phase < 0.5;                     // growing: lit on the right
    const edgeSweep = waxing ? 1 : 0;
    const shadowSweep = waxing ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
    return `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${edgeSweep} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${shadowSweep} ${cx} ${cy - r} Z`;
  }

  function setupMoon() {
    let numeric, long;
    try {
      numeric = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" });
      long = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" });
    } catch (err) {
      return; // FR-6.4: no Hijri support → keep the section hidden
    }
    if (!numeric.resolvedOptions().calendar.startsWith("islamic")) return;

    const hijri = (date) => {
      const p = {};
      for (const part of numeric.formatToParts(date)) p[part.type] = part.value;
      return { day: Number(p.day), month: Number(p.month) };
    };
    const now = hijri(today);
    if (!now.day || !now.month) return;

    $("#moon").hidden = false;
    $("#hijri-date").textContent = long.format(today);
    $("#moon-lit").setAttribute("d", moonPath(now.day));

    // FR-6.2: walk forward day by day until each Hijri date is found.
    const targets = [
      { name: "Ramadan", month: 9, day: 1 },
      { name: "Eid al-Fitr", month: 10, day: 1 },
      { name: "Eid al-Adha", month: 12, day: 10 },
    ];
    for (let i = 0; i <= 400 && targets.some((t) => t.inDays == null); i++) {
      const hd = hijri(addDays(today, i));
      for (const t of targets) if (t.inDays == null && hd.month === t.month && hd.day === t.day) t.inDays = i;
    }
    $("#countdowns").replaceChildren(
      ...targets
        .filter((t) => t.inDays != null)
        .sort((a, b) => a.inDays - b.inDays)
        .map((t) =>
          h("li", {},
            h("strong", {}, t.inDays === 0 ? "Today" : t.inDays === 1 ? "1 day" : `${t.inDays} days`),
            h("span", {}, `until ${t.name}`)
          )
        )
    );

    // FR-6.3: the greetings the society posts on special days.
    const occ = C.occasions || {};
    const greet = $("#moon-greeting");
    let message = null;
    if (now.month === 9) message = [`${occ.ramadan} — day ${now.day}`];
    else if ((now.month === 10 && now.day <= 3) || (now.month === 12 && now.day >= 10 && now.day <= 13))
      message = [occ.eid.text, h("span", { lang: "ar", dir: "rtl" }, occ.eid.arabic), h("small", {}, occ.eid.meaning)];
    else if (now.month === 1 && now.day <= 2) message = [occ.muharram];
    else if (now.month === 3 && now.day === 12) message = [occ.mawlid];
    if (message) {
      greet.replaceChildren(...message);
      greet.hidden = false;
    }
  }

  /* ▸ Friday Letter sign-up (FR-9.8) ------------------------------------ */

  /**
   * The form is a plain HTML form that posts straight to Buttondown — no
   * JavaScript needed to submit it. We only switch it on once a username is set;
   * Buttondown then handles the confirmation email (double opt-in).
   */
  function setupLetter() {
    const username = (C.newsletter || {}).buttondownUsername;
    if (!username) return; // not set up yet → the "opens soon" note stays visible
    const form = $("#letter-form");
    form.action = `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(username)}`;
    form.hidden = false;
    $("#letter-privacy").hidden = false;
    $("#letter-soon").hidden = true;
  }

  /* ▸ Page chrome -------------------------------------------------------- */

  function setupTheme() {
    const root = document.documentElement;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
    const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches);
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

  function setupMenu() {
    const btn = $(".menu-toggle");
    const links = $("#nav-links");
    const set = (open) => { btn.setAttribute("aria-expanded", String(open)); links.classList.toggle("is-open", open); };
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
    links.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  }

  /** Fade sections in as they scroll into view (IntersectionObserver = no scroll math). */
  function setupReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window)) return items.forEach((el) => el.classList.add("is-visible"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }

  /* ▸ Start -------------------------------------------------------------- */

  renderBindings();
  renderLinks();
  renderNextBadge();
  renderMotto();
  renderPillars();
  renderHighlights();
  renderHalaqa();
  renderFlyers("all");
  renderTeam();
  renderInvite();

  setupPorthole();
  setupStory();
  setupFilters();
  setupDetails();
  setupMoon();
  setupLetter();
  setupTheme();
  setupMenu();
  setupReveal(); // last, so it also sees everything rendered above
})();
