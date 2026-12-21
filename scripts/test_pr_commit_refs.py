#!/usr/bin/env python3
"""Unit tests for the PR commit-reference gate (#1571)."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "gates"))
from check_pr_commit_refs import evaluate_commit_refs  # noqa: E402

BASE = dict(author="reverb256", head_repo="maplespike/quill", base_repo="maplespike/quill")


class CommitRefsTest(unittest.TestCase):
    def test_headline_with_reference_passes(self):
        failed, _ = evaluate_commit_refs(["fix: thing (#1473)"], "", **BASE)
        self.assertFalse(failed)

    def test_old_headline_warns_when_body_links_issue(self):
        failed, lines = evaluate_commit_refs(
            ["fix: accept new host key", "fix(ci): reference issue (#1473)"],
            "Related to #1473", **BASE)
        self.assertFalse(failed)
        self.assertIn("warning", lines[0])

    def test_headline_without_reference_fails_when_body_links_none(self):
        failed, _ = evaluate_commit_refs(["fix: accept new host key"], "no link", **BASE)
        self.assertTrue(failed)

    def test_dependabot_and_merge_exempt(self):
        failed, _ = evaluate_commit_refs(
            ["chore(deps): bump x"], "", author="dependabot[bot]",
            head_repo="maplespike/quill", base_repo="maplespike/quill")
        self.assertFalse(failed)
        failed, _ = evaluate_commit_refs(["Merge branch main"], "", **BASE)
        self.assertFalse(failed)

    def test_fork_claiming_dependabot_gets_no_exemption(self):
        failed, _ = evaluate_commit_refs(
            ["chore(deps): bump x"], "", author="dependabot[bot]",
            head_repo="fork/quill", base_repo="maplespike/quill")
        self.assertTrue(failed)


if __name__ == "__main__":
    unittest.main()
