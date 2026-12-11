# FT-004 · Static container deployment

Version 1.0 · READY · Architect validated

## Objective and scope

Package the existing prerendered portfolio for manual deployment to `https://wmes.site` through the existing `cloudflare-tunnel` container on the Nextcloud VPS. Keep the portfolio in its own Compose project. The Nextcloud application, its Compose files, existing hostname routes and tunnel credentials remain outside this change.

This feature adds infrastructure configuration and an operator guide; it changes no application source, public component API, dependency, build script or content. TLS terminates at Cloudflare. The portfolio origin accepts HTTP on container port 80 through a shared Docker network. No portfolio host port is published in production. The local preview explicitly binds `127.0.0.1:8080` and works without an existing external network.

Read [FN-005](FN-005-deployment-contracts.md), [TC-002](TC-002-deployment-validation.md), [FT-001](FT-001-foundation.md), the [architecture](architecture.md), and [deployment examples](examples/deployment-patterns.md).

## Ownership and dependencies

| Owner | Exclusive write scope | Prerequisites |
| --- | --- | --- |
| Architect | This document, FN-005, TC-002, `docs/examples/deployment-patterns.md`, deployment additions to architecture and plan | Existing build contracts and user deployment decisions |
| Deployment developer | `Dockerfile`, `.dockerignore`, `compose.yaml`, `compose.local.yaml`, `nginx/default.conf`, `.env.example` | READY FT-004 and FN-005 |
| Guide developer | `docs/deployment.md` | READY FT-004 and FN-005; may draft in parallel with configuration |
| Tester | `docs/deployment-validation.md` | TC-002; integrated configuration for execution |
| Reviewer | Read-only independent review and findings | Configuration, guide and actual test evidence |
| Release | Read-only final production-output verification and gate report | Review approval and resolved findings |

Dependency graph: `FT-001 build + FT-004/FN-005/TC-002 -> {configuration, guide} -> tester -> reviewer -> fixes/retest if needed -> release`. Configuration and guide writes are independent. Application contracts retain their existing owners. The architect authorizes contract amendments; developers escalate conflicts rather than changing approved documents.

## Required behavior

1. A multi-stage Docker build uses `node:24-alpine` for the build and supported `nginx:stable-alpine` for runtime. Copy package manifests first, run `npm ci` including development dependencies, copy source, then run the existing `npm run build`. Copy only the resulting `dist/` and the nginx configuration into runtime. Clear nginx's stock HTML before copying the site. Runtime has no Node/npm, source tree, dependency directory, package manifests or prerender scratch bundle in its web root.
2. Build context excludes `.git`, `.codex`, `.agents`, `node_modules`, `dist`, `.env` and `.env.*`, logs, and non-build output as appropriate. Explicitly permit `.env.example` if a blanket ignore catches it. Do not ignore application sources, TypeScript/Vite configuration, `public/`, `scripts/` or npm lockfile.
3. nginx serves prerendered HTML and emitted files, using correct MIME types. Unknown resources return 404; this single-page document uses native fragment anchors and requires no history fallback. HTML and `/theme-init.js` revalidate (`Cache-Control: no-cache`). Hashed `/assets/` files receive one-year immutable caching on successful responses. Do not attach immutable cache headers to missing assets. No CSP or application behavior changes are in scope.
4. Compose declares top-level project name `lifecycle-portfolio`, one service `portfolio-web`, build from the repository, `restart: unless-stopped`, and a healthcheck against `http://127.0.0.1/`. The internal HTTP endpoint is `http://portfolio-web:80`. Do not use `container_name`; service DNS provides the stable route. Production has no `ports`, tunnel service, tunnel token, mounted Docker socket, TLS certificate or Nextcloud dependency.
5. The production network key `tunnel` is external with its configurable name from FN-005. Compose must fail if the external network does not exist. The local override changes the same network to a Compose-managed local network, overrides the name to a project-scoped local name, and publishes only `127.0.0.1:8080:80`. Combining the two files requires no pre-existing production network, even when `.env` names a nonexistent one.
6. `.env.example` contains the public Docker network name variable and explanatory comments only. No tunnel secrets, example passwords, Nextcloud values or runtime application environment are needed. Existing `.gitignore` already excludes `.env`; do not edit unrelated ignore rules.

## Operator guide contract

`docs/deployment.md` supplies exact local preview/start/stop commands, prerequisites, `.env.example` copy/edit steps, production `docker compose up -d --build`, update via `git pull` followed by that same command, health/log checks, and scoped stop/removal. The guide states that application content is compiled into the image and an image rebuild is required after changes.

Explain how to inspect `cloudflare-tunnel` network attachments without reading tokens (`docker inspect` formatted for network names; `docker network inspect` for membership), choose a suitable existing bridge network shared with that container, and set `TUNNEL_NETWORK` to its exact name. If no suitable shared network exists, an operator may create a dedicated network and attach the existing tunnel using `docker network connect`; explain this manual attachment must also be declared in the tunnel's own deployment configuration to survive container recreation. Do not provide or apply edits to the unknown Nextcloud stack. Do not disconnect the tunnel's existing networks.

Document adding exactly the `wmes.site` public hostname to the existing tunnel, with HTTP service `http://portfolio-web:80`, no added tunnel container or token, and no `www` route. For dashboard-managed tunnels, add the route in Cloudflare; for locally managed ingress, explain adding this hostname before the catch-all while preserving other rules, validating with that installation's cloudflared ingress validation command and reloading according to the existing operator procedure. Do not invent its config path or management mode. Explain the DNS association/proxy needs to target that existing tunnel and a conflicting DNS record must be reconciled by the operator. Provide verification of HTTPS, content and existing Nextcloud health. Clearly distinguish local Docker evidence from unperformed VPS/DNS/Cloudflare checks.

Guide example: after setting `TUNNEL_NETWORK=nextcloud_shared` to an actual shared network, `docker compose up -d --build` starts a healthy `portfolio-web` without a published host port. After the operator creates the hostname route, `https://wmes.site` displays the same portfolio. If nginx is healthy locally but Cloudflare returns 502, check shared network membership, exact service target and tunnel health; do not publish a production host port as a workaround.

## Acceptance

All [TC-002](TC-002-deployment-validation.md) required local checks pass, the configuration and guide implement FN-005, reviewer approval is recorded, and no critical/high findings remain. Live deployment checks may be explicitly pending operator execution when no VPS or Cloudflare access exists; do not imply they passed. The feature can deliver a verified deployment package with that limitation, but cannot claim a completed public rollout.
