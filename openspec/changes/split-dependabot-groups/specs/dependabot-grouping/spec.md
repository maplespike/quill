# Dependabot Grouping

## Requirement: Risk-shaped npm groups

The system MUST group npm minor and patch updates by failure domain before
falling back to production runtime and development tooling groups.

### Scenario: Cloudflare update

- Given a minor update for `wrangler`
- When Dependabot assigns groups
- Then the update belongs to `npm-cloudflare-minor-patch`
- And it does not belong to a broad runtime or development group

### Scenario: Major update

- Given a major npm update
- When Dependabot assigns groups
- Then no minor/patch group claims the update
- And Dependabot opens it individually

## Requirement: Bot-aware policy validation

The system MUST exempt same-repository Dependabot pull requests from human
linked-issue and commit issue-reference policy, and MUST keep branch, title,
target branch, and workflow-name checks.

### Scenario: Same-repository Dependabot pull request

- Given the author is `dependabot[bot]`
- And the head repository is the base repository
- When PR validation runs
- Then linked-issue and commit-reference checks pass with a bot note
- And the remaining policy checks still run

### Scenario: Human pull request

- Given a human author
- When PR validation runs
- Then linked-issue and commit-reference policy applies as before
