import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const dependabot = readFileSync(path.join(repoRoot, '.github', 'dependabot.yml'), 'utf8');
const prValidation = readFileSync(
  path.join(repoRoot, '.github', 'workflows', 'pr-validation.yml'),
  'utf8',
);
const autoMerge = readFileSync(
  path.join(repoRoot, '.github', 'workflows', 'dependabot-auto-merge.yml'),
  'utf8',
);

const groups = [
  'npm-cloudflare-minor-patch',
  'npm-observability-minor-patch',
  'npm-portal-ui-minor-patch',
  'npm-runtime-minor-patch',
  'npm-dev-tooling-minor-patch',
];

test('npm minor and patch updates use risk-shaped groups, not one catch-all group', () => {
  for (const group of groups) {
    assert.match(dependabot, new RegExp(`^      ${group}:$`, 'm'), group);
  }
  assert.doesNotMatch(dependabot, /^      npm-minor-patch:$/m);
});

test('broad npm groups exclude the narrow families they could shadow', () => {
  const runtime = dependabot.split('npm-runtime-minor-patch:')[1].split('npm-dev-tooling-minor-patch:')[0];
  const devTooling = dependabot.split('npm-dev-tooling-minor-patch:')[1].split('package-ecosystem: "docker"')[0];
  for (const pattern of ['@cloudflare/*', '@opentelemetry/*', '@radix-ui/*', 'astro', 'vite']) {
    assert.ok(runtime.includes(`- "${pattern}"`), `runtime excludes ${pattern}`);
    assert.ok(devTooling.includes(`- "${pattern}"`), `dev tooling excludes ${pattern}`);
  }
  assert.match(runtime, /dependency-type: "production"/);
  assert.match(devTooling, /dependency-type: "development"/);
});

test('Dependabot auto-merge recognizes every split group title', () => {
  for (const family of ['cloudflare', 'observability', 'portal-ui', 'runtime', 'dev-tooling']) {
    assert.ok(autoMerge.includes(family), family);
  }
  assert.match(autoMerge, /npm-\(cloudflare\|observability\|portal-ui\|runtime\|dev-tooling\)/);
});

test('PR validation exempts only same-repository Dependabot from human issue-reference policy', () => {
  const exemptions = prValidation.match(/PR_AUTHOR.*dependabot\[bot\]/g) ?? [];
  assert.equal(exemptions.length, 2);
  assert.match(prValidation, /HEAD_REPO.*BASE_REPO/);
  assert.match(prValidation, /Branch naming convention/);
  assert.match(prValidation, /Conventional commit title check/);
  assert.match(prValidation, /Target branch check/);
});
