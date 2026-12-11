# Deploy the portfolio through the existing tunnel

This guide implements [FT-004](FT-004-deployment.md) and [FN-005](FN-005-deployment-contracts.md). The static portfolio runs as service `portfolio-web` in Compose project `lifecycle-portfolio`. The existing `cloudflare-tunnel` container reaches it at `http://portfolio-web:80`; visitors use `https://wmes.site`. Cloudflare terminates HTTPS. Production publishes no host port.

Run commands from the repository root. Use Docker Engine with the Docker Compose v2 plugin, Git, and permission to use the Docker daemon. Image builds need access to the Node/nginx image registries and npm registry, or complete local caches. Node/npm on the host are unnecessary. Application content is compiled into the image: changes require rebuilding it.

The existing Nextcloud deployment, its credentials, other tunnel routes and existing network attachments remain under their current operator's management. This project supplies no tunnel container or token. No live VPS, DNS or Cloudflare rollout is implied by this guide; see [validation evidence](deployment-validation.md) for checks actually performed.

## Local preview

Create the deployment settings file once; preserve an existing `.env`:

```sh
cp -n .env.example .env
docker compose -f compose.yaml -f compose.local.yaml config
docker compose -f compose.yaml -f compose.local.yaml up -d --build
docker compose -f compose.yaml -f compose.local.yaml ps
docker compose -f compose.yaml -f compose.local.yaml logs --tail=100 portfolio-web
curl -fsS -D - http://127.0.0.1:8080/
```

Wait for `portfolio-web` to report healthy, then open `http://127.0.0.1:8080`. The override binds only `127.0.0.1:8080:80` and creates `lifecycle-portfolio-local`. It requires no existing external Docker network, regardless of `TUNNEL_NETWORK` in `.env`. A busy port 8080 must be freed before retrying. Registry access for uncached builds is still required.

Stop and remove the local preview with the same file set:

```sh
docker compose -f compose.yaml -f compose.local.yaml down
```

This removes the portfolio container and its managed local network. Use a separate checkout/project for simultaneous local and production operation; these examples intentionally use the same default project. When supplying `-p` or `COMPOSE_PROJECT_NAME`, keep it consistent in every lifecycle command.

## Discover the VPS network

On the VPS, first verify existing Nextcloud access and record its normal URL and health. Discover only the tunnel's network names; avoid an unfiltered container inspection, which can expose credentials:

```sh
docker inspect cloudflare-tunnel --format '{{range $name, $_ := .NetworkSettings.Networks}}{{println $name}}{{end}}'
```

For each candidate, replace `ACTUAL_NETWORK_NAME` below with its exact discovered name:

```sh
docker network inspect ACTUAL_NETWORK_NAME --format '{{.Name}} driver={{.Driver}} scope={{.Scope}}'
docker network inspect ACTUAL_NETWORK_NAME --format '{{range .Containers}}{{println .Name}}{{end}}'
```

Choose a suitable user-defined bridge network that lists `cloudflare-tunnel` as a member and permits communication with the portfolio. Check the tunnel's existing deployment configuration with its operator: that network must be declared there so membership survives tunnel container recreation. Do not disconnect any existing network or change the Nextcloud Compose files using guessed configuration.

If no suitable network exists, choose an unused dedicated name, for example `portfolio-tunnel`, and create it:

```sh
docker network create portfolio-tunnel
docker network connect portfolio-tunnel cloudflare-tunnel
docker network inspect portfolio-tunnel --format '{{range .Containers}}{{println .Name}}{{end}}'
```

This attaches the running tunnel without replacing its existing networks. A manual `network connect` does **not** survive recreation of that container. Before relying on the route, have the operator declare this external network and the tunnel's attachment in the tunnel's own deployment configuration using its established workflow. Its configuration path and management mode are installation-specific; no changes to the unknown stack are supplied here. Keep its other attachments, routes and credentials intact.

## Start production

In the VPS checkout, copy the example only if `.env` is absent:

```sh
cp -n .env.example .env
```

Edit `.env` and set `TUNNEL_NETWORK` to the exact selected network name. For example, **only if discovery confirmed that name and tunnel membership**:

```dotenv
TUNNEL_NETWORK=nextcloud_shared
```

The supplied `portfolio-tunnel` default is a naming convention, not a discovered VPS network. No tunnel secrets or runtime application settings belong in this file.

```sh
docker compose -f compose.yaml config
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 portfolio-web
docker compose exec -T portfolio-web nginx -t
docker compose exec -T portfolio-web wget -q -O - http://127.0.0.1/
docker inspect "$(docker compose ps -q portfolio-web)" --format '{{.State.Health.Status}}'
docker inspect "$(docker compose ps -q portfolio-web)" --format '{{json .HostConfig.PortBindings}}'
```

Confirm a healthy container and no published host bindings (`{}` or `null`). Production Compose joins the existing external network; a missing network causes startup failure. Correct its name/membership before retrying. Do not start the local override in production.

To test Docker DNS and origin reachability from a temporary peer on the selected network, substitute the same actual name:

```sh
docker run --rm --network ACTUAL_NETWORK_NAME --entrypoint wget "$(docker inspect "$(docker compose ps -q portfolio-web)" --format '{{.Image}}')" -q -O - http://portfolio-web:80
```

This uses the built runtime image and removes only the temporary peer. Expect the portfolio HTML. It proves shared-network connectivity, not the existing tunnel's public routing configuration.

## Add the public hostname to the existing tunnel

Use the existing tunnel's management method. Add exactly this route:

| Setting | Value |
| --- | --- |
| Public hostname | `wmes.site` |
| Origin service type | HTTP |
| Origin URL | `http://portfolio-web:80` |

For a dashboard-managed tunnel, add the public hostname route to that same tunnel in Cloudflare's dashboard. For locally managed ingress, the operator adds the `wmes.site` hostname rule with service `http://portfolio-web:80` **before the catch-all**, preserving every other rule and the catch-all. Validate with that installation's `cloudflared tunnel ingress validate` command and its actual configuration arguments/path, then reload/recreate according to the existing tunnel procedure. Do not assume a config path or switch management modes. Verify persistent network membership after any recreation.

Associate the hostname's DNS with that existing tunnel and ensure proxying is enabled using the deployment's established Cloudflare DNS workflow. Reconcile a conflicting record for `wmes.site` before adding the association. Do not replace unrelated records. No `www` route, additional tunnel, token, origin TLS certificate or production host port is needed.

After routing and DNS are ready:

```sh
curl -fsS -D - https://wmes.site/
curl -fsS -D - https://wmes.site/theme-init.js
```

Require HTTPS certificate validation to succeed without `-k`, a 200 HTML response containing the actual Thai portfolio heading, project summaries and section anchors, and a working theme script. Open `https://wmes.site` in a browser, check navigation and assets, and compare its content with the local origin. Request emitted CSS/JS URLs taken from that HTML and confirm successful responses. HTML and the theme script should have `Cache-Control: no-cache`; hashed assets should have one-year immutable caching. Unknown pages and missing assets should return 404.

Recheck the previously recorded Nextcloud URL and other existing public routes using their usual health/access checks. A login or redirect may be normal for Nextcloud; compare with its pre-deployment behavior. These VPS, DNS, public HTTPS and Nextcloud checks remain pending until an operator actually executes them.

If nginx is healthy but Cloudflare returns 502, check the shared network's membership, persistent tunnel attachment, exact origin `http://portfolio-web:80`, and the existing tunnel's health through its normal operator procedure. Use the temporary peer request above to isolate origin connectivity. Do not publish a production host port as a workaround.

## Manual updates and rollback

Before an update, ensure the checkout is clean and record the current commit. Preserve the currently running image under a local rollback tag, then pull and rebuild:

```sh
git status --short
git rev-parse HEAD
docker image tag "$(docker inspect "$(docker compose ps -q portfolio-web)" --format '{{.Image}}')" lifecycle-portfolio-rollback:previous
git pull
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 portfolio-web
```

Resolve a failed `git pull` before proceeding. Keep the recorded commit in the operator's release notes and retain the rollback image until the new release is verified. This tag is replaced at the next update. Run the origin, health, HTTPS and existing Nextcloud checks again. Build/up before teardown: a failed image build leaves the old container serving; investigate the error and retry without running `down` first. A successfully built but unhealthy replacement needs rollback.

To restore the preserved image without depending on registry access or rebuilding an older commit, create a temporary Compose override and use the same production project/settings:

```sh
rollback_override=$(mktemp /tmp/lifecycle-portfolio-rollback.XXXXXX.yaml)
cat > "$rollback_override" <<'YAML'
services:
  portfolio-web:
    image: lifecycle-portfolio-rollback:previous
YAML
docker compose -f compose.yaml -f "$rollback_override" up -d --no-build
docker compose ps
docker compose logs --tail=100 portfolio-web
```

Repeat health, public HTTPS/content and Nextcloud checks. Preserve the tag and note the temporary override path while diagnosing the release. The rollback changes the running image, not the checkout; a later ordinary `docker compose up -d --build` builds the checkout again. Resolve/revert the source change before the next update, using the recorded commit as the known-good reference. Remove the temporary file when it is no longer needed. This rollback assumes the deployment configuration itself remains compatible; review configuration changes before updating.

## Scoped stop and cleanup

For production, from its checkout with its usual `.env` and project name:

```sh
docker compose down
```

This stops/removes only the portfolio project's containers. The external network remains, and the existing tunnel and Nextcloud remain running. The public portfolio route will be unavailable while stopped. Local preview teardown must instead use both files as shown earlier. Avoid global container/network/image prune commands on the shared VPS. If permanently retiring the portfolio, have the existing tunnel's operator remove only its `wmes.site` route/DNS association and review any dedicated network through the tunnel's normal deployment process.
