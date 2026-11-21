# Project rules for Claude Code

Seyyah Society website. A static single page with one maintainer (a CS student who is learning, so explain decisions).

## Before changing anything
- Read `context/REQUIREMENTS.md`. It is the source of truth.
- New feature → add or update a requirement (with an ID like `FR-8.1`) **first**, then implement it.
- Reference requirement IDs in commit messages and PRs.

## Hard constraints (from NFR-1, NFR-4)
- No frameworks, no npm dependencies, no build step. Plain HTML/CSS/JS only.
- `index.html` must keep working when opened from disk (`file://`), so no ES module imports and no `fetch()` of local files.
- All editable content lives in `js/content.js`. Never hard-code content in `index.html` or `main.js`.
- Insert content with `textContent` / the `h()` helper. Never use `innerHTML` with content strings.
- Respect `prefers-reduced-motion` for every new animation.
- Colours only via CSS tokens in `:root`. Add new tokens to **both** the light and the dark blocks.

## Verify every change
- `node scripts/check-content.mjs` must pass. If the content model changes, update this script.
- Check the page at desktop (1280px) and phone (375px) widths, in light and dark themes, with no horizontal scroll and no console errors (Playwright is available in cloud sessions).

## Style
- Keep comments learner-friendly: say *why*, not just *what*.
- Keep `README.md` in sync when the content model or workflow changes.
