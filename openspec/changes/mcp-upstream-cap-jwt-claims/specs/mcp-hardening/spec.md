# MCP hardening

## Requirement

- Cap decoded upstream bytes while streaming, and reject declared lengths over the cap.
- Require exp, iss, and aud on API session JWTs.
