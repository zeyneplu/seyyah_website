# Project rules for Claude Code

Seyyah Society website: a club for Muslim women in Dallas (Instagram @seyyah.society). A static single page with one maintainer (a CS student who is learning, so explain decisions).

## Before changing anything
- Read `context/REQUIREMENTS.md`. It is the source of truth, including the **brand sheet (§3)**: stay on-brand (logo blues, navy, gold, rose; serif + script fonts; crescent, boat and wave motifs). Never invent an identity.
- New feature → add or update a requirement (with an ID like `FR-8.1`) **first**, then implement it.
- Reference requirement IDs in commit messages and PRs.

## Hard constraints (from NFR-1, NFR-4)
- No frameworks, no npm dependencies, no build step. Plain HTML/CSS/JS only.
- `index.html` must keep working when opened from disk (`file://`), so no ES module imports and no `fetch()` of local files.
- All content that changes (events, highlights, bio, links, team) lives in `js/content.js`. Fixed section headings may live in `index.html`.
- Privacy (NFR-4.3): no member photos or names without consent, no private addresses.
- Insert content with `textContent` / the `h()` helper. Never use `innerHTML` with content strings.
- Respect `prefers-reduced-motion` for every new animation.
- Page colours only via CSS tokens in `:root`. Add new tokens to **both** the light and the dark blocks. Flyer themes (`.flyer--*`) use fixed colours on purpose (printed look). New themes must also be added to `THEMES` in `scripts/check-content.mjs`.

## The Friday Letter (FR-9)
- The letter is generated from `content.js` by `scripts/newsletter.mjs`. Never hand-write newsletter HTML.
- Email HTML: tables + inline styles only, everything escaped with `esc()`, max 600 px, brand colours from `COLOR`.
- Subscriber emails and the API key never go in the repo (NFR-4.4/4.5). The key is the `BUTTONDOWN_API_KEY` Actions secret.
- Test sending against a mock server via `BUTTONDOWN_API_URL`, never a real send. Manual workflow runs default to `draft`.
- Don't hand-edit `newsletter/*.html` or `log.json`; they are written by the workflow.

## Verify every change
- `node scripts/check-content.mjs` must pass. If the content model changes, update this script.
- Check the page at desktop (1280px) and phone (375px) widths, in light and dark themes, with no horizontal scroll and no console errors (Playwright is available in cloud sessions).

## Style
- Keep comments learner-friendly: say *why*, not just *what*.
- Keep `README.md` in sync when the content model or workflow changes.
