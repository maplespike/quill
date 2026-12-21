# Owner-bound MCP job handles

## Why

A job id is a state handle. Before this change any authenticated principal could list every job, read another principal result, and cancel another principal job. The 2026-07-28 specification replaces session hijacking with state handle hijacking for this reason.

## What Changes

- Bind each job to the hashed creating principal.
- List, read, and cancel return not found or empty for another principal.
- Legacy unowned local jobs stay visible to the local caller.

## Impact

Quill MCP only. x402 production is untouched. No certification claim.
