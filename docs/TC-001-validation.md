# TC-001 · Acceptance and release validation

Version 1.0 · READY

The tester owns `tests/**` and `playwright.config.ts` plus serialized Playwright-only package/lockfile changes after foundation. The application keeps React/React DOM as its runtime dependencies. Exercise the ordinary npm scripts and actual browser rendering. Use Playwright’s Chromium, Firefox and WebKit projects when installed. If a browser or API is unavailable, report that engine or capability as unverified and use targeted feature-disabled scenarios for the exercised fallback branches. Record actual versions, commands, results and environment limitations. Independent review and release use this same evidence.

## Build and delivery

| ID | Fixture or scenario | Expected evidence |
| --- | --- | --- |
| TC-001.01 | Run `npm install`, an explicit no-emit check of actual TypeScript application and config sources, and `npm run build` | Install and both validation commands exit zero. The code is strictly checked. The build completes without warnings or errors. Distribution contains final HTML and assets without server scratch modules. |
| TC-001.02 | Launch `npm run dev` and `npm run preview` and inspect raw HTML for both | Valid Thai metadata, full content markup and real asset links are present before client JavaScript. Expect a real h1, all summaries, section IDs and hrefs. |
| TC-001.03 | Load both URLs with JavaScript disabled, once in light and once in dark system appearance across the two URLs | Linked CSS produces exact computed page color, visible content and themed text. Main-nav fragment links and native disclosures operate, the first is open by default, and disclosure content obeys native closed semantics. Only usable content and controls are visible with JavaScript disabled. |
| TC-001.04 | Hydrate dev and preview with browser JavaScript | Heading/disclosures persist without JavaScript errors, failed local resource loads or hydration warnings. Local JS and CSS work with remote fonts blocked. |

## Content, layout and accessibility

| ID | Fixture or scenario | Expected evidence |
| --- | --- | --- |
| TC-001.05 | Inspect headings/landmarks, accessible names, relative links and static values | One h1 with exact Thai copy. Row order, versions and years come from FT-003. Confirm heading-led sections, definition list, working anchors, email and profile hrefs, footer, title and description. |
| TC-001.06 | Desktop >= 1024px, then 761px, 760px, and 360px | Left-aligned content shell caps at 62rem. Hero and skills collapse as specified. Wrapped nav and project summary are readable without horizontal overflow. Body and heading line-heights meet FT-001. |
| TC-001.07 | Keyboard from the top through links and controls, in light and dark | Skip link is first and moves to main. Nav jumps correctly. Focus has a 3px accent outline. Keyboard activation switches themes and the pressed state describes the theme. Project controls toggle independently via keyboard. A focused pending reveal item becomes visible. |
| TC-001.08 | Read computed colors for page, status/detail surfaces, labels, headings, chips, links and button in both themes | All normal text pairs meet 4.5:1. Accent appears in details and the button uses inverse tokens. Focus stays legible. Include the spotlight active state where measurable. |

## Interaction, motion and fallbacks

| ID | Fixture or scenario | Expected evidence |
| --- | --- | --- |
| TC-001.09 | No saved preference and light/dark system, switch and reload, invalid manual preference, and storage access that throws | CSS follows system absent valid storage. Valid values override and persist. Invalid data is ignored. A storage error leaves the page usable and manual toggle changes the current page. If the system changes while following it, state reflects the new preference. |
| TC-001.10 | Normal motion on Chromium or another engine with View Transitions, then simulate missing API and emulate reduced motion | Supported toggle starts a radial transition from button center with 700ms CSS duration and releases transient class/properties. Missing and reduced paths update without transition, including keyboard activation. |
| TC-001.11 | Scroll through sections and back. Observe reveal classes, motion directions, delays and decoration. Repeat with IO omitted. | Each reveal target becomes visible once, including bottom-of-page content. Hero delays are 0/.15/.30/.45s and project delays are .10/.25/.40/.55s. Skills stagger as well. Underline, timeline and badges animate, and the missing observer path leaves visibility intact. |
| TC-001.12 | Compare progress at top, intermediate, bottom, and after native project toggle/resize | Fixed 3px strip, left origin, 0 at top, expected normalized position after the animation frame, 1 at bottom, recalculation after layout change. |
| TC-001.13 | Hover primary button, project title, chips, email, and move pointer over status card | Lift 3px, shift 6px, chip lift 2px, email underline 7px and live size-independent spotlight coordinates. CSS handles the cosmetic transform. In reduced motion those transforms, all animations and transitions are disabled and content is visible. |
| TC-001.14 | Open/close disclosures under normal motion across installed engines | Plus/× matches state. The body opens and closes with native semantics. Supported engines interpolate intrinsic height and visual transition. Unsupported engines open with the CSS fade/slide fallback and retain independent native disclosure behavior. |

For motion assertions wait for an explicit stable condition or inspect assigned computed styles and API invocations. Distinguish unsupported browser capabilities from application failures. Provide a brief visual review of 360px and larger widths in light and dark themes. Use [architecture colors](architecture.md#colors-and-accessibility) for known contrast pairings and report actual application observations.

Release reruns critical build and production-browser checks, reviews `dist/`, verifies README covers content and token editing, and records any gate that could not be run. See the [plan](plan.md).
