#!/usr/bin/env node
/**
 * docs-fixer.mjs — keep metric counts in living documents equal to
 * docs/metrics.json, and keep every root Markdown file classified.
 *
 * Every number comes from docs/metrics.json, which scripts/generate-metrics.mjs
 * writes from the runtime registry. Do not add numbers here.
 *
 * The README and its French sibling are the first entries in DOCS_FILES: they
 * carry no authoritative count of their own. A hand-edited count fails
 * `--check`, which docs-validation.yml and `pnpm test:docs` run.
 *
 * A new root Markdown file fails the classification guard until it is listed in
 * DOCS_FILES (it carries counts), ROOT_UNCOUNTED (it does not), or ROOT_RECORDS
 * (it records history and must keep old numbers).
 *
 * Usage:
 *   node scripts/docs-fixer.mjs           # report only (default)
 *   node scripts/docs-fixer.mjs --check   # exit 1 on any finding (CI gate)
 *   node scripts/docs-fixer.mjs --write   # apply the substitutions
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Living documents. Historical records keep their own numbers and are never
// listed here: ROADMAP.md phase tables, CHANGELOG.md entries, dated audits and
// snapshots, openspec/ change and archive folders.
export const DOCS_FILES = [
  'README.md',
  'README.fr.md',
  'AGENTS.md',
  'CLAUDE.md',
  'knowledge.md',
  'docs/ARCHITECTURE.md',
  'docs/VISION.md',
  'docs/products/quill.md',
  'docs/SAAS-TIERING.md',
  'packages/quill-mcp/README.md',
  'packages/docs/guide/architecture.md',
  'packages/docs/guide/getting-started.md',
  'packages/docs/mcp/setup.md',
];

// Root Markdown that carries no metric count, so the rules have nothing to do.
const ROOT_UNCOUNTED = [
  'CONTRIBUTING.md',
  'CODE_OF_CONDUCT.md',
  'SECURITY.md',
  'DATA-LICENSES.md',
  'DESIGN.md',
  'KANBAN-AUTOMATION.md',
  'KANBAN-SETUP.md',
  'CREDITS.md',
  'LICENSE.md',
];

// Root Markdown that records history. Its numbers are correct for its date.
const ROOT_RECORDS = [
  'CHANGELOG.md',
  'ROADMAP.md',
  'RELEASES.md',
  'GATES-gaps-20260922.md',
  'GATES-triage-20260922.md',
  'INTERNATIONAL_RESEARCH_SUMMARY.md',
];

const metrics = JSON.parse(readFileSync(resolve(ROOT, 'docs/metrics.json'), 'utf8'));
const MODULES = metrics.modules.registryCount;
const TOOLS = metrics.mcpTools.count;
const PACKAGES = metrics.typescript.packages;
const LINES_TEXT = metrics.typescript.totalLines.toLocaleString('en-US'); // 247,270
const FILES_TEXT = metrics.typescript.totalFiles.toLocaleString('en-US'); // 1,748
const LINES_FR = LINES_TEXT.replace(/,/g, ' '); // 247 270

// Each rule changes a number only; it never rewrites the wording around it.
// Every pattern is one that actually occurs in DOCS_FILES — a rule that cannot
// fire is dead weight, and one that matches a bare number is a false positive
// waiting to happen. No lookahead is needed: `\b` after `tools` already rejects
// "toolset", and a lookahead would miss "**186 tools**".
const RULES = [
  { label: 'MCP tools', re: /\b\d{2,3} MCP tools\b/g, to: `${TOOLS} MCP tools` },
  { label: 'MCP tools (short)', re: /\b\d{2,3} tools\b/g, to: `${TOOLS} tools` },
  { label: 'modules', re: /\b\d{2,3} modules\b/g, to: `${MODULES} modules` },
  { label: 'data modules', re: /\b\d{2,3} data modules\b/g, to: `${MODULES} data modules` },
  { label: 'TS lines', re: /\b\d{1,3},\d{3} lines\b/g, to: `${LINES_TEXT} lines` },
  { label: 'TS files', re: /\b\d{1,3},\d{3} files\b/g, to: `${FILES_TEXT} files` },
  { label: 'packages', re: /\b\d{2} packages\b/g, to: `${PACKAGES} packages` },
];

// README.fr.md is a translation, so its count phrasings are French. The line
// rule requires the unit: a bare `~123` is some other number and must not be
// rewritten into the line total.
const FR_RULES = [
  { label: 'outils', re: /\b\d{2,3} outils\b/g, to: `${TOOLS} outils` },
  { label: 'lignes de TypeScript', re: /\b\d{1,3}(?:[\s\u00a0\u202f]\d{3})+ lignes\b/g, to: `${LINES_FR} lignes` },
  { label: 'paquets', re: /\b\d{2} paquets\b/g, to: `${PACKAGES} paquets` },
];

function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const write = args.includes('--write');
  const unknown = args.filter((a) => !['--check', '--write'].includes(a));
  if (unknown.length > 0 || (check && write)) {
    console.error(`usage: node scripts/docs-fixer.mjs [--check | --write]${unknown.length ? `\nunknown: ${unknown.join(' ')}` : ''}`);
    process.exit(2);
  }

  const classified = new Set([...DOCS_FILES, ...ROOT_UNCOUNTED, ...ROOT_RECORDS]);
  const unclassified = readdirSync(ROOT)
    .filter((f) => f.endsWith('.md') && !classified.has(f))
    .sort();

  let totalFindings = 0;

  console.log('Documentation metric check');
  console.log(`  metrics: modules=${MODULES} tools=${TOOLS} lines=${LINES_TEXT} files=${FILES_TEXT} packages=${PACKAGES}`);
  console.log(`  mode:    ${check ? 'check' : write ? 'write' : 'report'}\n`);

  if (unclassified.length > 0) {
    console.log('Unclassified root documents — add each to DOCS_FILES, ROOT_UNCOUNTED, or ROOT_RECORDS:');
    for (const f of unclassified) console.log(`  ${f}`);
    console.log('');
  }

  for (const docPath of DOCS_FILES) {
    let content;
    try {
      content = readFileSync(resolve(ROOT, docPath), 'utf8');
    } catch {
      continue; // an optional document that does not exist in this checkout
    }

    const rules = docPath.endsWith('.fr.md') ? [...RULES, ...FR_RULES] : RULES;
    const findings = new Map();
    for (const { label, re, to } of rules) {
      for (const [found] of content.matchAll(re)) {
        if (found !== to) findings.set(`${label}:${found}`, { label, found, to });
      }
    }
    if (findings.size === 0) continue;

    totalFindings += findings.size;
    console.log(docPath);
    for (const f of findings.values()) console.log(`  ${f.label}: "${f.found}" -> "${f.to}"`);

    if (write) {
      let updated = content;
      for (const { re, to } of rules) updated = updated.replace(re, to);
      writeFileSync(resolve(ROOT, docPath), updated);
    }
  }

  console.log('');
  if (totalFindings === 0) {
    console.log('No stale counts found.');
  } else if (write) {
    console.log(`Fixed ${totalFindings} finding(s). Re-run without --write to confirm.`);
  } else {
    console.log(
      `${totalFindings} finding(s). ${check ? 'Counts disagree with docs/metrics.json — run with --write.' : 'Re-run with --write to apply.'}`
    );
  }

  if ((check && totalFindings > 0) || unclassified.length > 0) process.exit(1);
}

const invokedDirectly = process.argv[1]
  && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) main();
