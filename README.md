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
| Announce a retreat or camp (several days) | Same as above, plus `endDate: "YYYY-MM-DD"` for the last day. It shows as "18–21" and stays in "Upcoming" until the last day is over. |
| Pick the flyer design | Set `theme` to one of `sea`, `botanical`, `night`, `sky`, `toile`, `gingham`, `candy`, `dawn`, `lantern`, `blush`, `frost`. Pick the one closest to your Instagram flyer. |
| Mark an event as done | Nothing! Once the date passes, it moves to "Past" on its own, and the "Next" ribbon moves too. |
| Change the halaqa evening | In `halaqa`, change `day` (e.g. `"Sunday"`) and `when`. To tell people it moved, set `previousDay` and `note`; delete those two lines later. Delete the whole block to hide the section. |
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

## The Friday Letter (weekly newsletter)

Every Friday morning a newsletter goes out **by itself**. It is written from `js/content.js`:

| Part of the letter | Where it comes from |
|---|---|
| جُمُعَة مُبَارَكَة / Jumu'ah Mubarak + both dates | automatic |
| Friday reminder (al-Kahf, salawat, …) | `newsletter.reminders`, one per week in rotation |
| Note from the board | `newsletter.notes`, only on the Friday whose `date` matches |
| This week at Seyyah | events from the last 7 days (+ their optional `recap` line) |
| Coming up + RSVP button | events in the next 45 days (an event's `rsvp` link, or else Instagram DM) |
| Ramadan / Eid countdown | automatic |

**Your weekly routine:** keep `events` up to date, as you already do. Optionally, add a `recap` after a
gathering or a `notes` entry for a personal message. That's it.

Preview any Friday before it goes out:

```bash
node scripts/newsletter.mjs --date 2026-11-27
```

Then open `newsletter/preview.html`. Every sent letter is also published on the site
(`newsletter/latest.html` and an archive at `newsletter/index.html`), so you can share it on Instagram and WhatsApp too.

### One-time setup for email

Until this is done, the letter is still published on the website every Friday. It just isn't emailed.

1. Create a free account at [buttondown.com](https://buttondown.com) with the club's email.
   (Free for up to 100 subscribers. Check their pricing page for current limits.)
2. Put your Buttondown username in `content.js` → `newsletter.buttondownUsername`. The sign-up form
   appears on the website automatically.
3. In Buttondown, create an **API key that is allowed to send** (Settings → API).
4. On GitHub: **Settings → Secrets and variables → Actions → New repository secret**,
   with name `BUTTONDOWN_API_KEY` and the key as the value. *Never* put the key in a file in this repo.
5. Test it: **Actions → Friday Letter → Run workflow → email: `draft`**. This creates a draft in
   Buttondown without sending anything. Check it there, then the schedule takes over on Friday.

Good to know:
- Need a break (summer, exams)? Set `newsletter.paused: true`.
- A letter is never emailed twice for the same Friday: `newsletter/log.json` remembers what was sent.
- If a Friday run fails, GitHub emails you. Fix the problem, then run the workflow by hand with `email: send`.
- GitHub turns off schedules in public repos after 60 days without commits. The workflow commits each
  letter to the archive, which keeps the schedule alive.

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
scripts/newsletter.mjs     builds (and sends) the Friday Letter
scripts/lib/content.mjs    shared helpers for the scripts: load content, dates, Hijri
newsletter/                published letters (latest.html, one page per Friday, index.html, log.json)
assets/                    logo, favicon, photos
context/REQUIREMENTS.md    requirements + brand sheet (the source of truth)
.github/workflows/pages.yml       automatic publishing to GitHub Pages
.github/workflows/newsletter.yml  the Friday Letter schedule
```

The key idea is the **separation of content, logic and presentation**: `content.js` holds the data,
`main.js` holds the logic, and `style.css` holds the presentation. Frameworks like React are built on the same idea.

## Publishing (one-time setup)

1. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to the default branch (normally `main`). The workflow checks `content.js`, then publishes.
   Pushes to any other branch only run the check.
3. The site appears at `https://<your-username>.github.io/seyyah_website/`.

If the address ever changes (for example a custom domain), update it in two places: `site.url` in
`js/content.js` and the link-preview tags near the top of `index.html` (FR-1.4). The content check tells
you if they disagree.

## Things worth learning from this code

These are the interesting parts of `js/main.js`, in order:

1. **`h()` helper.** It builds HTML safely with `textContent`, never `innerHTML`, which prevents injection bugs.
2. **Derived data.** You store *facts* (dates), and the code derives *conclusions* (next / upcoming / past). Derived data can never go stale.
3. **The porthole.** Its waves are SVG paths built from repeated Bézier curves (`Q` and `T` commands) and slid by exactly one wavelength, which makes the loop seamless. The boat follows your cursor with *linear interpolation*.
4. **The story viewer.** It's a small *state machine* (`hi` = highlight, `si` = slide) driven by `requestAnimationFrame`.
5. **The `.ics` file.** It generates a standard calendar file in the browser and downloads it with a `Blob`, with no server needed.
6. **The moon.** It uses the browser's built-in Hijri calendar (`Intl.DateTimeFormat` with `islamic-umalqura`) and draws the moon phase from half a circle plus half an ellipse.
7. **Accessibility.** It uses the native `<dialog>`, `aria-pressed`, `aria-live`, `lang="ar" dir="rtl"`, and `prefers-reduced-motion`.

And in `scripts/newsletter.mjs`:

8. **Pure functions.** `gather(date)` always returns the same letter for the same content and date, so you can preview any Friday, past or future.
9. **Email HTML.** It uses tables and inline styles because email apps don't support modern CSS. Text is escaped with `esc()`, the server-side twin of `textContent`.
10. **Idempotency.** Running "send" twice must not email people twice, so `log.json` records what was sent. It's a key idea in any system that talks to the outside world.
11. **Testing with a mock.** Setting `BUTTONDOWN_API_URL` points the script at a fake server, so the request can be checked without sending a real email.

## Working with Claude Code

`CLAUDE.md` holds the project rules. Good requests start with the requirement:

> "Add FR-9 to the requirements: a photo gallery for past gatherings. Then implement it."
