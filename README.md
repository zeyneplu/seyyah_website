# Seyyah Society — website

The website of **Seyyah Society** (@seyyah.society): a supporting space for Muslim women in Dallas,
for meaningful dialogue and fun activities. Its look comes straight from the Instagram feed:
the round powder-blue logo with the paper boat and crescent, navy & gold, and flyer-style designs.

It is plain HTML + CSS + JavaScript: **no framework, no build step, nothing to install.**

- What the site must do: [`context/REQUIREMENTS.md`](context/REQUIREMENTS.md) (includes the brand sheet)
- What you edit for updates: [`js/content.js`](js/content.js), and usually nothing else

---

## Quick start

1. Open `index.html` in your browser by double-clicking it.
2. To see your edits, save the file and refresh the browser.

Optional local server, closer to the real hosting:

```bash
python3 -m http.server 8000
```

## Everyday updates (all in `js/content.js`)

| I want to… | Do this |
|---|---|
| Announce a new gathering | Copy one `{ ... }` block in `events`, paste it, change the fields. `date: "YYYY-MM-DD"`, `time: "18:00-21:00"` (24-hour, optional). |
| Pick the flyer design | Set `theme` to one of `sea`, `botanical`, `night`, `sky`, `toile`, `gingham`, `candy`, `dawn`, `lantern`, `blush`. Pick the one closest to your Instagram flyer. |
| Mark an event as done | Nothing! Once the date passes, it moves to "Past" on its own, and the "Next" ribbon moves too. |
| Edit a highlight story | Change the `slides` of an entry in `highlights`. |
| Show the team | Add people to `team`. With an empty list the section stays hidden. |
| Change the sign-up form | `site.joinUrl` |

**Privacy rule (NFR-4.3):** never write a private address (a sister's house, the Itikaf location).
Write `"Shared in our WhatsApp"` instead.

Before you push, check your edits:

```bash
node scripts/check-content.mjs
```

It explains problems in plain English: bad dates, wrong time format, unknown flyer theme, missing fields.
GitHub runs the same check, so a broken `content.js` never gets published.

## Changing the look

- Page colours and fonts: the **design tokens** at the top of `css/style.css` (`--ink`, `--primary`, `--gold`, …).
  Day mode is the first block, and night mode (Itikaf navy & gold) is the block below it.
- Flyer designs: the `.flyer--<theme>` rules in part 6 of `css/style.css`. To add a new theme, add a rule
  there and add its name to `THEMES` in `scripts/check-content.mjs`.
- Logo: `assets/logo.png` (currently a small crop from Instagram; replace it with the original file).

## How the code is organised

```
index.html                 page skeleton: one <section> per part of the page
css/style.css              all styling, in numbered parts
js/content.js              ← ALL CONTENT
js/main.js                 turns content into page elements, plus all interactions
scripts/check-content.mjs  content validator
assets/                    logo, favicon, photos
context/REQUIREMENTS.md    requirements + brand sheet (the source of truth)
.github/workflows/pages.yml  automatic publishing to GitHub Pages
```

The key idea is the **separation of content, logic and presentation**: `content.js` holds the data,
`main.js` holds the logic, and `style.css` holds the presentation. Frameworks like React are built on the same idea.

## Publishing (one-time setup)

1. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Merge into `main`. The workflow checks `content.js`, then publishes.
3. The site appears at `https://<your-username>.github.io/seyyah_website/`.

## Things worth learning from this code

These are the interesting parts of `js/main.js`, in order:

1. **`h()` helper.** It builds HTML safely with `textContent`, never `innerHTML`, which prevents injection bugs.
2. **Derived data.** You store *facts* (dates), and the code derives *conclusions* (next / upcoming / past). Derived data can never go stale.
3. **The porthole.** Its waves are SVG paths built from repeated Bézier curves (`Q` and `T` commands) and slid by exactly one wavelength, which makes the loop seamless. The boat follows your cursor with *linear interpolation*.
4. **The story viewer.** It's a small *state machine* (`hi` = highlight, `si` = slide) driven by `requestAnimationFrame`.
5. **The `.ics` file.** It generates a standard calendar file in the browser and downloads it with a `Blob`, with no server needed.
6. **The moon.** It uses the browser's built-in Hijri calendar (`Intl.DateTimeFormat` with `islamic-umalqura`) and draws the moon phase from half a circle plus half an ellipse.
7. **Accessibility.** It uses the native `<dialog>`, `aria-pressed`, `aria-live`, `lang="ar" dir="rtl"`, and `prefers-reduced-motion`.

## Working with Claude Code

`CLAUDE.md` holds the project rules. Good requests start with the requirement:

> "Add FR-9 to the requirements: a photo gallery for past gatherings. Then implement it."
