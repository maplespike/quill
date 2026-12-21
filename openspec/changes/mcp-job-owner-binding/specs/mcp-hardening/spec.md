# MCP hardening

## Requirement

- Bind each job to the hashed creating principal.
- List, read, and cancel return not found or empty for another principal.
- Legacy unowned local jobs stay visible to the local caller.
