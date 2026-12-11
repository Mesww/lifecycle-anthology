# Lifecycle Anthology architecture

Version 1.1 · READY

A Thai-language, single-page portfolio presents a full-stack developer’s work, skills, and contact information. React owns the semantic markup. Vite serves the development app and produces a static production site. Tailwind CSS v4 supplies layout and typography utilities through the Vite plugin and inline theme aliases. Plain CSS owns theme tokens, responsive details and animation. Browser APIs supply progressive enhancement. The application is static and has no backend.

## Runtime and build

```mermaid
flowchart TD
  Data[src/data] --> App[App and portfolio components]
  App --> SSR[React DOM server rendering]
  App --> Client[React DOM browser entry]
  SSR --> HTML[Static production HTML]
  CSS[CSS tokens and styles] --> HTML
  Client --> Hydration[Hydrate production / mount development]
  HTML --> Hydration
  Hydration --> APIs[IntersectionObserver / scroll / media query / View Transition]
```

The production build inserts `renderToString(<App />)` into Vite’s processed `index.html`. In development, the HTML transform loads the same server entry through Vite’s `ssrLoadModule` and renders each requested page. The browser hydrates the same tree into the populated root in both modes. The development and production sites support no-JavaScript navigation, styled readable content, links and native disclosures. The theme bootstrap runs before the application’s first paint, uses a validated saved choice when available, and leaves CSS media queries to handle the system preference in its absence.

Use React and React DOM as the sole runtime dependencies. The Vite React plugin, TypeScript, Tailwind CSS and its Vite plugin are development/build dependencies. Browser testing may use Playwright development tooling. The workspace root is the runnable Vite application. [Vite prerender guide](https://vite.dev/guide/ssr.html#pre-rendering-ssg), [Tailwind Vite guide](https://tailwindcss.com/docs/installation/using-vite), [View Transition guide](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using), [native details styling guide](https://developer.chrome.com/blog/styling-details).

## Paths and ownership

| Owner | Write scope | Contracts |
| --- | --- | --- |
| Architect | `docs/**` | Architecture, plan, FT, FN, CP, TC and references |
| Foundation developer | `package.json`, foundation dependency lockfile, TypeScript and Vite configuration, `index.html`, `src/index.css`, `src/entry-server.tsx`, `scripts/prerender.mjs` and scaffold configuration | [FT-001](FT-001-foundation.md) |
| Interaction developer | `src/main.tsx`, `public/theme-init.js`, `src/hooks/**` | [FT-002](FT-002-interaction.md) |
| Content developer | `src/App.tsx`, `src/data/**`, `src/components/**` | [FT-003](FT-003-content.md) and [CP-001](CP-001-components.md) |
| Tester | `tests/**`, `playwright.config.ts` and coordinated Playwright-only package and lockfile changes after Foundation | [TC-001](TC-001-validation.md) |
| Release | `README.md`, its narrow `.gitignore` integration and release verification | [Implementation plan](plan.md) |

The three developer scopes can be written independently against the defined contracts. A workspace build requires all three scopes to be present because the foundation imports content, content imports hooks, and the interaction entry imports content. Serialize package/lockfile edits if Playwright tooling is added after foundation install. Coordinate with the owner before a cross-scope change.

## Shared integration contract

- `src/App.tsx` exports default `App(): React.JSX.Element` with no props. Both entries import the same default component. Rendering modules remain safe to import and render without browser globals.
- `index.html` directly links `/src/index.css` as a stylesheet. Vite serves processed CSS in development and emits a hashed stylesheet link in production. HTML owns stylesheet loading in both modes.
- `src/data/metadata.json` exports an object with string `title` and `description`. Vite injects the escaped values in its HTML transform in development and production.
- `index.html` has root `id="root"` with empty template content, classic public script `/theme-init.js` in the head, and module entry `/src/main.tsx`. The same server entry replaces the root contents at request time in development and at build time in production. Keep the root shape stable or update the producer and consumer in the same foundation change.
- Theme key `lifecycle-theme` stores only `light` or `dark`. The same values are accepted in HTML `data-theme`. Undefined explicit theme follows the display’s current preference.
- CSS hooks and dynamic properties are contractual in [CP-001](CP-001-components.md). The assigned owner may add purely internal selectors, helpers and types.

## Colors and accessibility

Theme primitives stay exact. Ordinary text uses ink on the page or cards. Muted text belongs on the page, where it measures 5.74:1 light and 5.30:1 dark. The dark muted-on-surface pairing measures 4.17:1, and the accent-on-surface pairings measure 4.46:1 light and 3.61:1 dark. Use ink for surface text and use accent in underlines, borders, focus rings, the progress strip and other details. Ink against the page or surface measures at least 8.45:1 in both modes. Use the page color as the inverse primary button label.

Keep content visible by default. The CSS reveal opt-in requires `html.js.reveal-ready`, applied in the browser after an observer is ready. Reduced motion disables visual movement and reveals all content. View transitions and animated native disclosure height are independent enhancements. Keyboard and no-script operation use ordinary links and native controls.

See [FT-001](FT-001-foundation.md), [FT-002](FT-002-interaction.md), [FT-003](FT-003-content.md), [FN-001](FN-001-interaction-contracts.md), [CP-001](CP-001-components.md), [TC-001](TC-001-validation.md), and the [reference examples](examples/portfolio-patterns.md).

## Static container deployment · FT-004

The existing prerender pipeline remains the production artifact contract. A multi-stage Node 24 Alpine build runs `npm ci` and `npm run build`; nginx stable Alpine serves only the resulting static site on port 80. See [FT-004](FT-004-deployment.md), [FN-005](FN-005-deployment-contracts.md), [TC-002](TC-002-deployment-validation.md), and the [deployment reference patterns](examples/deployment-patterns.md).

```mermaid
flowchart LR
  Browser[HTTPS wmes.site] --> Cloudflare[Cloudflare edge and existing tunnel]
  Cloudflare --> Tunnel[Existing cloudflare-tunnel container]
  Tunnel -->|Shared external Docker network HTTP port 80| Web[portfolio-web nginx]
  Build[npm build and prerender] --> Dist[Static dist]
  Dist --> Web
```

The Compose project `lifecycle-portfolio` owns only service `portfolio-web`. It joins a pre-existing external network named by `TUNNEL_NETWORK` (default `portfolio-tunnel` until the operator configures the actual name). Production publishes no host port. The existing tunnel gains only public hostname `wmes.site`, targeting `http://portfolio-web:80`; Nextcloud, existing tunnel routes and credentials remain independently managed. Local Compose overlay replaces the external network with a project-scoped managed network and exposes `127.0.0.1:8080` without needing the production network.

Deployment ownership supplements the application ownership table: configuration developer owns `Dockerfile`, `.dockerignore`, `compose.yaml`, `compose.local.yaml`, `nginx/default.conf`, `.env.example`; guide developer owns `docs/deployment.md`; tester owns `docs/deployment-validation.md`; architect retains deployment contract/example ownership. Configuration and guide are independent parallel tasks. No deployment dependency is added to the application.
