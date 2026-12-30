# Bounded upstream reads and required JWT claims

## Why

fetchJson and fetchText buffered whole upstream bodies with only a timeout, the same class as the December fetch advisories. The API JWT verifier accepted signed tokens missing exp, iss, or aud by omission, although the signer always sets all three.

## What Changes

- Cap decoded upstream bytes while streaming, and reject declared lengths over the cap.
- Require exp, iss, and aud on API session JWTs.

## Impact

Quill MCP only. x402 production is untouched. No certification claim.
