# Design

A job id is a state handle. Before this change any authenticated principal could list every job, read another principal result, and cancel another principal job. The 2026-07-28 specification replaces session hijacking with state handle hijacking for this reason.

Keep legacy clients working. Fail closed on the new check. Add tests that fail without the change.
