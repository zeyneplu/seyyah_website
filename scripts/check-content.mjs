// Content checker (NFR-1.4)
// Run:  node scripts/check-content.mjs
// It loads js/content.js the same way the browser does and checks for common mistakes.
// Exit code 0 = all good, 1 = something to fix (CI uses this to stop a broken deploy).

import { readFileSync } from "node:fs";
import vm from "node:vm";

const file = new URL("../js/content.js", import.meta.url);
const errors = [];
const fail = (msg) => errors.push(msg);

// 1. Does the file even run? (catches missing commas, quotes, brackets)
const sandbox = { window: {} };
try {
  vm.runInNewContext(readFileSync(file, "utf8"), sandbox, { filename: "js/content.js" });
} catch (err) {
  console.error("✗ js/content.js has a syntax error:\n ", err.message);
  console.error("  Tip: look for a missing comma, quote or bracket near the line mentioned above.");
  process.exit(1);
}
const C = sandbox.window.SEYYAH;
if (!C) {
  console.error("✗ js/content.js must set window.SEYYAH = { ... }");
  process.exit(1);
}

// 2. Small helpers
const THEMES = ["sea", "botanical", "night", "sky", "toile", "gingham", "candy", "dawn", "lantern", "blush"];
const isText = (v) => typeof v === "string" && v.trim() !== "";
const isUrl = (v) => /^(https?:\/\/|mailto:)/.test(v);
function isRealDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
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

// 3. The checks
for (const f of ["name", "bio", "location", "instagram"]) if (!isText(C.site?.[f])) fail(`site.${f} is missing`);
for (const f of ["arabic", "meaning"]) if (!isText(C.site?.greeting?.[f])) fail(`site.greeting.${f} is missing`);
for (const f of ["instagram", "joinUrl"]) if (C.site?.[f] && !isUrl(C.site[f])) fail(`site.${f} should start with https://`);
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
  if (e.time && !isTimeRange(e.time)) fail(`${name} has time "${e.time}" — use 24-hour "HH:MM-HH:MM", e.g. "18:00-21:00"`);
  if (e.theme && !THEMES.includes(e.theme)) fail(`${name} has theme "${e.theme}" — choose one of: ${THEMES.join(", ")}`);
  if (e.link && !isUrl(e.link)) fail(`${name} link should start with https://`);
});

if (!isText(C.occasions?.note)) fail("occasions.note is missing");
requireFields(C.join, "join", ["label", "text"]);
if (!Array.isArray(C.team)) fail("team must be a list (it may be empty: [])");
else requireFields(C.team, "team", ["name", "role"]);
requireFields(C.partners || [], "partners", ["name"]);

// 4. Report
if (errors.length) {
  console.error(`✗ Found ${errors.length} problem(s) in js/content.js:`);
  errors.forEach((e) => console.error("  •", e));
  process.exit(1);
}
const todayIso = new Date().toISOString().slice(0, 10);
const upcoming = C.events.filter((e) => e.date >= todayIso).length;
console.log(`✓ content.js looks good — ${C.events.length} events (${upcoming} upcoming), ${C.highlights.length} highlights, ${C.team.length} team members.`);
