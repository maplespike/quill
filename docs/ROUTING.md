---
last-reviewed: 2026-12-01
status: active
---

# MapleSpike — Routing matrix

Operator-facing quick reference. The rationale lives in [decisions/0004-split-hostname-routing.md](./decisions/0004-split-hostname-routing.md). The data-layer MCP product name is **Quill** — see [products/quill.md](./products/quill.md) and [decisions/0005-quill-product-name.md](./decisions/0005-quill-product-name.md).

## The split at a glance

| Host family | Entry point | Backends |
|---|---|---|
| `quill.lan` (product LAN identity) | nginx-rp reverse proxy on nexus (:443, wildcard `*.lan` cert) | `quill-portal:8080` · `api.quill.lan` → `quill-api:8082` · `mcp.quill.lan` → `quill-mcp:3001` |
| `*.maplespike.ca` | Cloudflare Edge → Tunnel → `cloudflared` pod in k3s | same three Services |

Both entry points terminate at the SAME three k3s Services — there is one upstream to maintain.

## Host-to-Service routing

| Host | Service |
|---|---|
| `quill.lan` | `quill-portal:8080` — Quill's LAN identity (product, not the brand) |
| `api.quill.lan` | `quill-api:8082` |
| `mcp.quill.lan` | `quill-mcp:3001` (SSE: proxy buffering off, 3600s timeouts) |
| `maplespike.ca` | Cloudflare Pages (landing — out of cluster scope) |
| `api.maplespike.ca` | `cloudflared` → `quill-api:8082` |
| `mcp.maplespike.ca` | `cloudflared` → `quill-mcp:3001` *(Phase D: 301 redirect to `quill.maplespike.ca`; keep for backward compat)* |
| `data.maplespike.ca` | `cloudflared` → `quill-portal:8080` *(Phase D: 301 redirect to `quill.maplespike.ca`; legacy alias)* |
| `quill.maplespike.ca` | `cloudflared` → `quill-portal:8080` *(canonical public hostname; see [decisions/0006-quill-hostname-alias.md](decisions/0006-quill-hostname-alias.md))* |

> **LAN edge (verified 2026-09-18):** LAN traffic enters the `nginx-rp` pod
> (ns `media-reverse-proxy`, hostNetwork on nexus, :80/:443) which serves every
> `.lan` vhost from one `nginx.conf` (source of truth:
> `media-k8s/configmap-nginx.yaml`; DNS: unbound `local-dns.conf` on nexus,
> records → `<ingress-LAN-IP>`). The cert is the homelab wildcard `CN=*.lan`
> (Homelab Root CA, `O=Reverb256`). `subPath` mounts mean ConfigMap edits need
> a pod restart; validate with `nginx -t` in-pod before reloading.

## TLS strategy

- **`.lan`** — wildcard `CN=*.lan` cert (Homelab Root CA) mounted into `nginx-rp` at `/etc/nginx/tls/`. All `*.lan` hosts share it; no per-host cert work.
- **`.ca`** — issued and rotated by Cloudflare itself (Cloudflare Universal SSL). No cluster-side cert work.

## Hostname aliases (Phase D)

The product name is **Quill** (ADR 0005). On the LAN the product owns its own identity: **`quill.lan` / `api.quill.lan` / `mcp.quill.lan`**. Public addresses stay under the MapleSpike brand domain: `quill.maplespike.ca` (canonical), `mcp.maplespike.ca` and `data.maplespike.ca` (live legacy aliases). See [decisions/0006-quill-hostname-alias.md](decisions/0006-quill-hostname-alias.md).

| Status | Hostname pattern | Behavior |
|---|---|---|
| **Canonical · Public** | `quill.maplespike.ca` · `api.maplespike.ca` · `mcp.maplespike.ca` | Cloudflare Tunnel → k3s Services |
| **Canonical · LAN** | `quill.lan` · `api.quill.lan` · `mcp.quill.lan` | nginx-rp on nexus → k3s Services |

## Retired paths

Two earlier LAN-edge designs were never deployed. Do not follow them.

- **cert-manager + step-ca + Traefik Ingress** (`k8s/base/15-ingress-lan.yaml`, `scripts/setup-stepca-lan.sh`, `scripts/wire-lan-dns-unbound.sh`). Retired 2026-09-18. Those files no longer exist, and the only k3s Ingress is `mosaic` (class Tailscale). Any cert-rotation or `.maplespike.lan` DNS instruction that references step-ca or Traefik is obsolete.
- **Host-side Caddyfile** forwarding to k3s NodePorts. Replaced by `nginx-rp`. Do not re-add a host proxy.

The live LAN path is `nginx-rp` → k3s Services. The live public path is Cloudflare Tunnel → k3s Services.

## Troubleshooting

| Symptom | Likely cause | Try |
|---|---|---|
| `quill.lan` returns NXDOMAIN | Unbound not reloaded, or the local zone is not included | `sudo systemctl reload unbound`; check `/etc/unbound/unbound.conf` includes `/etc/unbound/conf.d/*.conf` |
| `quill.lan` serves the wrong host | `nginx-rp` ConfigMap edited without a pod restart | `kubectl -n media-reverse-proxy rollout restart deploy/nginx-rp` |
| `api.quill.lan` returns 502 | `quill-api` not ready | `kubectl -n maplespike get pods`; `kubectl -n maplespike logs deploy/quill-api` |
| `https://api.maplespike.ca/` returns 502 or 521 | `cloudflared` not connected | `kubectl -n cloudflared logs deploy/cloudflared` |
| `https://quill.maplespike.ca/` returns 404 | Portal pod serving stale output | Re-pin and redeploy the portal image |
