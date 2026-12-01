---
last-reviewed: 2026-12-01
status: active
---

# Architecture

> Counts and ports on this page mirror `docs/metrics.json`. The canonical reference is [`docs/ARCHITECTURE.md`](../../../docs/ARCHITECTURE.md).

MapleSpike is built as a 14-package monorepo deployed on a self-hosted K3s cluster. This page describes the system architecture, data flow, and component relationships.

## System Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                    K3s Cluster (nginx-rp — quill.lan)        │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌─────────────┐ │
│  │  Landing  │  │ Dashboard │  │   Docs   │  │  llms.txt   │ │
│  │  Page     │  │ (cards)   │  │ (API ref) │  │  (AI info)  │ │
│  └──────────┘  └───────────┘  └──────────┘  └─────────────┘ │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                    K3s Cluster (nexus)                        │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐    │
│  │  API Server (port 8082)                              │    │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────────────┐   │    │
│  │  │  Auth    │ │  Rate    │ │  Route Dispatcher   │   │    │
│  │  │  Middle- │ │  Limit   │ │  /v1/*              │   │    │
│  │  │  ware    │ │          │ │                     │   │    │
│  │  └──────────┘ └──────────┘ └────────────────────┘   │    │
│  │  ┌──────────────────────────────────────────────┐   │    │
│  │  │  pipeline-core (ingestion, curation, verify)  │   │    │
│  │  │  ┌─────────┐ ┌──────────┐ ┌──────────────┐   │   │    │
│ │ │ │ 207 │ │ Citation │ │ SQLite │ │ │ │
│  │  │  │ Modules │ │ SHA-256  │ │  DB (data)    │   │   │    │
│  │  │  └─────────┘ └──────────┘ └──────────────┘   │   │    │
│  │  │  ┌─────────┐ ┌──────────┐                    │   │    │
│  │  │  │ In-Mem  │ │  Fresh-  │                    │   │    │
│  │  │  │ Cache   │ │  ness    │                    │   │    │
│  │  │  └─────────┘ └──────────┘                    │   │    │
│  │  └──────────────────────────────────────────────┘   │    │
│  └──────────────────────────────────────────────────────┘    │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐    │
│  │  MCP Server (SSE + streamable HTTP, port 3001)                        │    │
│  │  ┌──────────────────────────────────────────────┐   │    │
│ │ │ 186 tools (search_*, fact_check, resolve_entity, …) │ │ │
│  │  └──────────────────────────────────────────────┘   │    │
│  │  ┌──────────────────────────────────────────────┐   │    │
  │  │  │  AI Gateway (chat, embed)                     │   │    │
│  │  └──────────────────────────────────────────────┘   │    │
│  └──────────────────────────────────────────────────────┘    │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐    │
│  │  Engine CronJobs (ingestion scheduling)              │    │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────────────┐   │    │
│  │  │  Daily   │ │  Weekly  │ │  Monthly/Quarterly │   │    │
│  │  │  CKAN    │ │  RSS     │ │  Annual Reports    │   │    │
│  │  └──────────┘ └──────────┘ └────────────────────┘   │    │
│  └──────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────┘
```

## Data Flow

```
FETCH ──→ PARSE ──→ PERSIST ──→ SEARCH ──→ PRESENT
  ✅       ✅         ✅          ✅          🟡
```

| Layer | Description | Status |
|-------|-------------|--------|
| **Fetch** | HTTP/API fetchers for each module — CKAN, StatCan WDS, RSS, HTML | ✅ All 207 modules fetch data |
| **Parse** | Data parsing into typed records with normalization | ✅ All modules parse into typed records |
| **Persist** | SQLite database storage with upsert semantics | ✅ All modules persist via shared SQLite |
| **Search** | MCP search tools querying pipeline-core DB | ✅ 186 tools wired to the DB or an upstream source |
| **Present** | Dashboard and presentation layer | 🟡 Static HTML — needs wiring to live API |

## Integration Points

### Upstream Data Sources

- **Statistics Canada WDS REST API** — Time-series data cubes (CPI, GDP, labour, etc.)
- **open.canada.ca CKAN** — Federal government open data portal (47k+ datasets)
- **Provincial CKAN portals** — ON, BC, AB, QC, and all 13 territories
- **44+ RSS feeds** — Government news, Canada Gazette, PM announcements
- **CanLII REST API** — Court decisions
- **Parliamentary XML API** — ourcommons.ca committee evidence
- **SEDAR+** — Corporate regulatory filings
- **CRA charity data** — T3010 filings

### Downstream Consumers

- **MCP clients** — Claude Desktop, Cursor, any MCP-compatible AI agent
- **Frostbite Gazette** — Internal journalism pipeline (dogfood)
- **Developer applications** — Via REST API or SDK

## Component Details

### pipeline-core (`@maplespike/pipeline-core`)

The core library containing 203 ingestion directories (207 registered modules). Each module follows a consistent pattern:

```
Module/
  constants.ts  — URL configs, source definitions, lookup tables
  types.ts      — TypeScript interfaces and types
  fetcher.ts    — HTTP/API fetch functions
  parser.ts     — Data parsing and normalization
  db.ts         — Database persistence (upsert, search) — OPTIONAL
  index.ts      — Public API (ingest*, search*)
```

### API Server (`@maplespike/api-server`)

Multi-tenant REST API gateway. Request flow:

```
Request → CORS → Auth middleware → Rate limit → Route dispatch → Response envelope
```

Features:
- **Auth**: API keys, JWT, OAuth (GitHub, generic), Web3 (wallet), Passkey (WebAuthn)
- **Rate limiting**: Per-key in-memory token bucket
- **Caching**: In-memory node-cache (24h TTL for releases, 7-day for curation)
- **Audit logging**: All operations logged to SQLite with request IDs
- **Response envelope**: Standardized `success/data/error/meta/quality/citation` format

### MCP Server (`@maplespike/quill-mcp`)

Model Context Protocol server with 186 tools. Transport: stdio, SSE, and streamable HTTP.
- **stdio** — For local development / desktop apps
- **SSE** (Server-Sent Events) — For hosted / cluster deployment

All tools return real data from pipeline-core via the API server client.

### AI Layer

- **AI Gateway** — Chat completion and embedding via configurable backend
- **Vector Search** — Semantic search across ingested pipeline data

## Infrastructure

- **Host**: Self-hosted K3s cluster (nexus)
- **Cloudflare Tunnel only** — public traffic terminates at Cloudflare and reaches the cluster through `cloudflared`; no Workers, D1, or KV.
- **Portal**: K3s ClusterIP Service serving Astro output through `server.py`
- **Domains**: `quill.maplespike.ca` (public), `quill.lan` (internal)

## Scalability

| Component | Strategy |
|-----------|----------|
| API Server | Single replica; scale via HPA if needed |
| MCP Server | Single replica with SSE |
| Cache | In-memory (node-cache) with TTL-based expiration |
| Database | SQLite per pod (being migrated to shared Postgres) |
| Ingestion | K8s CronJobs for periodic refresh |

## Non-Goals

- Not a newsroom — no editorial content
- Not a CKAN replacement — aggregation/curation layer, not a data portal
- Not a general-purpose AI platform — only curates Canadian government data
- Not a social network — no user profiles, comments, or community features
