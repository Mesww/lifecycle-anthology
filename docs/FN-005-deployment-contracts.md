# FN-005 · Build, serving and Compose interfaces

Version 1.0 · READY · Architect validated

Parent: [FT-004](FT-004-deployment.md). Required tests: [TC-002](TC-002-deployment-validation.md). Patterns: [deployment examples](examples/deployment-patterns.md).

## Public configuration interface

These are configuration types, not application TypeScript exports.

```ts
type DeploymentEnvironment = {
  TUNNEL_NETWORK?: string // exact existing Docker network name; default portfolio-tunnel
  COMPOSE_PROJECT_NAME?: string // standard Compose override; default lifecycle-portfolio
}
type Origin = 'http://portfolio-web:80'
type PublicHostname = 'wmes.site'
type LocalPreview = 'http://127.0.0.1:8080'
```

The `.env.example` documents `TUNNEL_NETWORK=portfolio-tunnel`. Production uses `${TUNNEL_NETWORK:-portfolio-tunnel}` as external network name. The operator must discover and configure the actual name; the default is a placeholder convention, not a claim about the VPS. No build arguments or application environment variables are required. Compose's normal `-p`/`COMPOSE_PROJECT_NAME` controls are allowed for isolated testing; service name and origin do not change.

## Build interface

Input: repository with valid `package.json`, `package-lock.json`, all existing build sources/configuration and access to base-image/npm registries or their cache. Invoke `docker compose build` or `docker compose up -d --build`.

Output: nginx runtime image containing the existing build's prerendered `dist/index.html`, `/theme-init.js`, hashed CSS/JS and other public files. npm dependency or type/build/prerender failures fail the image build; never ship an empty document or reuse host `dist/`. The build stage must not set production-only dependency installation before `npm ci`: Vite and TypeScript are development dependencies needed during compilation. Image tags may be updated by a future reviewed change; do not choose an obsolete nginx tag merely because it is cached.

## HTTP interface

| Request | Output | Caching |
| --- | --- | --- |
| `GET /` or `GET /index.html` | 200, `text/html`, rendered portfolio h1/sections and asset links | `Cache-Control: no-cache` |
| `GET /theme-init.js` | 200, JavaScript MIME type, existing theme initializer | `Cache-Control: no-cache` |
| `GET /assets/<emitted-hash>.js` | 200, JavaScript MIME type, built JS | `public, max-age=31536000, immutable` |
| `GET /assets/<emitted-hash>.css` | 200, `text/css`, built CSS | `public, max-age=31536000, immutable` |
| `GET /missing-page` or `/assets/missing.js` | 404, never the portfolio document | No immutable header |

Other existing public files are served normally. Fragment requests such as `/#projects` request `/` from nginx and navigate in the browser. Healthcheck requests `/`, uses a command available in the chosen runtime image (for example BusyBox `wget`), returns success only on a successful HTTP response, and declares a reasonable startup allowance, interval, timeout and retries. Do not install curl solely for this check.

## Compose interfaces and failures

Production: `docker compose -f compose.yaml config` resolves one service `portfolio-web`, port 80 inside its network, external network `tunnel` with configured name, no published host binding. `docker compose up -d --build` requires that network; its absence is an actionable Docker error. No configuration silently creates or replaces the production network.

Local: `docker compose -f compose.yaml -f compose.local.yaml up -d --build` resolves the same service and network key, overrides network `external` to `false` and name to `${COMPOSE_PROJECT_NAME:-lifecycle-portfolio}-local`, and maps `127.0.0.1:8080:80`. This name is independent of `TUNNEL_NETWORK`. Compose creates/removes this managed network. A busy localhost port produces the normal binding error; do not silently bind another interface or port.

The local override uses ordinary scalar/map merging supported by the installed Compose implementation; explicitly override both `external` and `name`. Production network membership of the existing tunnel is an operator prerequisite, outside Compose ownership. Stop commands must use the same file set/project as startup. `docker compose down` affects only this portfolio project and must never remove an external network or stop the existing tunnel or Nextcloud. Keep old deployments serving when a replacement image build fails; operators should build/up before tearing down a running service.

## Minimal integration examples

- Production `.env`: `TUNNEL_NETWORK=nextcloud_shared`; expected nginx DNS `portfolio-web` on that actual shared network, no host binding.
- Local shell: `TUNNEL_NETWORK=deliberately-absent docker compose -f compose.yaml -f compose.local.yaml config`; expected network is managed and project-local, without `deliberately-absent` as its name.
- A new deployment uses the existing tunnel's hostname `wmes.site` -> `http://portfolio-web:80`; all other hostname routes and catch-all behavior retain their current meanings.
