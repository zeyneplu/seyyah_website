# Seyyah Society Website — Requirements

| | |
|---|---|
| **Status** | Draft v1 — awaiting review by the maintainer |
| **Owner / maintainer** | Single maintainer (student), assisted by Claude Code |
| **Last updated** | 2026-11-21 |

> **How to use this file:** this is the source of truth for *what* the site must do.
> Before adding a feature, add or change a requirement here first, then build it.
> Each requirement has an ID (e.g. `FR-3.2`) so commits and pull requests can refer to it.

---

## 1. Purpose

Give Seyyah Society a public home on the web that:

1. Explains who the society is and what it values.
2. Shows the journeys (trips and events) it has made and is planning.
3. Turns visitors into members through a clear way to join.
4. Feels **unique and interactive**, matching the name *seyyah* ("traveler"), not like a generic template.

## 2. Audience

| Who | What they need |
|---|---|
| Prospective members (students) | What we do, when we meet, how to join, in under a minute |
| Current members | Upcoming journeys and dates |
| Partners / faculty / sponsors | Credibility: past activity, team, contact details |
| The maintainer | Content updates in minutes, without touching layout code |

## 3. Scope

### In scope (v1)
A single-page, static website with the sections in §4, deployed for free on GitHub Pages.

### Out of scope (v1)
- User accounts, logins, admin panel
- A server or database (sign-ups go to an external form, such as Google Forms)
- Payments or ticketing
- Blog / CMS
- Multiple languages (see open question Q3)

---

## 4. Functional requirements

### FR-1 Navigation & global
| ID | Requirement |
|---|---|
| FR-1.1 | A sticky top bar shows the logo/name and links to every section. |
| FR-1.2 | On small screens the links collapse into a menu button. |
| FR-1.3 | A theme toggle switches light ("day") and dark ("night voyage") modes. The default follows the device setting, and the choice is remembered. |
| FR-1.4 | Footer shows social links, contact email, and the current year (computed automatically). |

### FR-2 Hero
| ID | Requirement |
|---|---|
| FR-2.1 | Shows a dictionary-style definition of *seyyah* (word, word type, meaning). |
| FR-2.2 | Shows the society name, tagline and two calls to action: "See our journeys" and "Join the crew". |
| FR-2.3 | An interactive **compass** whose needle follows the visitor's cursor/finger and drifts on its own when idle. |
| FR-2.4 | A badge announces the **next upcoming journey** and how many days are left, computed from today's date. Hidden if nothing is upcoming. |
| FR-2.5 | A stats strip (journeys completed, places visited, crew size) is computed from the content, never typed by hand. |

### FR-3 About: "Postcards"
| ID | Requirement |
|---|---|
| FR-3.1 | A short intro paragraph about the society. |
| FR-3.2 | Each value appears as a postcard: icon + title on the front, explanation on the back. |
| FR-3.3 | Clicking/tapping (or Enter/Space) flips a postcard. Works without a mouse. |

### FR-4 Journeys: "The Route" (core feature)
| ID | Requirement |
|---|---|
| FR-4.1 | Journeys are shown as stops on a winding route, oldest at the top and the future at the bottom. |
| FR-4.2 | The route line **draws itself as the visitor scrolls**, and a traveler marker moves along it. |
| FR-4.3 | Stops the traveler has passed light up. |
| FR-4.4 | Each stop shows date, title, place and emoji pin, stamped **Visited**, **Next** or **Upcoming** based on today's date. |
| FR-4.5 | Clicking a stop opens a detail dialog (description + optional link). Esc or the close button closes it. |
| FR-4.6 | Filter chips: *All / Visited / Upcoming*. The route redraws for the filtered set. |
| FR-4.7 | The route recalculates when the window is resized. |

### FR-5 "Where next?" spinner
| ID | Requirement |
|---|---|
| FR-5.1 | A button "spins" through destination ideas and lands on a random one, showing place, emoji and reason. |
| FR-5.2 | The result is announced to screen readers. |
| FR-5.3 | A "Suggest your own" link opens an email to the society. |

### FR-6 Crew: "Passport stamps"
| ID | Requirement |
|---|---|
| FR-6.1 | Each member appears as a passport stamp: photo (or initials if none), name, role, department. |
| FR-6.2 | Stamps are slightly tilted (always the same tilt per member, not random on every load) and straighten on hover/focus. |

### FR-7 Join: "Boarding pass"
| ID | Requirement |
|---|---|
| FR-7.1 | A boarding-pass card shows meeting time and place. |
| FR-7.2 | A "Join" button opens the external sign-up form (`joinUrl`). Hidden if no URL is set. |
| FR-7.3 | A contact email link is always shown. |

---

## 5. Non-functional requirements

### NFR-1 Maintainability (highest priority)
| ID | Requirement |
|---|---|
| NFR-1.1 | **All editable content lives in one file: `js/content.js`.** Adding a journey or member must never require editing HTML, CSS or layout JS. |
| NFR-1.2 | No framework, no build step, no `npm install`. Plain HTML + CSS + JavaScript. |
| NFR-1.3 | The site works by double-clicking `index.html` (no local server needed). |
| NFR-1.4 | A content checker (`node scripts/check-content.mjs`) catches common mistakes: bad dates, missing fields, broken structure. CI runs it before every deploy. |
| NFR-1.5 | Code is commented for a learner: each file says what it is for, and each function says what it does. |
| NFR-1.6 | A `README.md` explains editing, running and deploying step by step. |

### NFR-2 Accessibility
| ID | Requirement |
|---|---|
| NFR-2.1 | Every interactive element is usable by keyboard and has a visible focus style. |
| NFR-2.2 | Respects `prefers-reduced-motion`: animations are reduced or disabled. |
| NFR-2.3 | Text colour contrast meets WCAG AA in both themes. |
| NFR-2.4 | Decorative graphics are hidden from screen readers. Meaningful ones have labels. |

### NFR-3 Responsiveness & performance
| ID | Requirement |
|---|---|
| NFR-3.1 | Works from 320 px phone width to large desktop, with no horizontal scrolling. |
| NFR-3.2 | No images required. Graphics are inline SVG/CSS. Total page weight < 200 KB, excluding fonts and member photos. |
| NFR-3.3 | Only external dependency: Google Fonts. The site stays readable if fonts fail to load. |

### NFR-4 Security & privacy
| ID | Requirement |
|---|---|
| NFR-4.1 | Content is inserted with `textContent` / DOM APIs, never `innerHTML` with content strings, so a typo can't break or inject markup. |
| NFR-4.2 | No trackers or analytics in v1. |

### NFR-5 Hosting
| ID | Requirement |
|---|---|
| NFR-5.1 | Deployed automatically to GitHub Pages by a GitHub Actions workflow on every push to `main`. |

---

## 6. Content model (`js/content.js`)

| Key | Shape | Notes |
|---|---|---|
| `site` | `{ name, tagline, definition{word,kind,meaning}, email, joinUrl, locale, socials[{label,url}] }` | `locale` controls date format, e.g. `"en-GB"`, `"tr-TR"` |
| `meetings` | `{ when, where }` | Shown on the boarding pass |
| `about` | `{ intro, values[{icon,title,back}] }` | 3 values recommended |
| `journeys` | `[{ date:"YYYY-MM-DD", title, place, emoji, description, link? }]` | Any order. Past/upcoming is automatic. |
| `ideas` | `[{ emoji, place, why }]` | At least 2 for the spinner |
| `team` | `[{ name, role, from, photo? }]` | `photo` = path like `"assets/ayse.jpg"` |

## 7. File structure

```
index.html            page skeleton (sections, compass SVG)
css/style.css         all styling; colours are tokens at the top
js/content.js         ← ALL CONTENT (edit this)
js/main.js            behaviour: renders content, interactions
scripts/check-content.mjs   content validator
assets/               favicon, member photos
context/              requirements & project notes (this file)
.github/workflows/    GitHub Pages deploy
```

## 8. Acceptance criteria (v1 is "done" when…)

- [ ] Every FR above is visibly working in a desktop and a phone-sized browser.
- [ ] Adding a new journey to `content.js` alone makes it appear on the route, in the right order, with the right stamp.
- [x] `node scripts/check-content.mjs` passes, and fails on a deliberately broken date.
- [x] Keyboard-only walkthrough: every link, postcard, stop, filter and button is reachable and works.
- [x] Light and dark themes are both readable.
- [ ] Pushing to `main` publishes the site on GitHub Pages.

## 9. Assumptions & open questions

The maintainer should confirm or correct these. Sample content stays clearly marked until then.

| # | Assumption / question | Current default |
|---|---|---|
| Q1 | What exactly does Seyyah Society do? (travel, culture, history, all?) | Student society organising trips, city walks and talks |
| Q2 | Which university/city? Should it be named on the site? | Not named |
| Q3 | Turkish, English, or both? | English only in v1. A TR/EN toggle is a good v2 feature. |
| Q4 | Sign-up method? | External Google Form via `joinUrl` |
| Q5 | Logo and brand colours? | Text logo + compass icon. Palette: paper, ink, terracotta, teal. |
| Q6 | Custom domain (e.g. seyyahsociety.org)? | Default `github.io` address |
| Q7 | Real journeys, team, socials, email | Sample placeholders |

## 10. Future ideas (v2+ backlog)

- TR / EN language toggle
- Photo gallery per journey
- Embedded real map (Leaflet + OpenStreetMap) as an alternative view
- "Add to calendar" (.ics) button for upcoming journeys
- Newsletter sign-up
