# Design

Modern mode checked Mcp-Method for single messages only. A batch body skipped the check, Mcp-Name was unchecked, per-request _meta was unchecked, server/discover did not exist, and Origin was not validated. A gateway could authorize one tool while the server ran another.

Keep legacy clients working. Fail closed on the new check. Add tests that fail without the change.
