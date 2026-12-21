# 2026-07-28 request contract

## Why

Modern mode checked Mcp-Method for single messages only. A batch body skipped the check, Mcp-Name was unchecked, per-request _meta was unchecked, server/discover did not exist, and Origin was not validated. A gateway could authorize one tool while the server ran another.

## What Changes

- Add server/discover.
- Require modern _meta protocol version and client capabilities.
- Require Mcp-Name to mirror tools/call, resources/read, and prompts/get targets.
- Reject batch bodies in modern mode instead of skipping header checks.
- Validate Origin, with QUILL_ALLOWED_ORIGINS for browser clients.
- Add private cache hints to modern tools/list.

## Impact

Quill MCP only. x402 production is untouched. No certification claim.
