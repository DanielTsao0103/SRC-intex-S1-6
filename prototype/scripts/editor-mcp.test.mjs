import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import http from 'node:http';
import { createEditorBridge, OPERATIONS } from './editor-mcp.mjs';

const bridge = await createEditorBridge({ port: 0, commandTimeoutMs: 120, staleAfterMs: 1500 });
const base = `http://127.0.0.1:${bridge.port}`;
const headers = { Origin: 'http://127.0.0.1:5173', Authorization: `Bearer ${bridge.token}`, 'Content-Type': 'application/json' };
const post = (path, body, extra = {}) => fetch(base + path, { method: 'POST', headers: { ...headers, ...extra }, body: JSON.stringify(body) });
const textResult = value => JSON.parse(value.content[0].text);
try {
  assert.equal((await bridge.callTool('src_editor_inspect')).isError, true, 'Unpaired access must fail.');
  assert.equal((await post('/connect', { snapshot: {} }, { Authorization: 'Bearer wrong' })).status, 401);
  for (const Origin of ['null', 'http://evil.example', 'http://127.0.0.1:8000', '']) assert.equal((await post('/connect', { snapshot: {} }, { Origin })).status, 403);
  assert.equal(await new Promise((resolve, reject) => { const req = http.request(base + '/connect', { method: 'POST', headers: { ...headers, Host: 'evil.example' } }, res => { res.resume(); resolve(res.statusCode); }); req.on('error', reject); req.end('{}'); }), 403);
  assert.equal((await fetch(base + '/connect?token=' + bridge.token, { method: 'POST', headers: { Origin: headers.Origin, 'Content-Type': 'application/json' }, body: '{}' })).status, 401);
  assert.equal((await fetch(base + '/connect', { headers })).status, 405);
  assert.equal((await post('/connect', { snapshot: 'x' })).status, 400);
  assert.equal((await fetch(base + '/connect', { method: 'POST', headers, body: '{' })).status, 400);
  assert.equal((await post('/connect', { snapshot: { huge: 'x'.repeat(512 * 1024) } })).status, 413);
  const preflight = await fetch(base + '/connect', { method: 'OPTIONS', headers: { Origin: headers.Origin } });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), headers.Origin);
  const connected = await post('/connect', { snapshot: { revision: 'v1', pages: [{ id: 'home' }] } });
  assert.equal(connected.status, 200);
  const { sessionId } = await connected.json();
  assert.equal((await post('/connect', { snapshot: {} })).status, 409, 'Only one editor may pair.');
  assert.equal(textResult(await bridge.callTool('src_editor_inspect')).snapshot.revision, 'v1');
  assert.equal((await bridge.callTool('src_editor_apply_draft', { command: { operation: 'publish' } })).isError, true);
  assert.equal((await bridge.callTool('src_editor_apply_draft', { command: { operation: 'delete_page' } })).isError, true);
  assert.equal(OPERATIONS.includes('set_section'), true);
  const edit = bridge.callTool('src_editor_apply_draft', { command: { operation: 'set_section', pageId: 'home', sectionId: 'hero', expectedVersion: 'v1', patch: { title: 'Hello, community' } } });
  assert.equal((await bridge.callTool('src_editor_apply_draft', { command: { operation: 'set_site' } })).isError, true, 'Bounded single command.');
  assert.equal((await post('/poll', { sessionId: 'wrong', snapshot: {} })).status, 409);
  const poll = await (await post('/poll', { sessionId, snapshot: { revision: 'v2' } })).json();
  assert.equal(poll.command.command.expectedVersion, 'v1', 'Server must not replace originating draft version.');
  const secondPoll = await (await post('/poll', { sessionId, snapshot: {} })).json();
  assert.equal(secondPoll.command, null, 'Never redeliver an already dispatched command.');
  const acknowledgement = await post('/result', { sessionId, id: poll.command.id, snapshot: { revision: 'v2' }, result: { ok: false, message: 'Draft changed. Inspect again.' } });
  assert.equal(acknowledgement.status, 200);
  assert.equal(textResult(await edit).message, 'Draft changed. Inspect again.');
  const success = bridge.callTool('src_editor_apply_draft', { command: { operation: 'add_section' } });
  const delivery = await (await post('/poll', { sessionId, snapshot: {} })).json();
  await post('/result', { sessionId, id: delivery.command.id, snapshot: { revision: 'v3' }, result: { ok: true, message: 'Added draft section.' } });
  assert.equal((await success).isError, false);
  const expired = await bridge.callTool('src_editor_apply_draft', { command: { operation: 'set_site' } });
  assert.equal(expired.isError, true);
  assert.match(textResult(expired).message, /inspect.*before retrying/i);
  const waiting = bridge.callTool('src_editor_apply_draft', { command: { operation: 'create_page' } });
  await post('/disconnect', { sessionId });
  assert.equal((await waiting).isError, true);
  assert.equal((await bridge.callTool('src_editor_inspect')).isError, true);
  assert.equal((await post('/poll', { sessionId, snapshot: {} })).status, 409);
} finally { await bridge.close(); }

// Verify actual stdin/stdout framing and handshake without an editor/browser.
const child = spawn(process.execPath, ['prototype/scripts/editor-mcp.mjs'], { cwd: new URL('../..', import.meta.url), stdio: ['pipe', 'pipe', 'pipe'] });
let input = '', stderr = '';
const replies = new Map();
child.stdout.setEncoding('utf8');
child.stderr.setEncoding('utf8');
child.stderr.on('data', text => { stderr += text; });
child.stdout.on('data', text => {
  input += text;
  let newline;
  while ((newline = input.indexOf('\n')) >= 0) {
    const message = JSON.parse(input.slice(0, newline)); input = input.slice(newline + 1);
    replies.set(message.id, message);
  }
});
const waitFor = async condition => {
  const deadline = Date.now() + 3000;
  while (!condition()) { if (Date.now() > deadline) throw new Error(`Timed out waiting for MCP protocol; process exit ${child.exitCode ?? 'none'}.`); await new Promise(resolve => setTimeout(resolve, 10)); }
};
try {
  await waitFor(() => stderr.includes('MCP ready'));
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } } }) + '\n');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) + '\n');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'src_editor_inspect', arguments: {} } }) + '\n');
  await waitFor(() => replies.size === 3);
  assert.equal(replies.get(1).result.protocolVersion, '2025-06-18');
  assert.equal(replies.get(2).result.tools.length, 3);
  assert.equal(replies.get(3).result.isError, true);
  child.stdin.write('broken json\n');
  await waitFor(() => replies.has(null));
  assert.equal(replies.get(null).error.code, -32700);
} finally { child.stdin.end(); if (child.exitCode === null) await once(child, 'exit'); }
console.log('PASS editor MCP: stdio handshake, discovery, offline errors, pairing, CORS/Host/token limits, draft delivery, stale version preservation, timeout and disconnect.');
