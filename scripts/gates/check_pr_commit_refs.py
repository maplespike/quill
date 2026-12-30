#!/usr/bin/env python3
"""PR commit-reference gate (#1571).

Traceability intent: every PR links an issue. The linked-issue check on
the PR body already enforces that, and squash merges carry the PR title
and body. Failing on any historical headline without a reference made
the check a permanent-red trap: adding a later commit cannot cure an
old headline, only history rewriting can (live examples #1570, #1568).

Rule: a headline without an issue reference is a warning when the PR
body links an issue, and a failure when it does not. Dependabot and
merge or release headlines stay exempt. Python, not Node, because the
PR validation job guarantees python3 via arc-tools and sets up no Node.
"""
import os
import re

BODY_LINK = re.compile(r"(Closes|Fixes|Resolves|Related to) #[0-9]+", re.I)
HEADLINE_REF = re.compile(r"#[0-9]+")
EXEMPT_HEADLINE = re.compile(r"^(Merge|chore: release|chore: version)", re.I)


def evaluate_commit_refs(headlines, body, author, head_repo, base_repo):
    dependabot = head_repo == base_repo and author == "dependabot[bot]"
    body_links_issue = bool(BODY_LINK.search(body or ""))
    lines = []
    failed = False
    for msg in [line for line in headlines if line.strip()]:
        if dependabot:
            lines.append(f"skip (dependabot): {msg}")
        elif HEADLINE_REF.search(msg):
            lines.append(f"ok: {msg}")
        elif EXEMPT_HEADLINE.search(msg):
            lines.append(f"skip (merge/release): {msg}")
        elif body_links_issue:
            lines.append(f"warning, no issue ref in headline, PR body links an issue: {msg}")
        else:
            lines.append(f"error, no issue ref in headline and PR body links no issue: {msg}")
            failed = True
    return failed, lines


def main():
    headlines = os.environ.get("COMMIT_HEADLINES", "").split("\n")
    failed, lines = evaluate_commit_refs(
        headlines,
        os.environ.get("PR_BODY", ""),
        os.environ.get("PR_AUTHOR", ""),
        os.environ.get("HEAD_REPO", ""),
        os.environ.get("BASE_REPO", ""),
    )
    for line in lines:
        print(line)
    output = os.environ.get("GITHUB_OUTPUT")
    if output:
        with open(output, "a", encoding="utf-8") as handle:
            handle.write(f"failed={'true' if failed else 'false'}\n")
    if failed:
        print("::error::Commit headline(s) do not reference an issue and the PR body links none.")


if __name__ == "__main__":
    main()
