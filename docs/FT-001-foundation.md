# FT-001 · Build, theme tokens, layout and CSS motion

Version 1.0 · READY

**Objective.** Provide the application scaffold, responsive visual system and static build. File ownership and integration boundaries are in the [architecture](architecture.md#paths-and-ownership). Selector contracts are in [CP-001](CP-001-components.md). Required validation is in [TC-001](TC-001-validation.md).

## FN-004 · Build and prerender contract

Use the Vite React TypeScript scaffold and npm. Preserve strict TypeScript. Configure React and `@tailwindcss/vite` plugins in Vite. Import Tailwind in `src/index.css` with `@import "tailwindcss";` and expose CSS token aliases through `@theme inline`. Use no JavaScript Tailwind config. Keep `dev`, `build`, and `preview` npm scripts. Type-check both application and Vite config from the production build. An explicit no-emit check must traverse the actual source projects, e.g. `tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json` with scaffold references.

`src/entry-server.tsx` exports `renderPage(template: string): string`. It inserts `renderToString(<App />)` into exactly one empty `#root` in the HTML passed to it. Throw a clear error if the root is missing or ambiguous. `npm run build` type-checks, bundles the client, bundles the server entry to a scratch path such as `node_modules/.cache/lifecycle-prerender`, then invokes `scripts/prerender.mjs`. The script reads the client-generated HTML, calls the bundled `renderPage` and writes the resulting document. In development, the Vite HTML transform uses `context.server.ssrLoadModule("/src/entry-server.tsx")` and calls the same `renderPage` on the transformed template. The build-time HTML transform has no dev server and leaves the root empty for the build’s prerender step. Preserve the Vite asset tags and the metadata. Link `/src/index.css` from HTML so Vite can serve and bundle the stylesheet even when JavaScript is disabled. Keep the intermediate server bundle outside `dist/`. A typical integration is `tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir node_modules/.cache/lifecycle-prerender --emptyOutDir && node scripts/prerender.mjs`. The built file contains the h1, all project summaries and section anchors before JavaScript runs.

The HTML document uses `lang="th"`, UTF-8, `width=device-width, initial-scale=1.0, viewport-fit=cover`, and the title/description imported from `src/data/metadata.json`. Use a Vite HTML transform with fixed placeholders and appropriate HTML escaping for text and a double-quoted metadata attribute. Load Bricolage Grotesque and IBM Plex Sans Thai via Google Fonts with swap and system fallbacks. Bricolage headings fall back to IBM Plex Sans Thai for Thai glyphs. Load the classic theme initializer in the head before the render entry. Development and production serve the same copy and the same CSS. Use no Vite template logos, assets, starter copy or favicon.

## Theme and layout

| Primitive | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| Page | `--bg` | `#FBF1C7` | `#282828` |
| Surface | `--surface` | `#EBDBB2` | `#3C3836` |
| Ink | `--ink` | `#3C3836` | `#EBDBB2` |
| Muted | `--mute` | `#665C54` | `#A89984` |
| Line | `--line` | `#D5C4A1` | `#504945` |
| Accent | `--acc` | `#AF3A03` | `#E56D20` |

Use a light default, a dark `prefers-color-scheme` branch for the root with no explicit theme, and explicit light/dark HTML selectors whose palettes win when present. Apply compatible `color-scheme`. Map aliases `--color-page`, `--color-card`, `--color-ink`, `--color-muted`, `--color-rule`, and `--color-accent` to the six primitives. Map `--font-heading` and `--font-body` to their stacks. Tailwind utilities suit layout, spacing and typography. Complex state selectors and pseudo-elements belong in CSS. Inline styles are for dynamic custom-property values only.

The content shell is left-aligned within a centered container no wider than 62rem. Paragraphs cap around 36rem and body line-height is at least 1.75. Headings use at least 1.25 line-height. Above 760px, lay out the hero and card in two columns and skills in three. At 760px and below, switch both to one column. Header and project summary adapt or wrap as needed without horizontal scrolling at 360px. Include sensible spacing around touch targets and focus outlines. The fixed progress strip sits at `env(safe-area-inset-top, 0px)`, is 3px high, and scales from its left edge. The main shell observes horizontal safe-area padding where appropriate.

Use ink for text on surfaces including project badges and the status card. Use muted text on the page only. Primary button uses ink fill and page-color label. Orange is reserved for details, e.g. version borders, timeline, small markers, physical underline, focus and progress. All interactive keyboard focus uses a conspicuous 3px accent outline with offset. Accent is above 3:1 against both surface and page in both themes. Identify interactive elements with conventional control shapes, text, underlines or other visible cues. Preserve normal and interactive-state text contrast at 4.5:1 or higher.

## Motion and fallbacks

| Treatment | Required implementation behavior |
| --- | --- |
| Hero entrance | With `html.js`, h1, description, action group, and status card enter via rise and fade by 0.15s offsets (0, .15, .30, .45). |
| Section reveal | Section rise/fade once, project rows enter from the left with a stagger within .10–.55s, skill groups stagger, and `in` drives each reveal. Only `html.js.reveal-ready` can hide reveal targets. |
| Section heading and timeline | On section reveal, draw the heading underline and scale the project's timeline from 0 to 1 vertically. Project version badges overshoot once as their rows reveal. Under disabled motion or JS, draw these decoration states in full. |
| Status spotlight | Use a faint orange radial gradient at `--mx` / `--my` when activated by fine mouse/pen input. Maintain at least 4.5:1 text contrast. |
| Primary action | Pointer hover lifts 3px, adds a shadow, and sweeps a subtle highlight. |
| Project details | Pointer hover shifts the title 6px. The open marker becomes × via CSS shape or initial/text replacement with equivalent decorative semantics. Use native `details`. On supported engines use `::details-content` with intrinsic size interpolation (`interpolate-size: allow-keywords`), discrete content visibility and fade/slide. Where intrinsic animation is unavailable, apply a gentle open fade/slide to the inner content with native height behavior. |
| Skills and project chips | Pointer hover lifts 2px with an accent border and faint fill. Use ink for text if the fill is a surface tint. |
| Email | Pointer hover expands its underline to 7px. |
| Theme switch | With `html.theme-transitioning`, suppress default old/new crossfade and any body/background color transitions during the 700ms radial reveal on the new root snapshot. The old snapshot remains behind it. Use `--theme-x`, `--theme-y` and `--theme-radius` from FN-003. |
| Reduced motion | Disable animations and transitions, including hover displacement and smooth scroll. All reveal targets and their decoration remain visible, native disclosures still respect open/closed semantics, and the progress indicator reflects scroll without easing. |

Feature-query advanced CSS. Hover effects must stay legible and key interactions usable without hover. Initially unenhanced content is visible. The no-script page hides only enhancements with no usable action, including theme toggle and progress, while system CSS theme works.

## Acceptance

1. [TC-001](TC-001-validation.md) verifies the type check, build without errors/warnings, static HTML and fallback behavior.
2. The exact tokens, typography, layout breakpoints and keyboard focus are observable in browser computed styles. All normal text pairings pass the specified WCAG contrast threshold.
3. CSS motion follows the properties, direction, stagger, feature support and accessibility conditions above.
