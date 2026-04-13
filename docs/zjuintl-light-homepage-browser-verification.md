# ZJU International Campus Light Homepage — Browser Verification

This repository now ships a runnable Vue 3 + Vite + TypeScript homepage with bun-based browser checks.

## Current browser contract
Playwright validation should keep these product decisions stable:

1. **Layout density**
   - Seed content should stay close to `https://zjuers.com/` in section count and link density.
   - The current shipped data mirrors zjuers content; it is not yet International Campus-specific.
2. **Top-right utility controls**
   - About, locale, and theme controls stay in the top-right.
   - Theme is an in-page toggle, not a separate dark-mode page.
3. **Search behavior**
   - Search engine switching works.
   - Empty search does not navigate and returns focus to the input.
4. **Bilingual behavior**
   - Chinese and English UI strings both render from localized config data.
   - Locale choice persists across reloads.
5. **About surface**
   - `#about` deep-link opens the dialog on load.
   - Escape closes the dialog.
6. **Tooltip behavior**
   - Link help content appears on hover and keyboard focus without adding extra layout buttons.

## Current executable coverage
- Browser tests live in `tests/homepage.e2e.spec.ts`.
- Local preview/dev entrypoints come from `bun run dev` and `bun run preview`.
- The app always loads the shipped config assembled from `src/content/config/site.json`, `src/content/config/search-engines.json`, and `src/content/config/links.json`.

## Recommended verification sequence
1. `bun run lint`
2. `bun run test`
3. `bun run build`
4. `NO_PROXY=127.0.0.1,localhost no_proxy=127.0.0.1,localhost bun run test:e2e`
5. Manual Playwright browser inspection against local preview and `https://zjuers.com/`

## Manual comparison focus
When reviewing in a real browser, compare:
- section grouping count
- visible link density
- search bar placement and engine selector behavior
- top-right utility controls
- tooltip hover/focus affordances
- desktop and narrow-width readability
