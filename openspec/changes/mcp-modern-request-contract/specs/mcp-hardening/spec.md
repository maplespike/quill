# MCP hardening

## Requirement

- Add server/discover.
- Require modern _meta protocol version and client capabilities.
- Require Mcp-Name to mirror tools/call, resources/read, and prompts/get targets.
- Reject batch bodies in modern mode instead of skipping header checks.
- Validate Origin, with QUILL_ALLOWED_ORIGINS for browser clients.
- Add private cache hints to modern tools/list.
