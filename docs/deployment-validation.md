# Deployment validation evidence

Validated FT-004 v1.0, FN-005 v1.0 and TC-002 v1.0 on **2026-12-12 Asia/Bangkok** (HTTP timestamps 2026-12-11 18:32–18:33 UTC). All six required local checks passed. This verifies the deployment package locally; no public rollout or VPS/Cloudflare check was performed.

## Environment and build

- Docker client/server: **29.10.1**, Linux amd64; Compose **5.8.1**.
- Build stage: `node:24-alpine`, image/digest `sha256:44fce696f38ba8c987c4db89954051000bbd05ffd8d8659ba15ed4a8602e937f`.
- Runtime: `nginx:stable-alpine`, freshly pulled digest `sha256:f0727776f9401cbf050049551a438f4a5343b007220b14c9432af54a0bb9a849`; running nginx **1.30.9**.
- Built image: `tc002-61-local-portfolio-web:latest`, ID `sha256:0064843555e421f18cfdada106e7a797df86eaac8507904e67cb276bac9bfb42`.

Docker daemon operations used approved escalation. The installed Docker CLI lacked buildx and explicitly fell back to its classic builder; the real build succeeded. An HTTP assertion script's initial sandboxed curl subprocess could not reach localhost; its escalated rerun completed all assertions successfully. Neither limitation was treated as an application failure.

## 1. Configuration contracts — PASS

Executed from the repository root:

```sh
docker version --format '{{json .}}'
docker compose version
TUNNEL_NETWORK=tc002-61-absent docker compose -f compose.yaml config --format json
TUNNEL_NETWORK=tc002-61-absent docker compose -f compose.yaml -f compose.local.yaml -p tc002-61-local config --format json
docker network inspect tc002-61-absent
```

Production rendered project `lifecycle-portfolio`, only service `portfolio-web`, `restart: unless-stopped`, and the configured external network `tc002-61-absent`. No published ports, tunnel or Nextcloud service appeared. Healthcheck rendered `CMD wget -q -O /dev/null http://127.0.0.1/`, interval 30 seconds, timeout 5 seconds, startup allowance 10 seconds and three retries.

Local merge rendered project `tc002-61-local`, managed network `tc002-61-local-local` and only TCP `127.0.0.1:8080:80`. Compose JSON normalizes the false external value by omitting `external`; successful managed creation/removal below confirms its behavior. The deliberately absent production network inspection exited 1 with `network tc002-61-absent not found`; it was never created.

Inspected `.env.example`: comments plus only `TUNNEL_NETWORK=portfolio-tunnel`, explicitly described as an operator-configured existing network. Inspected `.dockerignore`: Git/agent metadata, dependencies, host dist, `.env`/`.env.*`, logs and generated outputs excluded; `.env.example` explicitly permitted. Required application sources, `public/`, `scripts/`, TypeScript/Vite configuration and npm lockfile remain build inputs.

## 2. Real image build and runtime — PASS

```sh
TUNNEL_NETWORK=tc002-61-absent docker compose -f compose.yaml -p tc002-61-local build --progress plain
docker image inspect node:24-alpine nginx:stable-alpine tc002-61-local-portfolio-web --format '{{json .RepoTags}} id={{.Id}} digests={{json .RepoDigests}}'
docker exec tc002-61-local-portfolio-web-1 nginx -t
docker exec tc002-61-local-portfolio-web-1 sh -c 'nginx -v; find /usr/share/nginx/html -type f; if command -v node || command -v npm; then exit 1; fi; test ! -e /app; test ! -e /usr/share/nginx/html/node_modules; test ! -e /usr/share/nginx/html/src; test ! -e /usr/share/nginx/html/package.json; test ! -e /usr/share/nginx/html/50x.html'
```

Build exited 0. `npm ci` actually executed, added 47 packages and reported zero vulnerabilities. Existing `npm run build` executed `tsc -b`, Vite client build, Vite SSR build and `node scripts/prerender.mjs`; both Vite builds succeeded (Vite 8.4.2). The SSR intermediate was produced under build-stage `node_modules/.cache/lifecycle-prerender`, then only `dist/` was copied to runtime. No host dist was used.

`nginx -t` reported syntax OK and successful configuration test. Neither `node` nor `npm` resolved. Runtime had no `/app`; its entire web-root file listing was:

```text
/usr/share/nginx/html/index.html
/usr/share/nginx/html/theme-init.js
/usr/share/nginx/html/assets/index-CAQI0Qi6.css
/usr/share/nginx/html/assets/index-Cl4ePbJR.js
```

No source, dependency directory, package manifest, SSR intermediate or stock nginx page appeared in that root. The HTTP body was the real portfolio, with no nginx welcome content.

## 3. Local lifecycle without production network — PASS

```sh
TUNNEL_NETWORK=tc002-61-absent docker compose -f compose.yaml -f compose.local.yaml -p tc002-61-local up -d --no-build --wait --wait-timeout 90
docker inspect tc002-61-local-portfolio-web-1 --format 'health={{.State.Health.Status}} ports={{json .HostConfig.PortBindings}} networks={{json .NetworkSettings.Networks}}'
curl -fsS -D /tmp/tc002-61-root.headers http://127.0.0.1:8080/ -o /tmp/tc002-61-root.html
TUNNEL_NETWORK=tc002-61-absent docker compose -f compose.yaml -f compose.local.yaml -p tc002-61-local down
docker network inspect tc002-61-local-local tc002-61-absent
```

The real image build was performed separately above; startup reused that image with `--no-build`. Compose created the managed network and container, then reported healthy. Inspection returned exactly `{"80/tcp":[{"HostIp":"127.0.0.1","HostPort":"8080"}]}` and attachment to `tc002-61-local-local`. Localhost returned 200. Matching-file teardown removed the owned container and managed network. Subsequent inspection reported both local and absent production network not found.

## 4. HTTP, prerendering, MIME and caching — PASS

Read asset URLs from the actual served HTML; requested each path using `curl -sS -D HEADER_FILE -o BODY_FILE -w '%{http_code}' http://127.0.0.1:8080/PATH`. A temporary Python assertion script checked response codes, nonempty bodies, content types, caching, rendered content and missing-resource behavior. Responses were:

| Path | Status | Bytes | Content-Type | Cache-Control |
| --- | --- | --- | --- | --- |
| `/` | 200 | 15239 | `text/html` | `no-cache` |
| `/index.html` | 200 | 15239 | `text/html` | `no-cache` |
| `/theme-init.js` | 200 | 287 | `application/javascript` | `no-cache` |
| `/assets/index-Cl4ePbJR.js` | 200 | 236214 | `application/javascript` | `public, max-age=31536000, immutable` |
| `/assets/index-CAQI0Qi6.css` | 200 | 30129 | `text/css` | `public, max-age=31536000, immutable` |
| `/missing-page` | 404 | 153 | `text/html` | absent |
| `/assets/missing.js` | 404 | 153 | `text/html` | absent |

`/` and `/index.html` bodies matched exactly. Without executing JavaScript, HTML contained h1 `สร้างเว็บแอปที่ใช้งานง่ายและดูแลต่อได้ในระยะยาว`, Flowcast/UNORA/GEMS/FaceShutter and all four actual Thai project descriptions, and `work`, `skills`, `contact` section IDs plus matching fragment links. Title was `Worawut Khumnoi — นักพัฒนาเว็บ Full-stack`; metadata placeholders were absent. Both missing paths returned the nginx 404 document rather than portfolio content; missing assets carried no immutable header.

Raw response captures and the temporary assertion script were retained under `/tmp/tc002-61-*` for this session; the table records their results durably without relying on those temporary files.

## 5. External network lifecycle and peer DNS — PASS

```sh
docker network create tc002-61-external
docker image tag tc002-61-local-portfolio-web:latest tc002-61-prod-portfolio-web:latest
TUNNEL_NETWORK=tc002-61-external docker compose -f compose.yaml -p tc002-61-prod up -d --no-build --wait --wait-timeout 90
docker inspect tc002-61-prod-portfolio-web-1 --format 'health={{.State.Health.Status}} published={{json .HostConfig.PortBindings}} ports={{json .NetworkSettings.Ports}} networks={{json .NetworkSettings.Networks}}'
docker run --rm --name tc002-61-peer --network tc002-61-external --entrypoint wget tc002-61-local-portfolio-web:latest -S -O - http://portfolio-web:80
TUNNEL_NETWORK=tc002-61-external docker compose -f compose.yaml -p tc002-61-prod down
docker network inspect tc002-61-external --format 'name={{.Name}} containers={{json .Containers}}'
docker network rm tc002-61-external
TUNNEL_NETWORK=tc002-61-absent docker compose -f compose.yaml -p tc002-61-prod up -d --no-build
```

Production-style container became healthy with `published={}` and `ports={"80/tcp":null}`. Its only attachment was the disposable external network. The peer resolved `portfolio-web` to `172.19.0.2`, received `HTTP/1.1 200 OK`, `Content-Type: text/html`, `Cache-Control: no-cache` and the 15239-byte actual portfolio body.

Project teardown preserved the external network: subsequent inspection returned `name=tc002-61-external containers={}`. Explicit removal of that owned test network succeeded. Absent-network startup then exited **1**, reporting `network tc002-61-absent declared as external, but could not be found`; no build or replacement network masked the failure.

Final Docker project-label inspection returned no containers for either test project. Inspection confirmed all three named test networks absent. The auto-removed peer was scoped to the disposable network. Build images/cache were retained. No actual tunnel, Nextcloud container or shared production network was changed.

## 6. Guide and scope review — PASS

Read `docs/deployment.md` against the actual configuration and FT-004/FN-005. Local start/stop use both files; production uses `docker compose up -d --build`; update runs `git pull` and rebuilds before teardown. Guide includes health/log/origin checks and scoped removal. Network discovery filters inspection output to network/member names instead of exposing credentials. Optional manual tunnel network attachment includes persistence in its own deployment configuration and preserves existing attachments.

Only public hostname `wmes.site` is configured. The origin is `http://portfolio-web:80`; dashboard-managed and locally managed route instructions preserve other ingress rules and the catch-all without inventing paths or credentials. DNS conflict reconciliation, HTTPS checks, existing Nextcloud verification and 502 troubleshooting are documented. No production host port, extra tunnel or Nextcloud configuration change is introduced. Rollback is an operator procedure; it was read for consistency but was not executed as part of required local checks.

## Pending operator checks

No VPS or Cloudflare access was available. The operator must still discover the real shared bridge network, verify persistent tunnel membership, deploy on the VPS, associate DNS with the existing tunnel, configure the exact hostname origin, validate public HTTPS/content/assets, confirm existing Nextcloud and other routes remain healthy, and exercise the documented manual update when appropriate. Disposable peer DNS validates local Docker networking only.

Tester result: **all TC-002 required local checks PASS; no defects found**. Independent reviewer approval and release verification are separate gates; this tester evidence does not claim either approval or a completed live deployment.
