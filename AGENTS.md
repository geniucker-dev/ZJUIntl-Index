# AGENTS

## Repo Summary
- Project: `ZJUIntl Index`
- Stack: Vue 3 + Vite + TypeScript
- Package manager/runtime: **bun only**
- Output: static site for GitHub/Cloudflare deployment

## Hard Requirements
- Keep the site **bilingual**: `zh` and `en`
- Keep **About / Locale / Theme** controls in the **top-right**
- Theme is an **in-page toggle**, not a separate dark-mode page
- Current seed content should stay aligned with **zjuers.com** link grouping and density until curated replacement content is provided
- Link help text should remain **hover/focus tooltip** based on desktop; do not add persistent inline help buttons unless explicitly requested

## Project Structure
- `src/components/homepage/` — homepage UI
- `src/composables/` — theme, locale, search, about-hash state
- `src/content/` — JSON fixtures, schema, validation
- `src/lib/` — small shared utilities
- `tests/` — unit, component, schema, and e2e tests
- `docs/` — content contract and verification notes
- `public/` — static assets such as icons

## Editing Rules
- Use TypeScript and Vue SFCs with 2-space indentation
- Keep components focused and avoid unnecessary abstractions
- Reuse existing helpers before adding new ones
- Prefer small, reversible diffs
- Do not introduce npm workflows or `package-lock.json`
- Do not commit runtime or temporary folders: `.omx/`, `.playwright-cli/`, `output/`, `dist/`

## Commands
- `bun run dev`
- `bun run build`
- `bun run preview`
- `bun run test`
- `bun run test:e2e`
- `bun run lint`

## Verification Rules
- For code changes: run `bun run lint`, `bun run test`, and `bun run build`
- Schema validation is required; do not treat build success as sufficient
- For visual/layout/interaction changes, verify in a **real browser**
- When reference parity matters, inspect `https://zjuers.com/` with actual clicks/hovers
- Do not substitute fetch-only inspection, DOM-only reading, or pseudo-click code for visual QA

## Responsive QA
- If header, search, controls, or section layout changes, check at minimum:
  - desktop (`1440` or similar)
  - tablet (`768`)
  - mobile (`430`, `390`, `320`)
- Watch for:
  - horizontal overflow
  - header/control overlap
  - broken search layout
  - collapsed or unreadable link grids

## Commit Notes
- Use **Conventional Commits** for the subject line, following `type(scope): description` when scope helps
- Prefer types from the spec such as `feat`, `fix`, `docs`, `refactor`, `test`, `build`, and `chore`
- Keep the subject imperative and concise
- If extra context is useful, put it in the body after a blank line
- Lore-style trailers are preferred when useful: `Constraint:`, `Rejected:`, `Confidence:`, `Scope-risk:`, `Tested:`, `Not-tested:`
