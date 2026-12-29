/**
 * Parse and schema checks for the git-tracked municipal ID registry.
 *
 * The file is written by scripts/discover-municipal-ids.ts and refreshed by
 * automation, so this test asserts schema and invariants only. Pinning exact
 * ids, names, or generatedAt made every legitimate refresh red (#1599).
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MUNICIPAL_PORTALS } from '../municipal/constants.js';

const REGISTRY_PATH = path.join(
  new URL('../../../data/municipal-discovered-ids.json', import.meta.url).pathname,
);

const SOCRATA_ID = /^[a-z0-9]{4}-[a-z0-9]{4}$/;
const CKAN_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;

interface RegistryEntry {
  id: string;
  portalType: string;
  discoveredAt: string;
  name?: string;
  rowsProbed?: number;
  validated?: boolean;
}

interface Registry {
  schemaVersion: number;
  generatedAt: string;
  source: string;
  discoveries: number;
  keptFromPrevious: number;
  entries: Record<string, RegistryEntry>;
}

function loadRegistry(): Registry {
  const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
  return JSON.parse(raw) as Registry;
}

describe('municipal discovered-ids registry', () => {
  it('parses as schemaVersion 1 from discover-municipal-ids', () => {
    const registry = loadRegistry();
    assert.equal(registry.schemaVersion, 1);
    assert.equal(registry.source, 'discover-municipal-ids');
    assert.match(registry.generatedAt, ISO_INSTANT);
    assert.equal(Number.isInteger(registry.discoveries), true);
    assert.equal(Number.isInteger(registry.keptFromPrevious), true);
    assert.ok(registry.discoveries >= 0);
    assert.ok(registry.keptFromPrevious >= 0);
    assert.ok(Object.keys(registry.entries).length > 0);
    assert.equal(Object.keys(registry.entries).length, registry.discoveries + registry.keptFromPrevious);
  });

  it('gives every entry a portal id that matches the registry schema', () => {
    const registry = loadRegistry();
    const portals = Object.values(MUNICIPAL_PORTALS);
    const allowedKeys = new Set(['id', 'portalType', 'discoveredAt', 'name', 'rowsProbed', 'validated']);

    for (const [key, entry] of Object.entries(registry.entries)) {
      const [baseUrl, slug, extra] = key.split('|');
      assert.equal(extra, undefined, `${key} must be baseUrl|slug`);
      assert.ok(baseUrl.startsWith('https://'), key);
      const portal = portals.find((item) => item.baseUrl === baseUrl);
      assert.ok(portal, `${key} baseUrl is not in MUNICIPAL_PORTALS`);
      assert.ok(portal.datasets.includes(slug), `${key} slug is not a dataset on that portal`);
      assert.equal(entry.portalType, portal.portalType, key);
      assert.ok(entry.portalType === 'ckan' || entry.portalType === 'socrata', key);
      assert.equal(entry.validated, true, key);
      assert.equal(typeof entry.name, 'string', key);
      assert.ok((entry.name ?? '').length > 0, key);
      assert.match(entry.discoveredAt, ISO_INSTANT, key);
      assert.ok(entry.discoveredAt <= registry.generatedAt, key);
      for (const field of Object.keys(entry)) {
        assert.ok(allowedKeys.has(field), `${key} has unknown field ${field}`);
      }
      if (entry.portalType === 'socrata') {
        assert.match(entry.id, SOCRATA_ID, `${key} id ${entry.id}`);
        assert.equal(typeof entry.rowsProbed, 'number', key);
        assert.ok((entry.rowsProbed ?? 0) > 0, key);
      } else {
        assert.match(entry.id, CKAN_ID, `${key} id ${entry.id}`);
        assert.equal(entry.rowsProbed, undefined, key);
      }
    }
  });

  it('covers at least one entry per refreshed portal dataset key shape', () => {
    const registry = loadRegistry();
    for (const key of Object.keys(registry.entries)) {
      assert.match(key, /^https:\/\/[^|]+\|[a-z0-9-]+$/);
    }
  });
});
