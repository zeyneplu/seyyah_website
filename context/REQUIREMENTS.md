# Seyyah Society Website — Requirements

| | |
|---|---|
| **Status** | v2.3 — v2 (from Instagram) + the Friday Letter (FR-9) + link previews (FR-1.4) + Halaqa Nights (FR-10) |
| **Owner / maintainer** | Single maintainer (student), assisted by Claude Code |
| **Last updated** | 2026-12-08 |

> **How to use this file:** this is the source of truth for *what* the site must do.
> Before adding a feature, add or change a requirement here first, then build it.
> Each requirement has an ID (e.g. `FR-3.2`) so commits and pull requests can refer to it.

### Changelog
- **v2.3:** added FR-10 *Halaqa Nights*, a section for the regular halaqa (now Sunday evenings, previously Mondays).
- **v2.2:** added FR-1.4 (link previews) and FR-5.8 (gatherings that last several days, `endDate`). New flyer theme `frost` (Winter Retreat). FR-9.7: the email's "Read online" link now opens that Friday's own page.
- **v2.1:** added FR-9 *The Friday Letter*, a weekly Jumu'ah newsletter, plus NFR-4.4/4.5 and NFR-5.2.
- **v2:** v1 invented a "travel club" identity. v2 is based on the real society as shown on
  Instagram: a sisterhood for Muslim women in Dallas, with the brand taken from the logo and flyers (§3).
- **v1:** first draft (sample content, travel theme).

---

## 1. Who we are (source: Instagram bio)

> 🌙 *An exclusive club for Muslim women, offering a supporting space for meaningful dialogue and fun activities* 💙
> 📍 MCE Youth – Dallas

**Seyyah** means *traveler*. The logo shows a paper boat sailing on a wave under a crescent moon:
sisters travelling together. The website should feel like the Instagram feed come to life.

## 2. Purpose & audience

| Who | What they need from the site |
|---|---|
| Muslim women and girls in the Dallas area (prospective members) | What Seyyah is, that it is warm and welcoming, and how to join (the form) |
| Current members | Upcoming gatherings: date, time, place, what to bring, add to calendar |
| Parents / community / partners (e.g. Raindrop Education) | Trust: real activity, faith-centred programmes, a clear contact |
| The maintainer | Update events in minutes, editing one file |

## 3. Brand (extracted from the logo & flyers)

| Element | Value | Where it comes from |
|---|---|---|
| Powder blue | `#BFD5E9` | logo circle |
| Mist blue | `#E1EBF3` | logo highlight |
| Navy | `#1B3A5C` | "SEYYAH" lettering, wave |
| Steel blue | `#7294B4` | second wave |
| Royal blue | `#2E5AA8` | Mawlid / Eid flyers |
| Gold | `#D4A445` | crescents, lanterns, stars (Itikaf, Ramadan) |
| Rose | `#F2B5C4` | Muharram, Eid Mubarak and Galentine's flyers |
| Cream | `#F8F5EE` | Fall Special and Eid party paper |
| Display font | Classic high-contrast serif, caps (→ *Cormorant Garamond*) | logo lettering |
| Script font | Flowing calligraphic script (→ *Great Vibes*) | "Seyyah Eid Party", "Muharram Mubarak" |
| Body font | Clean geometric sans, letter-spaced caps for labels (→ *Montserrat*) | flyer details |
| Arabic | Naskh (→ *Amiri*) | duas on Muharram and Eid posts |
| Motifs | crescent moon, paper boat, waves, stars/sparkles, lanterns, botanical line art, gingham | across the feed |
| Voice | warm, faith-centred, "sisters", joyful: *"sisterhood, joy, and faith"*, *"Good food, kind people, brighter days ♡"* | captions & flyers |
| Night mode | deep navy + gold, like the *Itikaf Night* flyer | |

## 4. Scope

**In scope (v2):** a single-page static site with the sections in §5, deployed on GitHub Pages.

**Out of scope:** accounts and logins, a database, payments, an automatic Instagram feed
(Instagram's API needs a business account and tokens, which is too much to maintain for one person).

---

## 5. Functional requirements

### FR-1 Navigation & global
| ID | Requirement |
|---|---|
| FR-1.1 | A sticky top bar with the **real logo** and links to each section. Collapses to a menu on phones. |
| FR-1.2 | Day / night theme toggle. Day = powder-blue sky, night = Itikaf navy & gold. Follows the device setting by default and remembers the choice. |
| FR-1.3 | Footer: Instagram link, partner(s) (e.g. Raindrop Education), current year. |
| FR-1.4 | **Link previews:** when the site's address is shared (WhatsApp, Instagram, iMessage), the preview shows the name, the bio line and the logo. The tags are fixed text in `index.html`, because preview robots do not run JavaScript. `check-content.mjs` checks that their address matches `site.url`. |

### FR-2 Hero: "the logo, alive"
| ID | Requirement |
|---|---|
| FR-2.1 | A circular scene echoing the logo: crescent moon, paper boat, layered navy/steel/powder waves, stars. |
| FR-2.2 | The waves move gently. The boat bobs, and **follows the visitor's cursor/finger** along the water. |
| FR-2.3 | Arabic greeting (السلام عليكم) with its meaning, the name in logo-style serif caps, the bio, and the location. |
| FR-2.4 | Calls to action: "Join the sisterhood" (sign-up form) and "Upcoming gatherings". |
| FR-2.5 | A badge for the **next gathering** with a countdown, computed from today's date. Hidden if none. |
| FR-2.6 | Below the hero, a banner with the society's own words: *Good food · kind people · brighter days ♡*. |

### FR-3 About: "A space for sisters"
| ID | Requirement |
|---|---|
| FR-3.1 | Three pillars from the bio: **Sisterhood & support**, **Meaningful dialogue**, **Fun activities**, each with real examples. |

### FR-4 Highlights (Instagram-story style)
| ID | Requirement |
|---|---|
| FR-4.1 | Round "highlight" bubbles, like the Instagram highlights (Nights of Wisdom, Ramadan Special, …). |
| FR-4.2 | Clicking one opens a **story viewer**: progress bars, auto-advance, tap/click or ←/→ to move, Esc to close. |
| FR-4.3 | With reduced motion, the story does not auto-advance. |

### FR-5 Gatherings: "flyer wall"
| ID | Requirement |
|---|---|
| FR-5.1 | Every event appears as a mini flyer whose design echoes its real Instagram flyer (gingham picnic, Itikaf night, botanical fall, frosty winter retreat, …). The theme is chosen per event in `content.js`. |
| FR-5.2 | Upcoming events come first (soonest first), then past events (most recent first). |
| FR-5.3 | Filter: *Upcoming / Past / All*. The default is All. |
| FR-5.4 | Clicking a flyer opens details: date, time, place, description, optional link. |
| FR-5.5 | Upcoming events offer **Add to calendar** (downloads an `.ics` file; all-day if no time is given). |
| FR-5.6 | Past/upcoming status and the "Next" ribbon are computed from the date, never typed by hand. |
| FR-5.7 | On phones the flyer wall is a horizontal, swipeable row (scroll-snap) instead of a long column. |
| FR-5.8 | **Gatherings that last several days** (a retreat, a camp): an optional `endDate` is the last day. The flyer, the details and the Friday Letter show the range (e.g. 18–21), the calendar file covers every day, and the gathering stays *Upcoming* ("happening now") until its last day is over. |

### FR-6 Tonight's moon (Hijri calendar)
| ID | Requirement |
|---|---|
| FR-6.1 | Shows today's Hijri date (Umm al-Qura calendar, via the browser's `Intl`) and a drawing of the moon's approximate phase. |
| FR-6.2 | Countdowns to the next **Ramadan**, **Eid al-Fitr** and **Eid al-Adha**, computed automatically, with zero maintenance. |
| FR-6.3 | On special days it shows the greeting the society posts (Ramadan Mubarak, Eid Mubarak + تقبل الله منا ومنكم, Muharram Mubarak). |
| FR-6.4 | A note that dates may differ by a day depending on moon sighting. Hidden entirely if the browser lacks Hijri calendar support. |

### FR-7 Team (optional)
| ID | Requirement |
|---|---|
| FR-7.1 | Shows team members (name, role, optional photo, otherwise initials). |
| FR-7.2 | **The section is hidden when the team list is empty** (the default, for privacy, until the board decides). |

### FR-8 Join: "You are invited"
| ID | Requirement |
|---|---|
| FR-8.1 | An invitation card in the style of the flyers: who it's for, where, and how to join. |
| FR-8.2 | "RSVP / Join" button → the Google Form from the Instagram bio. "Follow us" → Instagram. |
| FR-8.3 | Email shown only if one is set. |

### FR-9 The Friday Letter (weekly newsletter)
Every Friday, subscribers receive an email that celebrates Jumu'ah and keeps them in the loop.
It is **generated automatically from `content.js`**, so the maintainer never writes it by hand.

| ID | Requirement |
|---|---|
| FR-9.1 | **Automatic schedule:** every Friday morning (Dallas time) the letter is built and sent, with no human action needed. |
| FR-9.2 | **Celebrate Jumu'ah:** opens with جُمُعَة مُبَارَكَة / *Jumu'ah Mubarak*, the date in both calendars (Gregorian and Hijri), and a **Friday reminder** that rotates weekly through a list in `content.js` (Surah al-Kahf, salawat, the hour of acceptance, …). |
| FR-9.3 | **Optional board note:** a short personal message, tied to a specific Friday's date, so it can never be sent again by accident in a later week. |
| FR-9.4 | **This week at Seyyah (past):** gatherings from the last 7 days, with an optional `recap` line ("Thank you to the 30 sisters who came…"). The section is left out if there were none. |
| FR-9.5 | **Coming up (future):** upcoming gatherings in the next ~6 weeks (max 4): date, time, place, description and an **RSVP button**. Link = the event's own `rsvp` link, or else the default RSVP (Instagram DM). |
| FR-9.6 | A countdown line (e.g. "79 days until Ramadan"), reusing the FR-6 Hijri logic. |
| FR-9.7 | **Web version:** every letter is also published on the site (`newsletter/latest.html`, plus an archive page per Friday and an index), so it can be shared on Instagram/WhatsApp even before email is set up. The email's "Read online" link opens **that Friday's own page**, so an old email never shows a newer letter. |
| FR-9.8 | **Sign-up on the website:** a "Friday Letter" section with an email form (double opt-in handled by the email service) and a link to the latest letter. The form is hidden until the service is configured. |
| FR-9.9 | **Safe operation:** manual runs default to creating a *draft* for review. A letter is never emailed twice for the same Friday (a log records sent letters). `newsletter.paused: true` skips weeks, e.g. during a summer break. |
| FR-9.10 | **Local preview:** `node scripts/newsletter.mjs [--date YYYY-MM-DD]` writes `newsletter/preview.html` to look at before Friday. |
| FR-9.11 | Email-safe HTML: table layout, inline styles, max 600 px wide, brand colours, readable in Gmail/Apple Mail/Outlook and on phones. Arabic text marked `dir="rtl"`. |

### FR-10 Halaqa Nights (the regular circle)
The halaqa is not a one-off event like the gatherings in FR-5: it comes back on the same evening
of the week. So it gets its own section instead of a flyer that would be "past" the next day.

| ID | Requirement |
|---|---|
| FR-10.1 | A "Halaqa Nights" section between Highlights and Gatherings: which evening it is, a short description, where, and a button to join. It has a link in the top bar. |
| FR-10.2 | A small **week strip** (S M T W T F S) marks the halaqa day, so the rhythm is visible at a glance. It is decoration only; the same information is written as text. |
| FR-10.3 | **When the day changes:** an optional `previousDay` is shown on the strip as "before", with an optional `note` (e.g. "We used to meet on Mondays"). Remove both once everyone knows. |
| FR-10.4 | The section and its top-bar link are hidden when `halaqa` is not set in `content.js`. The place follows NFR-4.3: never a private address. |

---

## 6. Non-functional requirements

### NFR-1 Maintainability (highest priority)
| ID | Requirement |
|---|---|
| NFR-1.1 | **All editable content lives in `js/content.js`.** Adding an event never requires editing HTML, CSS or layout JS. |
| NFR-1.2 | No framework, no build step, no `npm install`. Plain HTML + CSS + JavaScript. |
| NFR-1.3 | Works by double-clicking `index.html` (no server). |
| NFR-1.4 | `node scripts/check-content.mjs` validates content (dates, times, themes, links, required fields). CI runs it before every deploy. |
| NFR-1.5 | Code is commented for a learner. |
| NFR-1.6 | `README.md` explains editing, running and deploying. |

### NFR-2 Accessibility
| ID | Requirement |
|---|---|
| NFR-2.1 | Everything usable by keyboard, with visible focus. Dialogs trap focus (native `<dialog>`). |
| NFR-2.2 | Respects `prefers-reduced-motion`. |
| NFR-2.3 | Text contrast meets WCAG AA in both themes and on every flyer theme. |
| NFR-2.4 | Arabic text is marked `lang="ar" dir="rtl"`. Decorative art is hidden from screen readers. |

### NFR-3 Responsiveness & performance
| ID | Requirement |
|---|---|
| NFR-3.1 | 320 px phone to large desktop, with no horizontal scroll. |
| NFR-3.2 | Illustrations are inline SVG/CSS. Page weight < 300 KB excluding fonts and photos. |
| NFR-3.3 | Only external dependency: Google Fonts. Readable if fonts fail. |

### NFR-4 Security & privacy
| ID | Requirement |
|---|---|
| NFR-4.1 | Content is inserted with `textContent` / DOM APIs, never `innerHTML` with content strings. |
| NFR-4.2 | No trackers or analytics. |
| NFR-4.3 | **No member photos or names without consent.** Private addresses (e.g. a sister's house, the Itikaf location) are never published. Write "shared in WhatsApp" instead. |
| NFR-4.4 | **Subscriber emails never touch this (public) repository.** They live only in the email service. |
| NFR-4.5 | The email service API key lives only in a GitHub Actions secret (`BUTTONDOWN_API_KEY`), never in code. Without the key, the workflow still publishes the web version and logs a warning instead of failing. |

### NFR-5 Hosting
| ID | Requirement |
|---|---|
| NFR-5.1 | Deployed to GitHub Pages by GitHub Actions on every push to the repository's default branch (normally `main`). Pushes to other branches only run the content check. |
| NFR-5.2 | The Friday workflow commits each letter to the archive. This (a) keeps a history and (b) counts as repository activity, because GitHub disables scheduled workflows in public repos after 60 days without any. |
| NFR-5.3 | Email is sent through **Buttondown** (free up to 100 subscribers; API on all plans; handles unsubscribe and double opt-in). The sending code is one small function, so switching provider later is easy. |

---

## 7. Content model (`js/content.js`)

| Key | Shape |
|---|---|
| `site` | `{ name, greeting{arabic,meaning}, bio, location, definition, instagram, joinUrl, email?, locale }` |
| `motto` | list of short phrases for the banner |
| `pillars` | `[{ icon, title, text, examples[] }]` |
| `highlights` | `[{ title, cover (emoji), slides[{ heading, text }] }]` |
| `events` | `[{ date:"YYYY-MM-DD", endDate?:"YYYY-MM-DD", time?:"HH:MM-HH:MM", title, place, theme, description, link?, rsvp?, recap? }]` |
| `halaqa` | `{ title, day:"Sunday", previousDay?:"Monday", when, place, text, note? }`, optional: leave it out to hide the section |
| `team` | `[{ name, role, photo? }]`, may be empty |
| `partners` | `[{ name, url? }]` |
| `newsletter` | `{ paused, buttondownUsername, defaultRsvp, greeting{arabic,text}, reminders[{title,text,arabic?}], notes[{date,text}], recapDays, lookAheadDays }` |
| `site.url` | the public address of the website (needed for links and the logo in emails) |

Flyer themes (`events[].theme`): `sea`, `botanical`, `night`, `sky`, `toile`, `gingham`, `candy`, `dawn`, `lantern`, `blush`, `frost`.

## 8. Acceptance criteria

- [x] Every FR works on desktop (1280 px) and phone (375 px), in day and night themes.
- [x] Adding an event to `content.js` alone makes it appear in the right place, with the right status.
- [x] `node scripts/check-content.mjs` passes, and fails on a bad date, time or theme.
- [x] Keyboard-only walkthrough works, including the story viewer and the event dialog.
- [x] No console errors and no horizontal scroll.
- [x] Pushing to the default branch publishes the site.
- [x] A Friday letter is generated from content alone, with the right past/upcoming events, and passes a visual check at 600 px and on a phone.
- [x] Running the workflow without an API key publishes the web version and does not fail.
- [x] The email request to the service is correct (checked against a local mock server), and is not repeated for the same Friday.

## 9. Open questions for the maintainer

| # | Question | Current default |
|---|---|---|
| Q1 | Full Google Form URL (the Instagram bio link is cut off in the screenshot) | Button goes to the Instagram profile |
| Q2 | Original logo file (PNG/SVG, high resolution) | 174 px crop from the screenshot |
| Q3 | Venue address: flyers say **1100** Geomap Ln, the Mawlid flyer says **11100** Geomap Ln. Which is right? | 1100 |
| Q4 | Show the board/team on the site? Names only, or with photos? | Hidden |
| Q5 | What does "MCE" stand for, and should it be linked? | Text only |
| Q6 | Contact email? | Hidden; Instagram DM |
| Q7 | Descriptions of the highlights (Nights of Wisdom etc.) are drafted from the flyers. Please review the wording. | Draft |
| Q8 | Custom domain? | `github.io` address |
| Q9 | ~~Create the Buttondown account.~~ Done: username `seyyah`, sign-up form is live. Still open: which club email should replies go to? | Buttondown default |
| Q10 | Send time: Friday ~8 AM Dallas time OK? (before Jumu'ah prayer) | 8:17 AM CDT / 7:17 AM CST |
| Q11 | Please have the board review the Friday reminders (religious wording). | Draft of 5 reminders |
| Q12 | Halaqa Nights: what time on Sunday evenings, is it every week, and is it the same gathering as "Nights of Wisdom"? Please review the description too. | "Sunday evenings", no time; place shared in WhatsApp; draft wording |

## 10. Future ideas (backlog)

- Photo gallery per event (needs consent-friendly photos)
- Turkish / Arabic translations
- Prayer-time widget for Dallas
- WhatsApp join flow
- Per-event RSVP forms (Google Forms) linked from flyers and the letter
