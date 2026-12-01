#!/usr/bin/env node
/**
 * check-doc-paths.mjs — fail when a living document names an in-repo path that
 * does not exist.
 *
 * Counts have docs/metrics.json. Prose has no such file, so a renamed directory
 * or a deleted checklist leaves a claim that reads as true and is not. This
 * check covers the two shapes that failed before:
 *
 *   1. A path whose first segment is a real top-level entry of the repo
 *      (`k8s/base/`, `packages/dashboard`, `docs/REMOVED.md`). The whole path
 *      must exist.
 *   2. A bare ALL-CAPS `*.md` name, the convention for this repo's root
 *      documents (`DEPLOY-CHECKLIST.md`). A file with that name must exist
 *      somewhere in the repo.
 *   3. A `./` or `../` path, resolved from the document's own directory
 *      (`./packages/portal/nginx.conf`).
 *
 * A mention on a line that says the thing is gone is allowed: "There is no
 * `k8s/dev` overlay" and "`packages/dashboard` was removed" are true.
 *
 * The check reads only the living documents in docs-fixer.mjs DOCS_FILES.
 * Historical records keep their old paths on purpose.
 *
 * Usage: node scripts/check-doc-paths.mjs
 */

import { readFileSync, readdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { DOCS_FILES } from './docs-fixer.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const TOP_LEVEL = new Set(readdirSync(ROOT));
const TOKEN = /`([^`\n]+)`/g;
// A line that says the thing is gone is not a stale claim.
const GONE = /\b(no|not|never|retired|removed|replaced|deprecated|deleted|absent|excluded)\b/i;
// `deploy/quill-api` is kubectl syntax for a Deployment, not a repo path.
const COMMAND_PREFIXES = new Set(['deploy']);

const fileNames = new Set();
(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else fileNames.add(entry.name);
  }
})(ROOT);

const problems = [];

for (const docPath of DOCS_FILES) {
  let content;
  try {
    content = readFileSync(resolve(ROOT, docPath), 'utf8');
  } catch {
    continue;
  }

  content.split('\n').forEach((line, index) => {
    if (GONE.test(line)) return;
    for (const [, rawToken] of line.matchAll(TOKEN)) {
      const token = rawToken.split('#')[0].split('?')[0].trim();
      if (token === '' || /[\s*{}<>$|@%~\\]/.test(token)) continue; // placeholders, globs, scopes
      if (token.startsWith('/') || token.includes('://')) continue; // API routes, URLs

      if (token.startsWith('./') || token.startsWith('../')) {
        // Rule 3: relative to this document, not to the repository root.
        // Only an explicit `./` or `../`: `.env` and `.lan` are not paths.
        if (!existsSync(resolve(ROOT, dirname(docPath), token))) {
          problems.push(`${docPath}:${index + 1}  ${token}`);
        }
        continue;
      }

      if (!token.includes('/')) {
        // Rule 2: a root-document name by convention.
        if (/^[A-Z][A-Z0-9_-]+\.md$/.test(token) && !fileNames.has(token)) {
          problems.push(`${docPath}:${index + 1}  ${token}`);
        }
        continue;
      }

      // Rule 1: a path anchored at a real top-level entry.
      const first = token.split('/')[0];
      if (!TOP_LEVEL.has(first) || COMMAND_PREFIXES.has(first)) continue;
      if (existsSync(resolve(ROOT, token)) || existsSync(resolve(ROOT, token.replace(/\/$/, '')))) continue;
      problems.push(`${docPath}:${index + 1}  ${token}`);
    }
  });
}

if (problems.length > 0) {
  console.log(`doc paths: FAIL — ${problems.length} missing target(s):`);
  for (const p of problems) console.log(`  ${p}`);
  console.log('\nFix the document, or say on the same line that the path is gone.');
  process.exit(1);
}

console.log(`doc paths: PASS (${DOCS_FILES.length} living documents)`);
