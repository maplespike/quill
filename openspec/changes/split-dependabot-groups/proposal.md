# Proposal: Split npm Dependabot groups (#1548)

## Why

PR #1516 grouped 46 npm minor and patch updates into one pull request. Its
readable checks were 14 success, 3 skipped, 1 failure, and 1 cancelled. The
failure was `PR checks`, the policy workflow, because Dependabot bodies and
commit headlines do not carry human issue references. The bundle also makes
failure isolation slow: one bad package can hold 45 unrelated updates.

## What Changes

- Replace the single `npm-minor-patch` group with Cloudflare, observability,
  portal UI, runtime production, and development tooling groups.
- Put narrow groups first and repeat their patterns as exclusions in broad
  groups, because Dependabot assigns an update to the first matching group.
- Keep major updates individual and keep the TypeScript and Node type holds.
- Teach Dependabot auto-merge to recognize the new group titles.
- Exempt only same-repository `dependabot[bot]` pull requests from linked-issue
  and commit issue-reference policy. Branch, title, target, and workflow-name
  checks still apply. Human pull requests keep the current policy.
- Add a regression test for group names, exclusions, auto-merge recognition,
  and the narrow bot exemption.

## Capabilities

### New Capabilities

- `dependabot-grouping`: Risk-shaped npm dependency groups with a bot-aware
  pull request policy gate.

## Impact

CI configuration and one Node test only. No API or MCP contract change. No new
dependency. Related to #1548 and closed PR #1516.
