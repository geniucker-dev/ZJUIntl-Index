# ZJU International Campus Light Homepage — Verification Checklist

Use this checklist for final regression passes on the shipped app.

## Preconditions
- `bun.lock` is present and the repo uses bun-only commands.
- Dense and reduced fixtures are selectable.
- JSON Schema validation is exercised through `tests/schema.spec.ts`.

## Green-path verification sequence
1. **Schema and domain validation**
   - Run `bun run test`.
   - Confirm invalid fixtures still fail in `tests/schema.spec.ts`.
2. **Lint and type safety**
   - Run `bun run lint`.
   - Run `bun run build` to cover `vue-tsc --noEmit` plus static bundling.
3. **Browser automation**
   - Run `NO_PROXY=127.0.0.1,localhost no_proxy=127.0.0.1,localhost bun run test:e2e`.
   - Verify theme persistence, locale switching, about dialog flows, dense-fixture coherence, and empty-search focus retention.
4. **Manual browser inspection**
   - Open the local site in a real browser.
   - Compare overall section/link density against `https://zjuers.com/`.
   - Confirm top-right utility controls and hover/focus tooltips behave as intended.

## Evidence to capture
- Exact commands executed
- PASS/FAIL result for lint, unit/component, build, and e2e checks
- Notes from manual Playwright comparison against `zjuers.com`
- Any visual overflow, accessibility, or content-density regressions

## Product-specific checks
- Seed content remains zjuers-aligned rather than Intl-campus-specific
- About / locale / theme stay in the top-right
- Theme remains an in-page toggle
- Help text uses hover/focus tooltip behavior instead of extra persistent buttons
