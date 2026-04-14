# AGENTS

## Stack and commands
- Bun only. Use `bun`, not npm/pnpm/yarn. Root scripts are `bun run dev`, `bun run lint`, `bun run test`, `bun run test:e2e`, `bun run build`, `bun run preview`.
- `bun run build` runs `vue-tsc --noEmit && vite build`, so build already includes typechecking.
- `bun run test:e2e` already sets `NO_PROXY/no_proxy` and runs Playwright against a built preview server.

## Architecture that is easy to miss
- This is a single Vue app mounted from `src/main.ts`; app wiring lives in `src/App.vue`.
- There is no Vue Router. `App.vue` switches between the homepage and the `/rd` experience by checking `window.location.pathname`.
- The `/rd` flow is its own subsystem: UI in `src/components/rd/RdPage.vue`, state in `src/composables/useRdPage.ts`, and URL/WebVPN/network-detection logic in `src/lib/rd.ts`.
- Homepage state is composed from `useLocale`, `useTheme`, `useAboutHash`, and `useSearch`; prefer extending those composables over adding duplicate state paths.

## Content rules
- Site content is assembled from split JSON files in `src/content/config/` via `src/content/index.ts`; do not inline large content blobs into components.
- `loadSiteData()` always validates content through `src/content/validateSiteData.ts` before use.
- Validation is stricter than the JSON schema alone: it also enforces unique ids, valid URLs/icon paths, and that every search engine template contains `{query}`.
- Localized content is required in both `zh` and `en`; schema-backed content objects use `{ zh, en }` pairs.
- About blocks only support the validated shapes in the schema/validator (`paragraph` and `link`).

## UI constraints verified in code/tests
- Keep the homepage bilingual (`zh` and `en`). Locale defaults to `zh` and persists in storage key `zjuintl:locale`.
- Keep About / Locale / Theme controls in the top bar. Theme is an in-page toggle, not a separate page.
- Preserve the existing help-text pattern for links: tooltip-style help on links that provide help text; do not add persistent inline help toggles unless explicitly requested.
- Theme persistence uses `zjuintl:theme` and applies to both `document.documentElement.dataset.theme` and the homepage container theme state.
- About dialog deep-linking is hash-based (`#about`) via `history.replaceState`; changes here can easily break tests.

## Tests and verification
- Vitest covers `tests/**/*.spec.ts` and excludes `tests/**/*.e2e.spec.ts`. Playwright covers only `**/*.e2e.spec.ts` under `tests/`.
- For code changes, run `bun run lint`, `bun run test`, and `bun run build`.
- For visual/layout/interaction changes, also run `bun run test:e2e` and verify in a real browser.
- E2E runs against `bun run build && bun run preview -- --host 0.0.0.0 --port 4317 --strictPort`, not the Vite dev server.
- Responsive checks matter for homepage header/search/control changes. Existing e2e coverage explicitly checks 430, 390, and 320 widths for overflow and top-bar collisions.
- Vitest setup in `src/test/setup.ts` clears DOM, localStorage, theme, and history after each test. Keep that isolation intact when adding tests.

## Editing conventions
- Use TypeScript + Vue SFCs with 2-space indentation and small reversible diffs.
- Reuse existing helpers before adding new abstractions, especially in `src/composables/` and `src/lib/`.
- Do not introduce npm workflows or `package-lock.json`.
- Do not commit runtime/temp outputs such as `.omx/`, `.playwright-cli/`, `output/`, or `dist/`.

## Commit notes
- Use Conventional Commit subjects (`feat`, `fix`, `docs`, `refactor`, `test`, `build`, `chore`), optionally with scope.
- Keep the subject imperative and concise; add extra context in the body only when useful.
