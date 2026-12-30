import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { JobManager } from '../jobs.js';
import { McpServer } from '../server.js';

const identity = (hashed: string) => ({ hashed, mode: 'api-key', label: hashed }) as never;

describe('job handles are owner-bound', () => {
  test('another principal cannot read, list, or cancel a job', async () => {
    const manager = new JobManager({ idFactory: () => 'job-owned' });
    let release: (() => void) | undefined;
    manager.start({ tool: 't', owner: 'alice', runner: async () => {
      await new Promise<void>(r => { release = r; });
      return { content: 'secret result' } as never;
    }});
    assert.equal(manager.get('job-owned', 'bob'), undefined);
    assert.deepEqual(manager.list('bob'), []);
    assert.equal(manager.cancel('job-owned', 'bob'), undefined);
    assert.equal(manager.get('job-owned', 'alice')?.state, 'running');
    assert.equal(manager.list('alice').length, 1);
    release?.();
  });

  test('server job surfaces enforce the creating identity', async () => {
    const server = new McpServer();
    let release: (() => void) | undefined;
    server.registerTool(
      { name: 'owned_job', description: 'fixture', inputSchema: { type: 'object', properties: {} } } as never,
      (async () => { await new Promise<void>(r => { release = r; }); return { content: 'done' }; }) as never,
    );
    const send = async (msg: unknown, who: string) => {
      const out: Array<Record<string, unknown>> = [];
      await server.handleMessage(msg, 'en', r => out.push(r as never), undefined, identity(who));
      return out;
    };
    const started = await send({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'owned_job', arguments: {}, _meta: { quill: { async: true } } } }, 'alice');
    const text = ((started[0]?.result as never) as { content: Array<{ text: string }> }).content[0]!.text;
    const jobId = JSON.parse(text).jobId as string;
    const bobRead = await send({ jsonrpc: '2.0', id: 2, method: 'resources/read', params: { uri: `quill://jobs/${jobId}` } }, 'bob');
    assert.ok(bobRead[0]?.error, 'bob must not read alice job');
    const bobList = await send({ jsonrpc: '2.0', id: 3, method: 'jobs/list', params: {} }, 'bob');
    assert.deepEqual(((bobList[0]?.result as never) as { jobs: unknown[] }).jobs, []);
    const bobCancel = await send({ jsonrpc: '2.0', id: 4, method: 'jobs/cancel', params: { id: jobId } }, 'bob');
    assert.ok(bobCancel[0]?.error, 'bob must not cancel alice job');
    release?.();
  });
});
