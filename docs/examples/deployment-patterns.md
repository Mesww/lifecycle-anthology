# Deployment reference patterns

Version 1.0 · READY

Minimal fragments for [FT-004](../FT-004-deployment.md) and [FN-005](../FN-005-deployment-contracts.md). These fragments illustrate boundaries; they are not a complete production configuration.

## Independent local network override

Base Compose network fragment:

```yaml
networks:
  tunnel:
    external: true
    name: ${TUNNEL_NETWORK:-portfolio-tunnel}
```

Local override fragment:

```yaml
networks:
  tunnel:
    external: false
    name: ${COMPOSE_PROJECT_NAME:-lifecycle-portfolio}-local
```

With the base project name `lifecycle-portfolio`, merging these files produces a managed `lifecycle-portfolio-local` network. Setting `TUNNEL_NETWORK=missing-network` cannot change that local name. A service attached to `tunnel` uses the managed network in local preview and the pre-existing shared network in production.

## Existing tunnel network discovery

```sh
docker inspect cloudflare-tunnel --format '{{range $name, $_ := .NetworkSettings.Networks}}{{println $name}}{{end}}'
docker network inspect ACTUAL_NETWORK_NAME --format '{{range .Containers}}{{println .Name}}{{end}}'
```

The first command prints network names only, the second member names. Replace `ACTUAL_NETWORK_NAME` with a discovered suitable network; neither command needs to print tunnel environment or credentials.

## Conservative static file resolution

```nginx
location / {
    try_files $uri $uri/ =404;
}
```

An existing static file is served normally; `/missing-page` returns 404. Dedicated HTML/theme-script/cache locations must preserve these missing-resource semantics. Successful immutable asset caching must not apply to a missing asset's 404 response.

## Build stage boundary

```text
build: copy npm manifests -> npm ci with build dependencies -> copy sources
       -> existing npm run build -> dist/index.html contains rendered content
runtime: nginx + dist + nginx configuration only
```

Do not copy local `node_modules`, host `dist`, source maps from an unrelated build, or the intermediate server-render bundle into runtime. No Node process runs on the production web container.
