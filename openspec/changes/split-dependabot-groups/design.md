# Design: Split npm Dependabot groups (#1548)

## Context

The old group protected one ARC runner from one-package pull requests. That
trade was sound at small scale and wrong at 46 updates: review blast radius and
failure isolation became the bottleneck. Gaming-tier feedback means smaller
receipts, not fewer receipts.

## Decisions

1. Group by failure domain first: Cloudflare, observability, portal UI.
2. Split the remainder by production runtime versus development tooling.
3. Repeat narrow patterns as `exclude-patterns` in broad groups. Order alone
   is not a durable guard when a broad pattern can shadow a narrow family.
4. Keep majors individual. A minor or patch group title remains minor or patch
   by construction for the auto-merge allowlist.
5. Exempt Dependabot from human issue-reference policy only when the author is
   `dependabot[bot]` and the head repository is this repository. Forks and
   humans do not inherit the exemption.

## Rollout

Merge only on readable exact-head green. Close #1516 unmerged. After this
change lands, Dependabot recreation or the next scheduled run should open
smaller grouped pull requests. Verify the new titles before trusting the
auto-merge path.

## Rollback

Restore the single `npm-minor-patch` group, the old auto-merge title pattern,
and the human issue-reference checks for bot pull requests. Rollback does not
reopen #1516 automatically.

## Verification

Run `node --test scripts/test-dependabot-groups.mjs`, parse the changed YAML,
and run the workflow YAML gate. Local evidence is not CI green.
