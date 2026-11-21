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
const isText = (v) => typeof v === "string" && v.trim() !== "";
const isUrl = (v) => /^(https?:\/\/|mailto:)/.test(v);
function isRealDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
function requireFields(list, name, fields) {
  if (!Array.isArray(list)) return fail(`${name} must be a list [ ... ]`);
  list.forEach((item, i) => {
    for (const f of fields) if (!isText(item?.[f])) fail(`${name}[${i}] is missing "${f}"`);
  });
}

// 3. The checks
for (const f of ["name", "tagline", "email"]) if (!isText(C.site?.[f])) fail(`site.${f} is missing`);
for (const f of ["word", "kind", "meaning"]) if (!isText(C.site?.definition?.[f])) fail(`site.definition.${f} is missing`);
if (C.site?.joinUrl && !isUrl(C.site.joinUrl)) fail(`site.joinUrl should start with https://`);
(C.site?.socials || []).forEach((s, i) => { if (!isUrl(s.url)) fail(`site.socials[${i}].url should start with https://`); });

for (const f of ["when", "where"]) if (!isText(C.meetings?.[f])) fail(`meetings.${f} is missing`);
if (!isText(C.about?.intro)) fail("about.intro is missing");
requireFields(C.about?.values, "about.values", ["icon", "title", "back"]);

requireFields(C.journeys, "journeys", ["date", "title", "place"]);
(C.journeys || []).forEach((j, i) => {
  if (j.date && !isRealDate(j.date)) fail(`journeys[${i}] ("${j.title}") has date "${j.date}" — use a real date as YYYY-MM-DD`);
  if (j.link && !isUrl(j.link)) fail(`journeys[${i}] ("${j.title}") link should start with https://`);
});

requireFields(C.ideas, "ideas", ["emoji", "place", "why"]);
if ((C.ideas || []).length < 2) fail("ideas needs at least 2 entries for the spinner");

requireFields(C.team, "team", ["name", "role"]);

// 4. Report
if (errors.length) {
  console.error(`✗ Found ${errors.length} problem(s) in js/content.js:`);
  errors.forEach((e) => console.error("  •", e));
  process.exit(1);
}
const upcoming = C.journeys.filter((j) => j.date >= new Date().toISOString().slice(0, 10)).length;
console.log(`✓ content.js looks good — ${C.journeys.length} journeys (${upcoming} upcoming), ${C.team.length} crew, ${C.ideas.length} ideas.`);
