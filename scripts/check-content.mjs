// Content checker (NFR-1.4)
// Run:  node scripts/check-content.mjs
// It loads js/content.js the same way the browser does and checks for common mistakes.
// Exit code 0 = all good, 1 = something to fix (CI uses this to stop a broken deploy).

import { readFileSync } from "node:fs";
import { ROOT, loadContent, isRealDate } from "./lib/content.mjs";

const errors = [];
const fail = (msg) => errors.push(msg);

// 1. Does the file even run? (catches missing commas, quotes, brackets)
let C;
try {
  C = loadContent();
} catch (err) {
  console.error("✗ js/content.js has a problem:\n ", err.message);
  console.error("  Tip: look for a missing comma, quote or bracket near the line mentioned above.");
  process.exit(1);
}

// 2. Small helpers
const THEMES = ["sea", "botanical", "night", "sky", "toile", "gingham", "candy", "dawn", "lantern", "blush", "frost"];
const isText = (v) => typeof v === "string" && v.trim() !== "";
const isUrl = (v) => /^(https:\/\/|mailto:)/.test(v); // https only: safe in emails, no "javascript:" tricks
function isTimeRange(s) {
  const m = /^(\d{2}):(\d{2})(?:-(\d{2}):(\d{2}))?$/.exec(s);
  if (!m) return false;
  const ok = (hh, mm) => hh == null || (Number(hh) < 24 && Number(mm) < 60);
  return ok(m[1], m[2]) && ok(m[3], m[4]);
}
function requireFields(list, name, fields) {
  if (!Array.isArray(list)) return fail(`${name} must be a list [ ... ]`);
  list.forEach((item, i) => {
    for (const f of fields) if (!isText(item?.[f])) fail(`${name}[${i}] is missing "${f}"`);
  });
}
const isPositiveInt = (n) => Number.isInteger(n) && n > 0;

// 3. The checks
for (const f of ["name", "bio", "location", "instagram", "url"]) if (!isText(C.site?.[f])) fail(`site.${f} is missing`);
for (const f of ["arabic", "meaning"]) if (!isText(C.site?.greeting?.[f])) fail(`site.greeting.${f} is missing`);
for (const f of ["instagram", "joinUrl", "url"]) if (C.site?.[f] && !isUrl(C.site[f])) fail(`site.${f} should start with https://`);
if (C.site?.url && !C.site.url.endsWith("/")) fail(`site.url should end with "/" (e.g. "https://example.github.io/seyyah_website/")`);
if (C.site?.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(C.site.email)) fail(`site.email "${C.site.email}" doesn't look like an email`);

if (!Array.isArray(C.motto) || !C.motto.every(isText)) fail("motto must be a list of short phrases");
requireFields(C.pillars, "pillars", ["icon", "title", "text"]);

requireFields(C.highlights, "highlights", ["title", "cover"]);
(C.highlights || []).forEach((hl, i) => {
  if (!Array.isArray(hl.slides) || !hl.slides.length) fail(`highlights[${i}] ("${hl.title}") needs at least one slide`);
  else requireFields(hl.slides, `highlights[${i}].slides`, ["heading", "text"]);
});

requireFields(C.events, "events", ["date", "title", "place", "theme"]);
(C.events || []).forEach((e, i) => {
  const name = `events[${i}] ("${e.title}")`;
  if (e.date && !isRealDate(e.date)) fail(`${name} has date "${e.date}" — use a real date as YYYY-MM-DD`);
  if (e.endDate != null && !isRealDate(e.endDate)) fail(`${name} has endDate "${e.endDate}" — use a real date as YYYY-MM-DD (or remove it for a one-day gathering)`);
  else if (e.endDate && e.date && e.endDate < e.date) fail(`${name} ends (${e.endDate}) before it starts (${e.date})`);
  if (e.time && !isTimeRange(e.time)) fail(`${name} has time "${e.time}" — use 24-hour "HH:MM-HH:MM", e.g. "18:00-21:00"`);
  if (e.theme && !THEMES.includes(e.theme)) fail(`${name} has theme "${e.theme}" — choose one of: ${THEMES.join(", ")}`);
  for (const f of ["link", "rsvp"]) if (e[f] && !isUrl(e[f])) fail(`${name} ${f} should start with https://`);
  if (e.recap != null && !isText(e.recap)) fail(`${name} recap should be a sentence in quotes (or remove it)`);
});

// Halaqa Nights (FR-10). The block is optional: without it the section is simply hidden.
if (C.halaqa != null) {
  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const H = C.halaqa;
  for (const f of ["title", "when", "place", "text"]) if (!isText(H[f])) fail(`halaqa.${f} is missing`);
  if (!WEEKDAYS.includes(H.day)) fail(`halaqa.day is "${H.day}" — write the weekday in full with a capital, e.g. "Sunday"`);
  if (H.previousDay != null && !WEEKDAYS.includes(H.previousDay)) fail(`halaqa.previousDay is "${H.previousDay}" — write a weekday like "Monday", or remove the line`);
  if (H.previousDay != null && H.previousDay === H.day) fail(`halaqa.previousDay is the same as halaqa.day — remove previousDay`);
  if (H.note != null && !isText(H.note)) fail("halaqa.note should be a sentence in quotes (or remove it)");
}

if (!isText(C.occasions?.note)) fail("occasions.note is missing");
requireFields(C.join, "join", ["label", "text"]);
if (!Array.isArray(C.team)) fail("team must be a list (it may be empty: [])");
else requireFields(C.team, "team", ["name", "role"]);
requireFields(C.partners || [], "partners", ["name"]);

// Link previews (FR-1.4): the site's address is written twice, in content.js and in the
// preview tags of index.html (robots can't run JavaScript). Make sure the two agree.
if (isText(C.site?.url)) {
  const page = readFileSync(new URL("index.html", ROOT), "utf8");
  const tags = { "og:url": C.site.url, "og:image": `${C.site.url}assets/logo.png` };
  for (const [tag, expected] of Object.entries(tags)) {
    if (!page.includes(`<meta property="${tag}" content="${expected}"`))
      fail(`index.html: the "${tag}" preview tag should be "${expected}" (it must match site.url)`);
  }
  if (!page.includes(`<link rel="canonical" href="${C.site.url}"`)) fail(`index.html: the canonical link should be "${C.site.url}" (it must match site.url)`);
}

// The Friday Letter (FR-9)
const N = C.newsletter;
if (!N) fail("newsletter block is missing");
else {
  if (typeof N.paused !== "boolean") fail("newsletter.paused must be true or false (no quotes)");
  if (typeof N.buttondownUsername !== "string" || !/^[A-Za-z0-9_-]*$/.test(N.buttondownUsername))
    fail(`newsletter.buttondownUsername should be just the username (letters, numbers, - or _), or ""`);
  if (!isUrl(N.defaultRsvp || "")) fail("newsletter.defaultRsvp should be a link starting with https://");
  for (const f of ["arabic", "text"]) if (!isText(N.greeting?.[f])) fail(`newsletter.greeting.${f} is missing`);
  for (const f of ["recapDays", "lookAheadDays"]) if (!isPositiveInt(N[f])) fail(`newsletter.${f} must be a whole number like 7`);
  requireFields(N.reminders, "newsletter.reminders", ["title", "text"]);
  if (Array.isArray(N.reminders) && !N.reminders.length) fail("newsletter.reminders needs at least one reminder");
  requireFields(N.notes, "newsletter.notes", ["date", "text"]);
  (N.notes || []).forEach((n, i) => {
    if (n.date && !isRealDate(n.date)) fail(`newsletter.notes[${i}] has date "${n.date}" — use YYYY-MM-DD`);
    else if (n.date && new Date(`${n.date}T12:00:00Z`).getUTCDay() !== 5) fail(`newsletter.notes[${i}] date ${n.date} is not a Friday — it would never be sent`);
  });
}

// 4. Report
if (errors.length) {
  console.error(`✗ Found ${errors.length} problem(s) in js/content.js:`);
  errors.forEach((e) => console.error("  •", e));
  process.exit(1);
}
const todayIso = new Date().toISOString().slice(0, 10);
const upcoming = C.events.filter((e) => (e.endDate || e.date) >= todayIso).length;
console.log(`✓ content.js looks good — ${C.events.length} events (${upcoming} upcoming), ${C.highlights.length} highlights, ${C.team.length} team members, ${N.reminders.length} Friday reminders.`);
