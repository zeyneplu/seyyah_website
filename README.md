# Seyyah Society — website

A one-page, interactive website for Seyyah Society, styled like a traveler's journal.
It is plain HTML + CSS + JavaScript: **no framework, no build step, nothing to install.**

- What the site must do: [`context/REQUIREMENTS.md`](context/REQUIREMENTS.md)
- What to edit for updates: [`js/content.js`](js/content.js), and usually nothing else

---

## Quick start

1. Open `index.html` in your browser by double-clicking it. That's it.
2. To see your edits, save the file and refresh the browser.

Optional: run a tiny local web server (closer to how the real site behaves):

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Everyday updates (90% of your work)

Everything below happens in **`js/content.js`**.

| I want to… | Do this |
|---|---|
| Add a trip/event | Copy one `{ ... }` block inside `journeys`, paste it, change the fields. Date format: `"YYYY-MM-DD"`. |
| Mark a trip as done | Nothing! The site compares the date with today and stamps it **Visited** automatically. |
| Add a crew member | Copy a block inside `team`. For a photo, put `ayse.jpg` in `assets/` and add `photo: "assets/ayse.jpg"`. |
| Change the sign-up form | Change `site.joinUrl`. |
| Change meeting time/place | Change `meetings.when` / `meetings.where`. |
| Add destination ideas | Add blocks to `ideas`. |

Before you push, check your edits:

```bash
node scripts/check-content.mjs
```

It tells you, in plain English, if a comma, a date or a field is wrong. The same check runs
automatically on GitHub, and a broken `content.js` never gets published.

## Changing the look

All colours, fonts and spacing are **design tokens** at the top of `css/style.css`
(`--accent`, `--teal`, `--bg`, …). Change a token once and the whole site follows.
The dark theme ("night voyage") has its own token block just below.

## How the code is organised

```
index.html                 the page skeleton: one <section> per chapter
css/style.css              all styling, in numbered parts (see the top of the file)
js/content.js              ← ALL CONTENT
js/main.js                 reads content.js and builds and animates the page
scripts/check-content.mjs  content validator
assets/                    favicon and photos
context/REQUIREMENTS.md    the requirements sheet: what the site must do
.github/workflows/pages.yml  automatic publishing to GitHub Pages
```

The important idea is the **separation of content and behaviour**. `content.js` is *data*,
`main.js` is *logic* that turns data into page elements, and `style.css` is *presentation*.
This is the same principle large frameworks are built on, and here you can see it with no magic in between.

## Publishing (one-time setup)

1. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Merge into `main`. The workflow checks `content.js`, then publishes.
3. The site appears at `https://<your-username>.github.io/seyyah_website/`.

On pull requests the workflow only runs the content check, so you can see problems before merging.

## Things worth learning from this code

If you want to understand how it works, these are the interesting parts, in the order they appear in `js/main.js`:

1. **`h()` helper.** It builds HTML elements safely with `textContent` instead of `innerHTML`, which prevents broken markup and injection bugs.
2. **Data preparation.** Sorting journeys by date and deriving `past` / `next` / `upcoming` from today means you store *facts* (dates), not *conclusions* (status). Derived data never goes out of date.
3. **The route.** It measures the pins' positions with `getBoundingClientRect()`, joins them with cubic Bézier curves (`C` commands in an SVG path), then animates them with `stroke-dashoffset` plus `getPointAtLength()` for the moving boat.
4. **The compass.** It uses `Math.atan2` to turn a mouse position into an angle, and *linear interpolation* (`current += diff * 0.08`) for smooth motion.
5. **IntersectionObserver.** It reveals sections efficiently as they scroll into view.
6. **Accessibility.** It uses `aria-pressed`, `aria-live`, the native `<dialog>`, keyboard focus styles and `prefers-reduced-motion`.

## Working with Claude Code

`CLAUDE.md` holds the project rules Claude Code follows. A good request looks like:

> "Add FR-8 to the requirements: a photo gallery per journey. Then implement it."

Start with the requirement, then the code, so the requirements sheet stays the source of truth.
