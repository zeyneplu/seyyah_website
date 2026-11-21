// Shared helpers for the Node scripts in /scripts (the browser does not use this file).
//
// Why a separate file? check-content.mjs and newsletter.mjs both need to load
// js/content.js and work with dates. Writing that logic once means a bug can
// only live in one place ("Don't Repeat Yourself").

import { readFileSync } from "node:fs";
import vm from "node:vm";

/** Folder of the project (two levels up from this file). */
export const ROOT = new URL("../../", import.meta.url);

/**
 * Runs js/content.js in a tiny sandbox that pretends to be a browser `window`,
 * then returns window.SEYYAH. Throws a normal Error if the file has a typo.
 */
export function loadContent() {
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(new URL("js/content.js", ROOT), "utf8"), sandbox, { filename: "js/content.js" });
  if (!sandbox.window.SEYYAH) throw new Error("js/content.js must set window.SEYYAH = { ... }");
  return sandbox.window.SEYYAH;
}

/* ---------- Dates ----------
   We treat dates as plain "YYYY-MM-DD" strings, and only turn them into Date
   objects at 12:00 UTC. Noon UTC can never slip into the previous or next day,
   so daylight-saving changes and time zones can't cause off-by-one bugs.
   Bonus: "YYYY-MM-DD" strings sort and compare correctly as plain text. */

export const toDate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
};
export const toIso = (date) => date.toISOString().slice(0, 10);
export const addDays = (iso, n) => {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
};
export const daysBetween = (fromIso, toIsoDate) => Math.round((toDate(toIsoDate) - toDate(fromIso)) / 86_400_000);
export const weekday = (iso) => toDate(iso).getUTCDay(); // 0 = Sunday … 5 = Friday

/** Today's date as "YYYY-MM-DD" in a given time zone (the "en-CA" format happens to be YYYY-MM-DD). */
export const todayIn = (timeZone) =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

/** The first Friday on or after the given date. */
export const fridayOnOrAfter = (iso) => addDays(iso, (5 - weekday(iso) + 7) % 7);

export function isRealDate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  return toIso(toDate(s)) === s; // "2026-02-30" would come back as "2026-03-02"
}

/** Formats a pure date for people, e.g. "Friday, November 27, 2026". */
export const formatDate = (iso, opts, locale = "en-US") =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...opts }).format(toDate(iso));

/** "18:00" → "6:00 PM" */
export function formatClock(hhmm, locale = "en-US") {
  const [h, m] = hhmm.split(":").map(Number);
  return new Intl.DateTimeFormat(locale, { timeZone: "UTC", hour: "numeric", minute: "2-digit" })
    .format(new Date(Date.UTC(2000, 0, 1, h, m)));
}
/** "18:00-21:00" → "6:00 PM – 9:00 PM" */
export function formatTimeRange(range, locale) {
  if (!range) return "";
  const [a, b] = range.split("-");
  return b ? `${formatClock(a, locale)} – ${formatClock(b, locale)}` : formatClock(a, locale);
}

/* ---------- Hijri calendar (same idea as FR-6 on the website) ---------- */

const hijriParts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
  timeZone: "UTC", day: "numeric", month: "numeric", year: "numeric",
});
const hijriLong = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
  timeZone: "UTC", day: "numeric", month: "long", year: "numeric",
});

export function hijri(iso) {
  const p = {};
  for (const part of hijriParts.formatToParts(toDate(iso))) p[part.type] = part.value;
  return { day: Number(p.day), month: Number(p.month) };
}
export const hijriLabel = (iso) => hijriLong.format(toDate(iso)); // "Jumada II 17, 1448 AH"

/** Days from `iso` until the next Ramadan / Eid al-Fitr / Eid al-Adha, soonest first. */
export function holidayCountdowns(iso) {
  const targets = [
    { name: "Ramadan", month: 9, day: 1 },
    { name: "Eid al-Fitr", month: 10, day: 1 },
    { name: "Eid al-Adha", month: 12, day: 10 },
  ];
  for (let i = 0; i <= 400 && targets.some((t) => t.inDays == null); i++) {
    const h = hijri(addDays(iso, i));
    for (const t of targets) if (t.inDays == null && h.month === t.month && h.day === t.day) t.inDays = i;
  }
  return targets.filter((t) => t.inDays != null).sort((a, b) => a.inDays - b.inDays);
}
