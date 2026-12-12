# TC-003 · Project case study validation

Version 1.0 · READY · Architect validated 2026-12-12

Owner: tests task, `tests/**`. Implements [FT-005](FT-005-project-case-studies.md) and [FN-006](FN-006-project-contracts.md). Keep existing test strength; correct stale baseline text against current `site.ts` and `projects.ts`, including hero, four names/years/contact metadata. Preserve all independent details, motion, responsive, static and theme checks. Do not change source to match obsolete tests.

## Required cases

| ID | Action | Expected result |
| --- | --- | --- |
| TC-003.01 | Open each `.project-open` with click and Enter/Space | Accessible dialog with right name, preserved overview/category/technology metadata and nonempty problem/solution/intended value. First focus close. Close restores exact triggering button. |
| TC-003.02 | Open/close case while other disclosures are toggled | Disclosures remain independent with unchanged open states and synchronized markers; button visible even for closed disclosure. |
| TC-003.03 | Start with `/?source=test#work`, open Flowcast then close | Query adds exact project slug, unrelated query/hash preserved, background scroll locked; close restores URL/scroll/focus. Back closes, Forward reopens. |
| TC-003.04 | Direct URL `/?source=test&project=gems#skills`, reload, close | Opens only after hydration, no error; close removes project while preserving source/hash and does not leave site. Refresh valid link reopens. |
| TC-003.05 | Invalid/empty/case-mismatched project query | Normal portfolio usable, no open bogus modal or crash. Navigating Back between valid project URLs updates selected content. |
| TC-003.06 | Keyboard Tab/Shift+Tab and Escape | Focus stays in topmost modal. Viewer Escape closes only viewer and returns enlarge focus; second Escape closes case and restores trigger. |
| TC-003.07 | Actual production data contains zero screenshots | No gallery, empty thumbnail/nav/enlarge controls, broken image request or fabricated screenshot. All textual content remains complete. |
| TC-003.08 | Safe gallery fixture with one and three screenshots | One has preview/caption/enlarge and no navigation; three preserve order, thumbnails select, previous/next wrap, viewer matches selected image and supports navigation. |
| TC-003.09 | Delayed and failed image fixture, including cached images | Visible stable loading frame then rendered contain image; failure message replaces broken image icon, enlarge disabled/unavailable for failed image; another image remains usable. |
| TC-003.10 | 360px and 1440px, light/dark, reduced motion | Case/viewer/controls fit width, content scrolls, no page overflow; theme colors readable, focus visible; reduced-motion transitions disabled. Capture desktop/mobile previews when available. |
| TC-003.11 | Production and dev responses, JS disabled, failed remote fonts | Original prerendered project content/disclosures/navigation readable; enhancement button hidden without JS; no hydration warning/pageerror when enabled, including valid direct URL. |
| TC-003.12 | Data/content audit | Exact lowercase slugs unique; all screenshot arrays initially empty; metadata preserved; Thai copy faithful to brief; no unverified realtime/ETA/GPS/geofence/liveness or measured outcomes. |

## Gallery fixtures and references

Use test-only browser fixture/component harness if needed to render named ProjectGallery with safe screenshot arrays. Prefer a Vite-served test harness under tests/fixtures that imports the component, inside a native parent dialog for nested behavior; do not ship demo screenshots or a public production test route. Test SVGs may be generated/intercepted at test runtime and visibly synthetic test assets, never actual-system images. Tests must exercise actual component, not a copied gallery implementation. Browser interception can provide delayed/failed image responses. Clean up fixture routes/processes.

Reference existing `tests/site.spec.ts` for dev/preview, themes, no-JS and hydration patterns, and `tests/motion.spec.ts` for reduced motion and independent disclosures. Actual selectors/public names are in FN-006. Tests may add stronger assertions without prescribing private state.

## Verification and evidence

Run repository commands `npm run typecheck`, `npm run lint`, `npm run test:e2e`, `npm run build`. E2E uses existing configured Chromium, Firefox and WebKit, production preview 4177 and SSR dev 5177. Record actual results, failures and environment limitations; never label unavailable browser execution as pass. Typecheck covers fixtures if included in TS project; lint must cover added test files. Check generated dist HTML includes current project metadata and section anchors. No merge/deploy required or authorized.

## Browser captures

The production preview shows Flowcast with no project images at
[1440 × 1000 in dark mode](previews/flowcast-desktop.png) and
[390 × 844 in light mode](previews/flowcast-mobile.png). These are portfolio UI
captures with reduced motion and system font fallback. They are excluded from
the published assets.

## Verification record · 2026-12-12

Tested against main at `6ffcd16` with Node 24.22.3 and locked packages from
`npm ci`. No dependency manifests changed.

| Check | Result |
| --- | --- |
| `npm run typecheck` and `npm run lint` | Passed |
| `npm run build` | Client, SSR and static prerender passed. The HTML retains all four original disclosures and section links. No gallery fixtures were emitted. |
| `npm run test:e2e` | 103 of 105 passed, including all 39 TC-003 cases across Chromium, Firefox and WebKit. Firefox TC-001.07 failed with programmatic focus and WebKit TC-001.03 exceeded 30 seconds. |
| `npm run test:e2e -- --grep 'TC-001.07\|TC-001.03' --timeout=90000 --workers=2` | 6 of 6 passed. TC-001.07 now uses Tab and verifies focus, its visible backing and contrast on every contact link. TC-001.03 retained all assertions. |
| Additional browser checks | Same-document Flowcast to UNORA history traversal passed on dev and preview with no hydration errors. A 360px touch check opened the viewer, selected a second image and dismissed the viewer. |

The repeat build emitted the same client JS and CSS hashes as the full run.
The cloud host required a writable Firefox profile and local WebKit shared
libraries. Playwright's system library check was skipped after installing the
libraries in the browser bundle and verifying a real WebKit page load. No
changes to the repository's browser configuration were needed.
