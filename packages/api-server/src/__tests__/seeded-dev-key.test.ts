/**
 * Seeded dev key regression tests.
 *
 * Older Postgres, legacy SQLite, and schema.sql paths seeded a publicly
 * known dev key into the internal tenant on every init, unconditionally.
 * Demo keys are opt-in only: ALLOW_DEMO_KEYS=true outside production,
 * handled in memory by auth.ts. No storage backend may seed a key, and
 * init must revoke the legacy seeded row in existing databases.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

import { NodeSqliteStorage } from '../node-sqlite-storage.js';
import { hashApiKey } from '../auth.js';

const BACKEND_SOURCES = [
  'src/pg-storage.ts',
  'src/sqlite-storage.ts',
  'src/node-sqlite-storage.ts',
  'schema.sql',
];

describe('seeded dev key', () => {
  it('no backend or schema seeds an api_keys row with a hardcoded hash', () => {
    for (const rel of BACKEND_SOURCES) {
      const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
      const source = readFileSync(join(packageRoot, rel), 'utf8');
      assert.doesNotMatch(
        source,
        /INSERT[^;]*INTO api_keys[^;]*'[0-9a-f]{64}'/is,
        `${rel} must not insert a hardcoded key hash`,
      );
      assert.doesNotMatch(
        source,
        /INSERT[^;]*INTO api_keys[^;]*'dev-key-1'/is,
        `${rel} must not insert the legacy seeded key row`,
      );
    }
  });

  it('a fresh database has no legacy seeded key row', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'quill-seeded-key-'));
    const dbPath = join(dir, 'quill.db');
    try {
      const storage = new NodeSqliteStorage(dbPath);
      const keys = await storage.listApiKeys('ms-internal');
      assert.equal(keys.some((k) => k.id === 'dev-key-1'), false);
      storage.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('init revokes a pre-existing legacy seeded row and leaves other keys alone', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'quill-seeded-key-'));
    const dbPath = join(dir, 'quill.db');
    const legacyRawKey = 'legacy-seeded-key-test-value';
    const otherRawKey = 'unrelated-key-test-value';
    try {
      const first = new NodeSqliteStorage(dbPath);
      first.close();

      const raw = new DatabaseSync(dbPath);
      raw.prepare(
        'INSERT OR IGNORE INTO tenants (id, name, tier, is_active, journalism_mode) VALUES (?, ?, ?, 1, 1)',
      ).run('ms-internal', 'MapleSpike', 'internal');
      raw.prepare(
        'INSERT INTO api_keys (id, tenant_id, key_hash, name, is_active) VALUES (?, ?, ?, ?, 1)',
      ).run('dev-key-1', 'ms-internal', await hashApiKey(legacyRawKey), 'dev');
      raw.prepare(
        'INSERT INTO api_keys (id, tenant_id, key_hash, name, is_active) VALUES (?, ?, ?, ?, 1)',
      ).run('key_other', 'ms-internal', await hashApiKey(otherRawKey), 'other');
      raw.close();

      const reopened = new NodeSqliteStorage(dbPath);
      assert.equal(await reopened.authenticate(legacyRawKey), null);
      const other = await reopened.authenticate(otherRawKey);
      assert.equal(other?.apiKeyId, 'key_other');
      const keys = await reopened.listApiKeys('ms-internal');
      assert.equal(keys.find((k) => k.id === 'dev-key-1')?.isActive, false);
      assert.equal(keys.find((k) => k.id === 'key_other')?.isActive, true);
      reopened.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
