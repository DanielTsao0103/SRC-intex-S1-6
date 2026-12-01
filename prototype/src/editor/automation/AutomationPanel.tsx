import { useEffect, useRef, useState } from 'react';
import './automation.css';

export type AutomationPanelProps = {
  /** Include website drafts and their command schema only, never staff records. */
  snapshot: () => unknown;
  /** The editor owns validation, current-role checks and undo history. */
  apply: (command: unknown) => { ok: boolean; message: string };
  readOnly: boolean;
};
type Connection = { token: string; sessionId: string };
const ENDPOINT = 'http://127.0.0.1:5174';

/** Optional local AI access; no requests or storage until the person connects. */
export function AutomationPanel({ snapshot, apply, readOnly }: AutomationPanelProps) {
  const [code, setCode] = useState('');
  const [connection, setConnection] = useState<Connection | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Disconnected. Your website stays in your control.');
  const [lastEdit, setLastEdit] = useState('');
  const [configuration, setConfiguration] = useState('');
  const latest = useRef({ snapshot, apply, readOnly });
  latest.current = { snapshot, apply, readOnly };
  const generation = useRef(0);
  const current = useRef<Connection | null>(null);

  async function request(path: string, token: string, body: unknown) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch(`${ENDPOINT}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body), signal: controller.signal, cache: 'no-store', credentials: 'omit', redirect: 'error' });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.message === 'string' ? data.message : 'The local connection could not complete.');
      return data;
    } finally { clearTimeout(timeout); }
  }
  function stop(note = 'Disconnected. AI tools can no longer read or edit this website.') {
    generation.current += 1;
    const previous = current.current;
    current.current = null;
    setConnection(null);
    setBusy(false);
    setMessage(note);
    if (previous) void request('/disconnect', previous.token, { sessionId: previous.sessionId }).catch(() => {});
  }
  async function connect() {
    if (latest.current.readOnly || busy || connection) return;
    if (!/^[a-f0-9]{48}$/.test(code.trim())) { setMessage('Paste the 48-character pairing code from your local MCP server.'); return; }
    const attempt = ++generation.current;
    const token = code.trim();
    setBusy(true);
    setMessage('Connecting to your local editor bridge…');
    try {
      const data = await request('/connect', token, { snapshot: latest.current.snapshot() });
      if (typeof data.sessionId !== 'string') throw new Error('The bridge returned an invalid connection. Restart the local bridge.');
      const next = { token, sessionId: data.sessionId };
      if (attempt !== generation.current || latest.current.readOnly) { void request('/disconnect', token, { sessionId: data.sessionId }).catch(() => {}); return; }
      current.current = next;
      setConnection(next);
      setCode('');
      setMessage('Connected. AI can inspect your website and edit drafts. You review and publish.');
    } catch (error) {
      if (attempt === generation.current) setMessage(error instanceof TypeError || (error instanceof DOMException && error.name === 'AbortError') ? 'Cannot reach the local bridge. Start the MCP server, use its latest pairing code, and keep this site open at localhost:5173.' : error instanceof Error ? error.message : 'Connection failed. Try again.');
    } finally { if (attempt === generation.current) setBusy(false); }
  }

  useEffect(() => {
    if (!connection) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const data = await request('/poll', connection!.token, { sessionId: connection!.sessionId, snapshot: latest.current.snapshot() });
        if (!active || current.current !== connection || latest.current.readOnly) return;
        if (data.command) {
          const outcome = latest.current.apply(data.command.command);
          setLastEdit(outcome.message);
          // React can commit the adapter's synchronous store update before snapshot refresh.
          await new Promise<void>(resolve => setTimeout(resolve, 0));
          if (!active || current.current !== connection || latest.current.readOnly) return;
          await request('/result', connection!.token, { sessionId: connection!.sessionId, id: data.command.id, result: outcome, snapshot: latest.current.snapshot() });
        }
        if (active) timer = setTimeout(poll, 800);
      } catch (error) {
        if (active) stop(error instanceof Error && !(error instanceof TypeError) ? `Disconnected: ${error.message}` : 'Local bridge stopped responding. Your current draft is still here; reconnect when ready.');
      }
    }
    void poll();
    return () => { active = false; clearTimeout(timer); };
  }, [connection]);
  useEffect(() => { if (readOnly && (current.current || busy)) stop('AI access is off in view-only mode.'); }, [readOnly]);
  useEffect(() => () => {
    generation.current += 1;
    const previous = current.current;
    current.current = null;
    if (previous) void request('/disconnect', previous.token, { sessionId: previous.sessionId }).catch(() => {});
  }, []);

  return <details className="editor-automation">
    <summary><span>AI connection</span><small>{connection ? 'Connected' : 'Optional'}</small></summary>
    <div className="editor-automation-body">
      <p>Give a compatible AI assistant access to your website draft. Ask it to adjust a section, write a page, or improve the layout, then review the result here.</p>
      <p className="editor-automation-status" role="status" aria-live="polite">{message}</p>
      {lastEdit && <p className="editor-automation-edit">Latest edit: {lastEdit}</p>}
      {connection ? <button type="button" onClick={() => stop()}>Disconnect AI</button> : <>
        <ol>
          <li>Add the local MCP server to your AI app using the setup below.</li>
          <li>Copy its pairing code from the server log.</li>
          <li>Paste the code here and connect. Keep this editor open.</li>
        </ol>
        <label htmlFor="editor-pairing-code">Pairing code</label>
        <input id="editor-pairing-code" type="password" autoComplete="off" spellCheck={false} value={code} onChange={event => setCode(event.target.value)} disabled={readOnly || busy} placeholder="Paste your local pairing code" />
        <button type="button" onClick={() => void connect()} disabled={readOnly || busy || !code.trim()}>{busy ? 'Connecting…' : 'Connect AI to this draft'}</button>
      </>}
      <details className="editor-automation-setup"><summary>One-time setup for your AI app</summary>
        <p>Use Node.js 22 or newer. Add a local stdio MCP server with this command and the full path to the script in this project:</p>
        <pre>node /full/path/to/prototype/scripts/editor-mcp.mjs</pre>
        <p>For apps that accept JSON configuration:</p>
        <pre>{JSON.stringify({ mcpServers: { 'src-editor': { command: 'node', args: ['/full/path/to/prototype/scripts/editor-mcp.mjs'] } } }, null, 2)}</pre>
        <button type="button" disabled={readOnly} onClick={() => {
          const value = JSON.stringify({ mcpServers: { 'src-editor': { command: 'node', args: ['/full/path/to/prototype/scripts/editor-mcp.mjs'] } } }, null, 2);
          void navigator.clipboard?.writeText(value).then(() => setConfiguration('Copied. Replace the example path with the script path on your computer.')).catch(() => setConfiguration('Copy the configuration shown above.'));
          if (!navigator.clipboard) setConfiguration('Copy the configuration shown above.');
        }}>Copy setup example</button>
        <p role="status">{configuration}</p>
        <p>Start it through your AI app; running it in a separate terminal creates a different server connection. The pairing code changes whenever it restarts.</p>
      </details>
      <p className="editor-automation-footnote">Local prototype only. Access is off until connected and ends when you leave this editor. AI edits use the same draft controls; section changes support Undo. It cannot publish, delete pages or access staff inquiries. Your chosen AI app may send the shared website content to its provider. Export a backup to keep work beyond this browser session.</p>
    </div>
  </details>;
}
export default AutomationPanel;
