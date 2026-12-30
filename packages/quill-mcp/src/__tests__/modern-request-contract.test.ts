import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  negotiateProtocolVersion, checkModernRequest, checkOrigin,
  MODERN_PROTOCOL_VERSION, METHOD_HEADER, NAME_HEADER,
} from '../protocol-version.js';
import { McpServer } from '../server.js';

const modern = negotiateProtocolVersion(MODERN_PROTOCOL_VERSION, { QUILL_PROTOCOL_VERSION: MODERN_PROTOCOL_VERSION });
const meta = { 'io.modelcontextprotocol/protocolVersion': MODERN_PROTOCOL_VERSION, 'io.modelcontextprotocol/clientCapabilities': {} };

describe('2026-07-28 per-request contract', () => {
  test('requires _meta version and client capabilities', () => {
    const msg = { method: 'tools/list', params: {} };
    assert.match(checkModernRequest(modern, { [METHOD_HEADER]: 'tools/list' }, msg) ?? '', /protocolVersion/);
    const msg2 = { method: 'tools/list', params: { _meta: { 'io.modelcontextprotocol/protocolVersion': MODERN_PROTOCOL_VERSION } } };
    assert.match(checkModernRequest(modern, { [METHOD_HEADER]: 'tools/list' }, msg2) ?? '', /clientCapabilities/);
    const okMsg = { method: 'tools/list', params: { _meta: meta } };
    assert.equal(checkModernRequest(modern, { [METHOD_HEADER]: 'tools/list' }, okMsg), null);
  });
  test('Mcp-Name must mirror the body target', () => {
    const msg = { method: 'tools/call', params: { name: 'search_bills', arguments: {}, _meta: meta } };
    assert.match(checkModernRequest(modern, { [METHOD_HEADER]: 'tools/call' }, msg) ?? '', /mcp-name/i);
    assert.match(checkModernRequest(modern, { [METHOD_HEADER]: 'tools/call', [NAME_HEADER]: 'other_tool' }, msg) ?? '', /does not match/);
    assert.equal(checkModernRequest(modern, { [METHOD_HEADER]: 'tools/call', [NAME_HEADER]: 'search_bills' }, msg), null);
  });
  test('origin: absent and same-host pass, hostile fails, allowlist passes', () => {
    assert.equal(checkOrigin({}), null);
    assert.equal(checkOrigin({ origin: 'https://mcp.example.ca', host: 'mcp.example.ca' }), null);
    assert.match(checkOrigin({ origin: 'https://evil.example', host: 'mcp.example.ca' }) ?? '', /not allowed/);
    assert.equal(checkOrigin({ origin: 'https://app.example.ca', host: 'mcp.example.ca' }, { QUILL_ALLOWED_ORIGINS: 'https://app.example.ca' }), null);
  });
  test('server/discover answers without initialize', async () => {
    const server = new McpServer();
    const out: Array<Record<string, unknown>> = [];
    await server.handleMessage({ jsonrpc: '2.0', id: 1, method: 'server/discover', params: { _meta: meta } }, 'en', r => out.push(r as never));
    const result = out[0]?.result as { supportedVersions: string[]; serverInfo: { name: string } };
    assert.ok(result.supportedVersions.includes(MODERN_PROTOCOL_VERSION));
    assert.ok(result.serverInfo.name.length > 0);
  });
});
