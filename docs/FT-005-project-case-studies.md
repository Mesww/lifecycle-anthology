# FT-005 · Project case studies

Version 1.0 · READY · Architect validated 2026-12-12

## Objective and scope

Enhance the existing four Work entries with accessible Thai case studies and a data-driven screenshot gallery. Preserve the portfolio, themes, independent native disclosures, no-script content, section fragments, SSR and prerendering. No runtime dependency, router, CMS, invented screenshots, project switching controls, deployment or unrelated refactor is needed. Contracts: [FN-006](FN-006-project-contracts.md), [TC-003](TC-003-project-validation.md).

## Autonomous grilling and fact checks

- Current source confirms React 19, TypeScript, Vite 8, Tailwind 4, Oxlint and Playwright; `build` runs TypeScript, client build, SSR build and prerender. Both server and browser render App. Browser APIs must therefore be effect/event only.
- Existing projects are Flowcast, UNORA, GEMS, FaceShutter; preserve IDs, names, versions, years, descriptions, technologies and absent external URLs exactly. Existing tests still expect placeholder Shelf/Tide/Paperplane names, an old hero, contact details and years: these assertions are stale against current source, not feature requirements. Correct factual assertions without removing interaction, visual, semantic or hydration coverage.
- The Thai site has no language switch. Preserve Thai prose, English product/technology names, and all section navigation. Do not add language state.
- Each project already uses an independent native `details`, first initially open. Replacing those controls would regress explicit TC-001.14 and no-JS behavior. Keep them; add a clear separate case-study button visible for JavaScript users even when a disclosure is closed.
- Native `dialog.showModal()` provides top-layer focus containment and background inertness with no library. A second native image dialog gives a natural nested viewer: Escape closes the image first, then the case study.
- `?project=flowcast` is compatible with the static single page and preserves existing `#work`, `#skills`, `#contact` anchors. A hash router would compete with existing navigation. Choose query state and preserve unrelated query parameters and history state.
- No approved screenshots are supplied. All production `screenshots` arrays begin empty; the complete case study still renders. Gallery behavior is verified with public-safe synthetic test fixtures, never fake production images.
- Owner-provided problem/solution/value copy is authoritative. Value is explicitly intended, never a measured result. No ETA/realtime claims for GEMS; no GPS/geofence/liveness claim for FaceShutter. Existing overview metadata remains factual repository content.
- Fullscreen means a near-viewport image dialog with proportional contain fitting and scroll if needed; the browser Fullscreen API is unnecessary. Thumbnails and previous/next image controls suffice; previous/next projects is optional suggestion omitted for simplicity.

## Ownership and dependency graph

| Task | Exclusive write scope | Dependencies |
| --- | --- | --- |
| Data | `src/data/projects.ts`, `public/projects/README.md` or equivalent image maintenance guide | FN-006A |
| Gallery | `src/components/ProjectGallery.tsx`, optional `src/components/ProjectGallery.css` | FN-006A type, FN-006C |
| Shell | `src/components/Projects.tsx`, `src/components/ProjectItem.tsx`, `src/index.css` | FN-006A, FN-006B, imports named ProjectGallery |
| Tests | `tests/**`, test-only safe fixtures under `tests/fixtures/**` | FN-006 and TC-003 |
| Architect | This FT and referenced FN/TC | No production edits |

Data/gallery/shell/tests can proceed independently against public interfaces; integration and verification follow all tasks. Gallery CSS must be imported by gallery if using a separate file, avoiding a competing write to index.css. Do not alter existing site data merely to satisfy outdated tests. Release coordinator owns final maintenance integration and test evidence, no merge/deploy.

## Acceptance criteria

1. All four cases open from distinct accessible buttons while disclosure toggles remain independent.
2. Dialog shows preserved overview/metadata, category, problem, solution, intended value and technologies in Thai with a labelled close button.
3. Valid direct query opens after hydration; invalid query leaves normal page usable. Open/close/Back/Forward preserve existing fragments and unrelated queries.
4. Keyboard focus is contained in topmost modal, initial focus lands on close, Escape closes the topmost viewer, and close restores trigger focus and background scroll.
5. Zero images produces no empty gallery chrome; one image has no redundant navigation; multiple support ordered thumbnails and inspection. Loading/failure states are readable and no broken image icon is left as the final UI.
6. Theme tokens, ink-on-surface contrast, reduced motion, 360px/desktop bounds and no-JS disclosures remain intact.
7. Required typecheck/lint/E2E/build pass with recorded actual evidence. Production prerender contains all original Work information and no hydration mismatch.

## Reference examples

Reuse [portfolio patterns](examples/portfolio-patterns.md) for SSR, semantic controls and theme token conventions. FN-006 includes focused query/gallery pseudocode; these examples supersede no other working behavior.

See [case study and screenshot maintenance](project-images.md) for the owner workflow.
