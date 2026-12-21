# Design

fetchJson and fetchText buffered whole upstream bodies with only a timeout, the same class as the December fetch advisories. The API JWT verifier accepted signed tokens missing exp, iss, or aud by omission, although the signer always sets all three.

Keep legacy clients working. Fail closed on the new check. Add tests that fail without the change.
