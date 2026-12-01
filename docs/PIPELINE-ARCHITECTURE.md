---
last-reviewed: 2026-07-07
status: archived
---

# CI/CD Pipeline Architecture

> **🚨 IMPORTANT:** This document is **ARCHIVED**. It described aspirational infrastructure that was never built. The actual pipeline is `.github/workflows/ci.yml` (build, test, gates) plus `deploy-prod.yml` (image build, digest pins, ArgoCD sync). Production does run on k3s, and images are published to the in-cluster registry — the parts of this page that say otherwise are the archived fiction.

## What exists

- `.github/workflows/ci.yml` — validates build + runs tests on push to main/prod
- No K8s deployment manifests exist
- No container images are published
- No self-healing, rollback, or escalation infrastructure exists

## For deployment plans

See `ROADMAP.md` and the `docker-compose.yml` in the repo root for the local development stack.
