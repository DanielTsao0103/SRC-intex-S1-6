#!/usr/bin/env node
/** Local-only MCP transport. No filesystem writes, arbitrary JS, or publication API. */
import http from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const ORIGINS = new Set(['http://127.0.0.1:5173', 'http://localhost:5173']);
const MAX_BYTES = 512 * 1024;
export const OPERATIONS = ['set_section', 'add_section', 'remove_section', 'move_section', 'create_page', 'set_element', 'set_site'];
const object = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const result = (data, isError = false) => ({ content: [{ type: 'text', text: JSON.stringify(data) }], isError });
const failure = message => result({ ok: false, message }, true);
const isSafeCommand = command => object(command) && OPERATIONS.includes(command.operation) && JSON.stringify(command).length <= 65536;

export const MCP_TOOLS = [
  { name: 'src_editor_capabilities', description: 'Discover the local SR&C website editor connection and supported draft operations. No publication or page deletion is possible.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false } },
  { name: 'src_editor_inspect', description: 'Read the connected editor snapshot: pages, draft sections, IDs and editable values. Connect the browser in Website editor > AI connection first. Does not read inquiries or field records.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false } },
  { name: 'src_editor_apply_draft', description: 'Apply one validated draft edit in the connected browser. Inspect first for page/section IDs and command schema. Section edits use editor undo history. Never saves, publishes, deletes pages, runs code or writes repository files. A timeout after dispatch has an unknown outcome: inspect before retrying.', inputSchema: { type: 'object', properties: { command: { type: 'object', properties: { operation: { type: 'string', enum: OPERATIONS } }, required: ['operation'], additionalProperties: true } }, required: ['command'], additionalProperties: false }, annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false } },
];

/** Exported for isolated protocol tests; defaults bind only the loopback interface. */
export async function createEditorBridge({ port = 5174, commandTimeoutMs = 10000, staleAfterMs = 6000 } = {}) {
  const token = randomBytes(24).toString('hex');
  let session = null;
  let pending = null;
  const connected = () => Boolean(session && Date.now() - session.lastSeen < staleAfterMs);
  const finish = data => { if (!pending) return; clearTimeout(pending.timer); pending.resolve(data); pending = null; };
  const clearSession = message => { session = null; finish(failure(message)); };
  const auth = value => {
    const expected = Buffer.from(`Bearer ${token}`), actual = Buffer.from(value || '');
    return actual.length === expected.length && timingSafeEqual(expected, actual);
  };
  const server = http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    const host = req.headers.host;
    const expectedPort = server.address()?.port;
    const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(body)); };
    if (!['127.0.0.1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) || ![`127.0.0.1:${expectedPort}`, `localhost:${expectedPort}`].includes(host)) return send(403, { message: 'Loopback host required.' });
    if (!ORIGINS.has(origin)) return send(403, { message: 'Open the editor at http://127.0.0.1:5173 or http://localhost:5173.' });
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      return send(204, {});
    }
    if (!auth(req.headers.authorization)) return send(401, { message: 'Pairing code does not match. Copy the current code from the MCP server log.' });
    if (req.method !== 'POST') return send(405, { message: 'Use POST.' });
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415, { message: 'JSON body required.' });
    if (!['/connect', '/poll', '/result', '/disconnect'].includes(req.url)) return send(404, { message: 'Unknown bridge endpoint.' });
    try {
      let length = 0;
      const chunks = [];
      for await (const chunk of req) { length += chunk.length; if (length > MAX_BYTES) { send(413, { message: 'Editor snapshot exceeds 512 KB.' }); return; } chunks.push(chunk); }
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (!object(body)) return send(400, { message: 'JSON object required.' });
      if (req.url === '/connect') {
        if (connected()) return send(409, { message: 'Another editor is connected. Disconnect it first or wait six seconds after closing it.' });
        if (!object(body.snapshot)) return send(400, { message: 'An editor snapshot is required.' });
        clearSession('The previous browser connection ended. Inspect the draft before retrying.');
        session = { id: randomBytes(16).toString('hex'), snapshot: body.snapshot, lastSeen: Date.now() };
        return send(200, { sessionId: session.id });
      }
      if (!connected() || body.sessionId !== session.id) { if (!connected()) clearSession('Browser connection expired. Reconnect in Website editor > AI connection.'); return send(409, { message: 'Connection expired. Connect again in the editor.' }); }
      session.lastSeen = Date.now();
      if (req.url === '/disconnect') { clearSession('The editor disconnected. Inspect the draft before retrying.'); return send(200, { ok: true }); }
      if (!object(body.snapshot)) return send(400, { message: 'An editor snapshot is required.' });
      session.snapshot = body.snapshot;
      if (req.url === '/result') {
        if (!pending || body.id !== pending.id || !pending.delivered) return send(409, { message: 'Command expired. Its outcome may already be visible in the draft.' });
        if (!object(body.result) || typeof body.result.ok !== 'boolean' || typeof body.result.message !== 'string') return send(400, { message: 'Invalid command result.' });
        finish(result({ ok: body.result.ok, message: body.result.message.slice(0, 1000) }, !body.result.ok));
        return send(200, { ok: true });
      }
      const command = pending && !pending.delivered ? { id: pending.id, command: pending.command } : null;
      if (command) pending.delivered = true;
      return send(200, { command });
    } catch { if (!res.headersSent) send(400, { message: 'Unable to read the request. Send valid JSON within 512 KB.' }); }
  });
  server.requestTimeout = 5000;
  server.headersTimeout = 5000;
  server.maxHeadersCount = 30;
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); });
  async function callTool(name, args = {}) {
    if (name === 'src_editor_capabilities') return result({ connected: connected(), operations: OPERATIONS, bridge: `http://127.0.0.1:${server.address().port}`, scope: 'One browser session; editor draft content only. No publish, delete-page, filesystem, shell or arbitrary code tools.', setup: 'Launch this server through your MCP client, then enter its stderr pairing code in Website editor > AI connection. Keep that editor open.' });
    if (name !== 'src_editor_inspect' && name !== 'src_editor_apply_draft') return failure('Unknown tool. Use tools/list for supported tools.');
    if (!connected()) { clearSession('No browser connected.'); return failure('Open Website editor > AI connection and pair with this server first. Keep the editor open.'); }
    if (name === 'src_editor_inspect') return result({ snapshot: session.snapshot, capturedAt: new Date(session.lastSeen).toISOString() });
    if (!object(args) || !isSafeCommand(args.command)) return failure(`Supply one command with operation: ${OPERATIONS.join(', ')}. Maximum command size is 64 KB.`);
    if (pending) return failure('An edit is already waiting for the browser. Wait for its result before sending another.');
    return new Promise(resolve => {
      pending = { id: randomBytes(12).toString('hex'), command: args.command, delivered: false, resolve, timer: setTimeout(() => finish(failure('The browser did not acknowledge this edit in time. It may have applied the edit; inspect the draft before retrying.')), commandTimeoutMs) };
    });
  }
  return { token, port: server.address().port, callTool, cancel: () => finish(failure('Edit request cancelled. Inspect before retrying if the command was already delivered.')), close: async () => { clearSession('MCP server stopped.'); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); } };
}

/** Newline-delimited JSON-RPC; stdout is reserved for protocol messages. */
export async function runMcp() {
  const bridge = await createEditorBridge();
  process.stderr.write(`SR&C local editor MCP ready on http://127.0.0.1:${bridge.port}\nPairing code: ${bridge.token}\nKeep this code private. It expires when this process stops.\n`);
  let initialized = false;
  let buffer = '';
  let activeEditId = null;
  const send = value => process.stdout.write(`${JSON.stringify(value)}\n`);
  async function handle(message) {
    if (!object(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string') { send({ jsonrpc: '2.0', id: message?.id ?? null, error: { code: -32600, message: 'Invalid request.' } }); return; }
    const { id, method, params } = message;
    if (id === undefined) { if (method === 'notifications/cancelled' && params?.requestId === activeEditId) bridge.cancel(); return; }
    const reply = result => send({ jsonrpc: '2.0', id, result });
    if (method === 'initialize') { initialized = true; return reply({ protocolVersion: ['2024-11-05', '2025-03-26', '2025-06-18'].includes(params?.protocolVersion) ? params.protocolVersion : '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'src-editor-local', version: '0.1.0' }, instructions: 'Inspect the editor snapshot for available IDs and operations. Draft edits only; the person reviews and publishes in the editor.' }); }
    if (method === 'ping') return reply({});
    if (!initialized) return send({ jsonrpc: '2.0', id, error: { code: -32002, message: 'Initialize first.' } });
    if (method === 'tools/list') return reply({ tools: MCP_TOOLS });
    if (method === 'tools/call') {
      const isEdit = params?.name === 'src_editor_apply_draft';
      if (isEdit && activeEditId !== null) return reply(failure('Another edit is pending. Wait for its result.'));
      if (isEdit) activeEditId = id;
      try { reply(await bridge.callTool(params?.name, params?.arguments)); } catch { reply(failure('Unable to process this command. Inspect the current draft and try again.')); } finally { if (isEdit) activeEditId = null; }
      return;
    }
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found.' } });
  }
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    buffer += chunk;
    if (Buffer.byteLength(buffer) > MAX_BYTES) { process.stderr.write('MCP input exceeded 512 KB; stopping.\n'); void bridge.close().finally(() => process.exit(1)); return; }
    let newline;
    while ((newline = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, newline); buffer = buffer.slice(newline + 1);
      if (!line.trim()) continue;
      try { void handle(JSON.parse(line)); } catch { send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Invalid JSON.' } }); }
    }
  });
  process.stdin.on('end', () => void bridge.close());
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => void bridge.close().finally(() => process.exit(0)));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) runMcp().catch(error => { process.stderr.write(`Cannot start local editor MCP: ${error.code || error.message}\n`); process.exitCode = 1; });
