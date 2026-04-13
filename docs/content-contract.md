# Site data contract

This repository keeps the homepage content contract in the shipped Vue/Vite app, not in a parallel Python toolchain.

## Canonical files
- `src/content/site-data.schema.json` — canonical JSON Schema.
- `src/content/config/site.json` — site-level configuration such as branding, about content, search engines, and utility controls.
- `src/content/config/links.json` — section/category structure plus the shipped link set.
- `src/content/validateSiteData.ts` — runtime validator built on the same schema.
- `src/content/index.ts` — assembles the split JSON files into the runtime `SiteData` object.
- `tests/schema.spec.ts` — schema and domain regression coverage.

## Contract highlights
- All required user-facing strings use `{ zh, en }` localized objects.
- Utility controls are separate from normal links and limited to `about`, `localeToggle`, and `themeToggle`.
- The About control may declare a `hash` target (for example `#about`) for deep-link support.
- Search engines must declare a stable `id`, bilingual label, and a `template` containing `{query}`.
- Section IDs are globally unique and link IDs are unique within each section.
- Optional help text is bilingual whenever present.

## Validation workflow
Run the schema/data regression path with bun:

```bash
bun test tests/schema.spec.ts
```

Run the full verification path:

```bash
bun test
bun run lint
bun run build
NO_PROXY=127.0.0.1,localhost bun run test:e2e
```

## Maintenance notes
- Keep `site-data.schema.json` as the single source of truth before changing TypeScript types.
- Keep shipped content in `src/content/config/` for simple imports, schema validation, and static bundling.
- `links.json` should own sections and links; `site.json` should own non-section site settings.
- Use the shipped dataset to compare layout density against `zjuers.com` before curating International Campus-specific content.
