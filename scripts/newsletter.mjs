/* ==========================================================================
   THE FRIDAY LETTER (FR-9)
   Builds the weekly newsletter from js/content.js and, optionally, emails it.

   Usage
     node scripts/newsletter.mjs                     preview the coming Friday → newsletter/preview.html
     node scripts/newsletter.mjs --date 2026-11-27   preview a specific Friday
     node scripts/newsletter.mjs --publish           also save it on the website (latest, archive, index)
     node scripts/newsletter.mjs --email draft       create a DRAFT in Buttondown to review  (needs BUTTONDOWN_API_KEY)
     node scripts/newsletter.mjs --email send        email all subscribers (implies --publish) (needs BUTTONDOWN_API_KEY)
     --force                                          send even if this Friday was already emailed

   Map of this file:
   ▸ 1. Options    read the command line
   ▸ 2. Gather     choose this week's reminder, note, past and upcoming gatherings
   ▸ 3. Render     turn that into email-safe HTML (tables + inline styles)
   ▸ 4. Publish    write the web version, the archive and its index
   ▸ 5. Send       hand the email to Buttondown
   ▸ 6. Run        the steps above, in order
   ========================================================================== */

import { parseArgs } from "node:util";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import {
  ROOT, loadContent, todayIn, fridayOnOrAfter, isRealDate, weekday, addDays, daysBetween,
  formatDate, formatTimeRange, hijri, hijriLabel, holidayCountdowns,
} from "./lib/content.mjs";

const TIME_ZONE = "America/Chicago"; // Dallas
const OUT = new URL("newsletter/", ROOT);
const LOG = new URL("log.json", OUT);
const inActions = Boolean(process.env.GITHUB_ACTIONS);

function stop(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}
/** In GitHub Actions, "::warning::" makes the message show up as a yellow box on the run page. */
const warn = (message) => console.log(`${inActions ? "::warning::" : "⚠ "}${message}`);

/* ▸ 1. Options ----------------------------------------------------------- */

const { values: opts } = parseArgs({
  options: {
    date: { type: "string" },
    publish: { type: "boolean", default: false },
    email: { type: "string" },
    force: { type: "boolean", default: false },
  },
});
if (opts.email && !["draft", "send"].includes(opts.email)) stop(`--email must be "draft" or "send", not "${opts.email}"`);
if (opts.date && !isRealDate(opts.date)) stop(`--date must be a real date as YYYY-MM-DD, not "${opts.date}"`);
// A letter that goes to inboxes always goes into the archive too, and the archive's
// log is what stops us from emailing the same Friday twice.
if (opts.email === "send") opts.publish = true;

const C = loadContent();
const N = C.newsletter;
const locale = C.site.locale || "en-US";

/* ▸ 2. Gather ------------------------------------------------------------ */

/** The greeting the society posts on special days (same rules as the website's moon card). */
function occasionFor(iso) {
  const h = hijri(iso);
  const o = C.occasions;
  if (h.month === 9) return `${o.ramadan} — day ${h.day} of Ramadan`;
  if ((h.month === 10 && h.day <= 3) || (h.month === 12 && h.day >= 10 && h.day <= 13)) return o.eid.text;
  if (h.month === 1 && h.day <= 2) return o.muharram;
  if (h.month === 3 && h.day === 12) return o.mawlid;
  return null;
}

/**
 * Everything that goes into one Friday's letter. Pure function: same content +
 * same date → same letter. That makes it easy to preview and to test.
 */
/** The last day of a gathering: its endDate for a retreat or camp, otherwise its only day (FR-5.8). */
const lastDay = (e) => e.endDate || e.date;

function gather(date) {
  const events = [...C.events].sort((a, b) => a.date.localeCompare(b.date));
  const since = addDays(date, -N.recapDays);
  const until = addDays(date, N.lookAheadDays);

  // 2000-01-07 was a Friday, so this counts Fridays since then; "% length" makes the reminders rotate.
  const weekNo = Math.floor(daysBetween("2000-01-07", date) / 7);
  const reminder = N.reminders[((weekNo % N.reminders.length) + N.reminders.length) % N.reminders.length];

  const letter = {
    date,
    hijri: hijriLabel(date),
    occasion: occasionFor(date),
    reminder,
    note: (N.notes || []).find((n) => n.date === date) || null,
    // A gathering counts as "past" only once its last day is over; until then it is still "coming up".
    past: events.filter((e) => lastDay(e) >= since && lastDay(e) < date), // the week behind us
    upcoming: events.filter((e) => lastDay(e) >= date && e.date <= until).slice(0, 4), // what's ahead
    countdowns: holidayCountdowns(date),
  };
  const short = formatDate(date, { month: "short", day: "numeric" }, locale);
  const next = letter.upcoming[0];
  letter.subject = `Jumu'ah Mubarak 🌙 The Friday Letter · ${short}${next ? ` — next: ${next.title}` : ""}`;
  return letter;
}

/* ▸ 3. Render ------------------------------------------------------------ */
/* Email HTML is old-fashioned on purpose: many email apps (Outlook especially)
   ignore <style> blocks, flexbox and grid. Tables + inline styles work everywhere. */

/** Escapes text before it goes into HTML, the email twin of NFR-4.1 (textContent). */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const COLOR = {
  navy: "#1B3A5C", night: "#0F1E35", powder: "#BFD5E9", mist: "#E1EBF3", cream: "#F8F5EE",
  gold: "#D4A445", goldText: "#7A5C14", moon: "#F3DC9B", soft: "#4C6580", white: "#FFFFFF",
};
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Helvetica, Arial, sans-serif";
const ARABIC = "Amiri, 'Traditional Arabic', 'Geeza Pro', serif";

/** Inline text style helper: t(16, SANS, "color:red") → "font-family:…;font-size:16px;…" */
const t = (size, family, extra = "") => `margin:0;font-family:${family};font-size:${size}px;line-height:1.5;${extra}`;
const label = (text) =>
  `<p style="${t(11, SANS, `font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${COLOR.goldText};margin-bottom:6px;`)}">${esc(text)}</p>`;
const heading = (text) => `<h2 style="${t(24, SERIF, `font-weight:bold;line-height:1.2;color:${COLOR.navy};margin-bottom:14px;`)}">${esc(text)}</h2>`;
const button = (href, text) =>
  `<a href="${esc(href)}" style="display:inline-block;background:${COLOR.navy};color:${COLOR.white};font-family:${SANS};font-size:14px;font-weight:bold;text-decoration:none;padding:10px 24px;border-radius:999px;">${esc(text)}</a>`;
const row = (html, padding = "28px 28px 4px") => `<tr><td style="padding:${padding};">${html}</td></tr>`;
const box = (html, style) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;${style}"><tr><td style="padding:16px 18px;">${html}</td></tr></table>`;

/**
 * The letter itself. `base` is where the website lives: the full https address
 * inside an email, or "../" for the web version (so it also works from disk).
 */
function renderLetter(l, base) {
  const isMultiDay = (e) => lastDay(e) !== e.date;
  const shortDay = (iso) => formatDate(iso, { weekday: "short", month: "short", day: "numeric" }, locale);
  /** "Friday, Dec 18", or for several days "Fri, Dec 18 – Mon, Dec 21" (FR-5.8). */
  const days = (e) => (isMultiDay(e) ? `${shortDay(e.date)} – ${shortDay(lastDay(e))}` : formatDate(e.date, { weekday: "long", month: "short", day: "numeric" }, locale));
  const when = (e) => [days(e), formatTimeRange(e.time, locale)].filter(Boolean).join(" · ");
  const rows = [];

  // Header: the Jumu'ah greeting in both languages and both calendars (FR-9.2)
  rows.push(`<tr><td align="center" style="background:${COLOR.navy};padding:32px 24px 28px;">
    <img src="${esc(base)}assets/logo.png" width="72" height="72" alt="${esc(C.site.name)}" style="display:block;border:0;border-radius:36px;margin:0 auto 14px;">
    <p style="${t(11, SANS, `letter-spacing:4px;text-transform:uppercase;color:${COLOR.powder};`)}">The Friday Letter</p>
    <p dir="rtl" lang="ar" style="${t(32, ARABIC, `color:${COLOR.moon};margin-top:10px;`)}">${esc(N.greeting.arabic)}</p>
    <p style="${t(26, SERIF, `font-style:italic;line-height:1.3;color:${COLOR.white};`)}">${esc(N.greeting.text)}</p>
    <p style="${t(13, SANS, `color:${COLOR.powder};margin-top:10px;`)}">${esc(formatDate(l.date, { weekday: "long", year: "numeric", month: "long", day: "numeric" }, locale))} · ${esc(l.hijri)}</p>
    ${l.occasion ? `<p style="${t(17, SERIF, `color:${COLOR.moon};margin-top:10px;font-weight:bold;`)}">${esc(l.occasion)}</p>` : ""}
  </td></tr>
  <tr><td style="height:4px;line-height:4px;font-size:0;background:${COLOR.gold};">&nbsp;</td></tr>`);

  // Friday reminder
  rows.push(row(box(
    label(`Friday reminder · ${l.reminder.title}`) +
    `<p style="${t(18, SERIF, `color:${COLOR.navy};`)}">${esc(l.reminder.text)}</p>` +
    (l.reminder.arabic ? `<p dir="rtl" lang="ar" style="${t(22, ARABIC, `color:${COLOR.navy};text-align:right;margin-top:10px;`)}">${esc(l.reminder.arabic)}</p>` : ""),
    `background:${COLOR.cream};border-left:4px solid ${COLOR.gold};border-radius:8px;`
  )));

  // A note from the board (FR-9.3)
  if (l.note) {
    rows.push(row(label("A note from the board") + `<p style="${t(18, SERIF, `font-style:italic;color:${COLOR.navy};`)}">“${esc(l.note.text)}”</p>`, "24px 28px 4px"));
  }

  // This week at Seyyah (FR-9.4)
  if (l.past.length) {
    rows.push(row(heading("This week at Seyyah") + l.past.map((e) => box(
      `<p style="${t(12, SANS, `font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:${COLOR.soft};`)}">${esc(when(e))}</p>
       <p style="${t(20, SERIF, `font-weight:bold;color:${COLOR.navy};margin:4px 0;`)}">${esc(e.title)}</p>
       <p style="${t(15, SANS, `color:${COLOR.navy};`)}">${esc(e.recap || e.description || "")}</p>`,
      `border:1px solid ${COLOR.mist};border-radius:10px;margin-bottom:12px;`
    )).join("")));
  }

  // Coming up, with RSVP (FR-9.5)
  const upcomingHtml = l.upcoming.length
    ? l.upcoming.map((e) => {
        // A small gold label when the gathering is today, or a retreat is starting or already running.
        const today = e.date === l.date ? (isMultiDay(e) ? "STARTS TODAY" : "TODAY") : e.date < l.date ? "HAPPENING NOW" : "";
        return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border:1px solid ${COLOR.mist};border-radius:12px;margin-bottom:16px;">
          <tr>
            <td width="72" valign="top" align="center" style="background:${COLOR.mist};border-radius:12px 0 0 12px;padding:14px 4px;">
              <p style="${t(11, SANS, `font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${COLOR.soft};`)}">${esc(formatDate(e.date, { weekday: "short" }, locale))}</p>
              <p style="${t(30, SERIF, `font-weight:bold;line-height:1.1;color:${COLOR.navy};`)}">${esc(formatDate(e.date, { day: "numeric" }, locale))}</p>
              <p style="${t(11, SANS, `font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:${COLOR.soft};`)}">${esc(formatDate(e.date, { month: "short" }, locale))}</p>
            </td>
            <td valign="top" style="padding:14px 16px;">
              ${today ? `<p style="${t(11, SANS, `font-weight:bold;letter-spacing:2px;color:${COLOR.goldText};`)}">${today}</p>` : ""}
              <p style="${t(20, SERIF, `font-weight:bold;line-height:1.25;color:${COLOR.navy};`)}">${esc(e.title)}</p>
              <p style="${t(13, SANS, `color:${COLOR.soft};margin:4px 0 8px;`)}">${esc([isMultiDay(e) ? days(e) : "", formatTimeRange(e.time, locale), e.place].filter(Boolean).join(" · "))}</p>
              <p style="${t(15, SANS, `color:${COLOR.navy};`)}">${esc(e.description || "")}</p>
              <p style="margin:14px 0 0;">${button(e.rsvp || N.defaultRsvp, "RSVP")}
                &nbsp; <a href="${esc(base)}#gatherings" style="font-family:${SANS};font-size:13px;color:${COLOR.navy};">Details</a></p>
            </td>
          </tr>
        </table>`;
      }).join("")
    : `<p style="${t(17, SERIF, `font-style:italic;color:${COLOR.navy};`)}">No gatherings are scheduled yet — new plans are on the way, in shaa Allah. Follow us on Instagram to hear first.</p>`;
  rows.push(row(heading("Coming up") + upcomingHtml, "24px 28px 4px"));

  // Countdown (FR-9.6)
  if (l.countdowns.length) {
    const [first, ...rest] = l.countdowns;
    const phrase = (c) => (c.inDays === 0 ? `${c.name} is today` : `${c.inDays} day${c.inDays === 1 ? "" : "s"} until ${c.name}`);
    rows.push(row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLOR.night};border-radius:12px;"><tr><td align="center" style="padding:18px 16px;">
      <p style="${t(19, SERIF, `color:${COLOR.moon};`)}">🌙 ${esc(phrase(first))}</p>
      ${rest.length ? `<p style="${t(12, SANS, `color:${COLOR.powder};margin-top:4px;`)}">${esc(rest.map(phrase).join(" · "))}</p>` : ""}
    </td></tr></table>`, "20px 28px 0"));
  }

  // Footer. "Read online" (emails only) opens this Friday's own page rather than latest.html,
  // so someone opening an old email still sees that letter (FR-9.7).
  rows.push(`<tr><td align="center" style="padding:28px 28px 32px;">
    <p style="${t(20, SERIF, `font-style:italic;color:${COLOR.navy};margin-bottom:12px;`)}">${esc((C.motto || []).join(" · "))} ♡</p>
    <p style="${t(13, SANS, `color:${COLOR.navy};margin-bottom:8px;`)}">
      <a href="${esc(base)}" style="color:${COLOR.navy};">Website</a> &nbsp;·&nbsp;
      <a href="${esc(C.site.instagram)}" style="color:${COLOR.navy};">Instagram</a>
      ${base.startsWith("http") ? `&nbsp;·&nbsp; <a href="${esc(base)}newsletter/${esc(l.date)}.html" style="color:${COLOR.navy};">Read online</a>` : ""}
    </p>
    <p style="${t(11, SANS, `color:${COLOR.soft};`)}">You are receiving the Friday Letter from ${esc(C.site.name)} because you signed up on our website.</p>
  </td></tr>`);

  // Hidden "preheader": the grey preview line inboxes show next to the subject.
  const preheader = `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(l.reminder.text)}</div>`;
  return `${preheader}<div style="margin:0;padding:24px 12px;background:${COLOR.mist};">
  <table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:${COLOR.white};border-radius:18px;overflow:hidden;">
    ${rows.join("\n")}
  </table>
</div>`;
}

/** A complete web page around the letter (FR-9.7). */
function renderPage(l) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(`The Friday Letter · ${formatDate(l.date, { month: "long", day: "numeric", year: "numeric" }, locale)} · ${C.site.name}`)}</title>
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap">
  <style>body { margin: 0; background: ${COLOR.mist}; } .web-nav { text-align: center; font: 13px ${SANS}; padding: 16px 12px 0; } .web-nav a { color: ${COLOR.navy}; }</style>
</head>
<body>
  <p class="web-nav"><a href="../index.html">← ${esc(C.site.name)}</a> &nbsp;·&nbsp; <a href="index.html">All Friday Letters</a></p>
  ${renderLetter(l, "../")}
</body>
</html>
`;
}

/** newsletter/index.html: a list of every published letter, newest first. */
function renderIndex(log) {
  const items = log.letters.map((x) =>
    `<li><a href="${esc(x.date)}.html">${esc(formatDate(x.date, { weekday: "long", year: "numeric", month: "long", day: "numeric" }, locale))}</a></li>`).join("\n      ");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>The Friday Letter · ${esc(C.site.name)}</title>
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <style>
    body { margin: 0; background: ${COLOR.mist}; color: ${COLOR.navy}; font: 16px/1.6 ${SANS}; }
    main { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
    h1 { font: italic 40px/1.1 ${SERIF}; margin: 8px 0; }
    ul { list-style: none; padding: 0; } li { background: #fff; border-radius: 12px; margin: 0 0 10px; }
    li a { display: block; padding: 14px 18px; color: ${COLOR.navy}; text-decoration: none; font-weight: bold; }
    li a:hover { background: ${COLOR.cream}; border-radius: 12px; }
  </style>
</head>
<body>
  <main>
    <p><a href="../index.html" style="color:${COLOR.navy}">← ${esc(C.site.name)}</a></p>
    <h1>The Friday Letter</h1>
    <p>Every Friday: a Jumu'ah reminder, what we did this week and what's coming up.</p>
    <ul>
      ${items}
    </ul>
  </main>
</body>
</html>
`;
}

/* ▸ 4. Publish ----------------------------------------------------------- */

const readLog = () => (existsSync(LOG) ? JSON.parse(readFileSync(LOG, "utf8")) : { letters: [] });
const writeLog = (log) => writeFileSync(LOG, JSON.stringify(log, null, 2) + "\n");

function publish(letter, page) {
  writeFileSync(new URL(`${letter.date}.html`, OUT), page);
  const log = readLog();
  const entry = log.letters.find((x) => x.date === letter.date);
  if (entry) entry.subject = letter.subject;
  else log.letters.push({ date: letter.date, subject: letter.subject, emailed: false });
  log.letters.sort((a, b) => b.date.localeCompare(a.date)); // newest first
  writeLog(log);
  if (log.letters[0].date === letter.date) writeFileSync(new URL("latest.html", OUT), page);
  writeFileSync(new URL("index.html", OUT), renderIndex(log));
  console.log(`  Published: newsletter/${letter.date}.html (+ latest.html, index.html)`);
}

/* ▸ 5. Send -------------------------------------------------------------- */

/**
 * Creates an email in Buttondown (NFR-5.3). status "draft" = waits in the
 * dashboard for review; "about_to_send" = goes to every subscriber now.
 * This is the only provider-specific code: switching services means rewriting this function.
 */
async function postToButtondown({ subject, html, status, apiKey }) {
  const url = process.env.BUTTONDOWN_API_URL || "https://api.buttondown.com/v1/emails"; // override is for tests
  const response = await fetch(url, {
    signal: AbortSignal.timeout(30_000), // give up after 30 s instead of hanging the workflow
    method: "POST",
    headers: {
      Authorization: `Token ${apiKey}`,
      "Content-Type": "application/json",
      "X-API-Version": "2026-04-01",
      // Buttondown asks API users to confirm once that "about_to_send" really means
      // "email my subscribers now". This script only sends on purpose, so it confirms.
      ...(status === "about_to_send" ? { "X-Buttondown-Live-Dangerously": "true" } : {}),
    },
    // "fancy" tells Buttondown the body is finished HTML (otherwise it would treat it as Markdown).
    body: JSON.stringify({ subject, status, body: `<!-- buttondown-editor-mode: fancy -->\n${html}` }),
  }).catch((err) => {
    // fetch only says "fetch failed"; the real reason (DNS, timeout, …) hides in err.cause.
    throw new Error(`Could not reach Buttondown (${err.cause?.code || err.cause?.message || err.name}). Nothing was sent.`);
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`Buttondown answered ${response.status}: ${text.slice(0, 400)}`);
  return JSON.parse(text);
}

async function email(letter, html, mode) {
  const apiKey = process.env.BUTTONDOWN_API_KEY;
  if (!apiKey) {
    warn("BUTTONDOWN_API_KEY is not set, so no email was sent. The web version was still built. See README → \"The Friday Letter\".");
    return;
  }
  if (mode === "send" && !opts.force && readLog().letters.find((x) => x.date === letter.date)?.emailed) {
    console.log(`  Already emailed the letter for ${letter.date} — not sending it twice (use --force to resend).`);
    return;
  }
  const result = await postToButtondown({ subject: letter.subject, html, status: mode === "send" ? "about_to_send" : "draft", apiKey });
  if (mode === "draft") {
    console.log(`  ✎ Draft created in Buttondown (id ${result.id}). Review it in your Buttondown dashboard.`);
    return;
  }
  const log = readLog();
  Object.assign(log.letters.find((x) => x.date === letter.date), { emailed: true, emailId: result.id });
  writeLog(log);
  console.log(`  ✉ Sent to subscribers (Buttondown id ${result.id}).`);
}

/* ▸ 6. Run --------------------------------------------------------------- */

const date = opts.date || fridayOnOrAfter(todayIn(TIME_ZONE));
if (weekday(date) !== 5) warn(`${date} is not a Friday — building it anyway.`);

if (N.paused && (opts.publish || opts.email)) {
  console.log("⏸ The Friday Letter is paused (newsletter.paused = true in js/content.js). Nothing published or sent.");
  process.exit(0);
}

const letter = gather(date);
mkdirSync(OUT, { recursive: true });
const page = renderPage(letter);
writeFileSync(new URL("preview.html", OUT), page);

const titles = (list) => (list.length ? list.map((e) => `${e.title} (${e.date})`).join(", ") : "—");
console.log(`✓ The Friday Letter for ${formatDate(date, { weekday: "long", year: "numeric", month: "long", day: "numeric" }, locale)}`);
console.log(`  Subject:   ${letter.subject}`);
console.log(`  Reminder:  ${letter.reminder.title}${letter.note ? "   + note from the board" : ""}`);
console.log(`  This week: ${titles(letter.past)}`);
console.log(`  Coming up: ${titles(letter.upcoming)}`);
console.log("  Preview:   newsletter/preview.html");

try {
  if (opts.publish) publish(letter, page);
  if (opts.email) await email(letter, renderLetter(letter, C.site.url), opts.email);
} catch (err) {
  stop(err.message);
}
