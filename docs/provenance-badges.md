# Provenance badges and count honesty

Date: 2026-12-16. Tracking: #1499 (badges), #1500 (canonical counts).
Source: systems upgrade brainstorm, ranks 1 and 4, approved by Jeremy.

Every status dot, stat, explorer preview, and screenshot on Quill surfaces
declares where its data came from. Four badge kinds only:

- Live: a real feed, with source and last-checked time shown.
- Sanitized snapshot: real shape, fake data, date shown.
- Sample workflow: visitor data, browser only, nothing uploaded.
- Real archive: dated past records.

Rules:

1. Badge meaning is in text, never color alone.
2. Degraded states are named plainly. Never live and degraded in the same
   breath, and stale data shows its age instead of a green dot.
3. Counts have one canonical source. Portal stats, docs, llms.txt, agent
   cards, README, and pricing either read from it or are checked against it
   in CI. This note deliberately quotes no counts, so it cannot drift.
4. A count quoted anywhere carries a date and a source.
5. Explorer previews are labelled as previews with their scope. Full search
   with a stored key is labelled as such.

Sequencing: front door PRs #1494, #1495, #1497, and #1498 land first.
Portal badge implementation follows them so nothing conflicts. This note is
the contract those changes will be checked against, not a claim that they
have shipped.
