import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { evaluateReadmeClaims } from './check-readme-claims.mjs';

const ROOT = new URL('..', import.meta.url);
const readJson = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));

function currentInputs() {
  const claims = readJson('docs/claims.json');
  const metrics = readJson(claims.metrics);
  const docs = Object.fromEntries(
    claims.docs.map((doc) => [doc, readFileSync(new URL(doc, ROOT), 'utf8')]),
  );
  return { claims, metrics, docs };
}

test('README.md and README.fr.md pass the claim gate', () => {
  const { claims, metrics, docs } = currentInputs();
  assert.deepEqual(evaluateReadmeClaims({ claims, metrics, docs }), []);
});

test('a stale English tool count fails the gate', () => {
  const { claims, metrics, docs } = currentInputs();
  docs['README.md'] = docs['README.md'].replace('186 MCP tools', '135 MCP tools');
  const problems = evaluateReadmeClaims({ claims, metrics, docs });
  assert.ok(
    problems.some((problem) => problem.includes('mcpTools count 135')),
    `expected a stale tool-count problem, got: ${problems.join('; ')}`,
  );
});

test('a stale French module count fails the gate', () => {
  const { claims, metrics, docs } = currentInputs();
  docs['README.fr.md'] = docs['README.fr.md'].replace('207 modules de données', '142 modules de données');
  const problems = evaluateReadmeClaims({ claims, metrics, docs });
  assert.ok(
    problems.some((problem) => problem.includes('modules count 142')),
    `expected a stale module-count problem, got: ${problems.join('; ')}`,
  );
});

test('a stale live claim fails the gate', () => {
  const { claims, metrics, docs } = currentInputs();
  docs['README.md'] += '\nAll 186 MCP tools return real data\n';
  const problems = evaluateReadmeClaims({ claims, metrics, docs });
  assert.ok(
    problems.some((problem) => problem.includes('forbidden stale claim')),
    `expected a forbidden-claim problem, got: ${problems.join('; ')}`,
  );
});

test('a missing gate marker fails the gate', () => {
  const { claims, metrics, docs } = currentInputs();
  docs['README.md'] = docs['README.md'].replace('## Status and claims', '## Status');
  const problems = evaluateReadmeClaims({ claims, metrics, docs });
  assert.ok(
    problems.some((problem) => problem.includes('missing required claim marker')),
    `expected a marker problem, got: ${problems.join('; ')}`,
  );
});
