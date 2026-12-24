#!/usr/bin/env node
/**
 * README claim gate. Reads the versioned expectations in docs/claims.json,
 * pulls the canonical counts from docs/metrics.json, and checks README.md and
 * README.fr.md. Fails closed when a count is missing, a number drifts, a
 * gated surface loses its label, or a stale live claim returns.
 */

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function getByPath(value, dotted) {
  return dotted.split('.').reduce((current, key) => current?.[key], value);
}

export function evaluateReadmeClaims({ claims, metrics, docs }) {
  const problems = [];

  for (const [countId, count] of Object.entries(claims.counts ?? {})) {
    const expected = getByPath(metrics, count.path);
    if (expected === undefined) {
      problems.push(`docs/metrics.json: missing ${count.path} for count ${countId}`);
      continue;
    }
    for (const [docName, patterns] of Object.entries(count.patterns ?? {})) {
      const text = docs[docName];
      if (text === undefined) {
        problems.push(`missing doc: ${docName}`);
        continue;
      }
      let matches = 0;
      for (const pattern of patterns) {
        for (const match of text.matchAll(new RegExp(pattern, 'g'))) {
          matches += 1;
          const found = Number(match[1]);
          if (found !== expected) {
            problems.push(
              `${docName}: ${countId} count ${found} does not match docs/metrics.json (${expected})`,
            );
          }
        }
      }
      if (matches === 0) {
        problems.push(`${docName}: missing ${countId} count (patterns: ${patterns.join(' | ')})`);
      }
    }
  }

  for (const [docName, markers] of Object.entries(claims.required_markers ?? {})) {
    const text = docs[docName] ?? '';
    for (const marker of markers) {
      if (!text.includes(marker)) {
        problems.push(`${docName}: missing required claim marker: ${marker}`);
      }
    }
  }

  for (const phrase of claims.forbidden_patterns ?? []) {
    for (const [docName, text] of Object.entries(docs)) {
      if (text.toLowerCase().includes(phrase.toLowerCase())) {
        problems.push(`${docName}: forbidden stale claim: ${phrase}`);
      }
    }
  }

  for (const link of claims.receipt_links ?? []) {
    for (const [docName, text] of Object.entries(docs)) {
      if (!text.includes(link)) {
        problems.push(`${docName}: missing receipt link: ${link}`);
      }
    }
  }

  return problems;
}

function loadInputs() {
  const readJson = (rel) => JSON.parse(readFileSync(resolve(ROOT, rel), 'utf8'));
  const claims = readJson('docs/claims.json');
  const metrics = readJson(claims.metrics);
  const docs = Object.fromEntries(
    claims.docs.map((doc) => [doc, readFileSync(resolve(ROOT, doc), 'utf8')]),
  );
  return { claims, metrics, docs };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { claims, metrics, docs } = loadInputs();
  const problems = evaluateReadmeClaims({ claims, metrics, docs });
  if (problems.length > 0) {
    console.error(`readme claims: FAIL (${problems.length} problem(s))`);
    for (const problem of problems) console.error(`  ${problem}`);
    process.exit(1);
  }
  const counts = Object.entries(claims.counts)
    .map(([id, count]) => `${id}=${getByPath(metrics, count.path)}`)
    .join(' ');
  console.log(`readme claims: PASS (${Object.keys(docs).length} docs; ${counts})`);
}
