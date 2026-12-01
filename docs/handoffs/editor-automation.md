# SR&C local editor AI connection

Date: December 1, 2026 UTC. Requester/owner: Daniel Tsao. Implementation: Codex subagent, coordinated by the current root task.

## Confirmed request and implementation boundary

Daniel requested an optional AI/MCP connection to the comprehensive website customizer. This implementation adds a real local stdio MCP server and a token-paired browser bridge, not a simulated AI response. It edits the website's in-memory drafts through the editor's validated adapter. It does not call an AI provider, persist data, write repository files, publish the site, delete pages, expose staff inquiries or provide production authentication. The person chooses and configures a compatible MCP client. The client may send the shared website draft to its AI provider.

Code remains local under the root task's publication boundary. This handoff is implementation documentation; the parent task owns current status/decision/work-log reconciliation and any authorized GitHub information update.

## Run and connect

1. Run the website on `http://127.0.0.1:5173` or `http://localhost:5173`.
2. Add a local stdio MCP server to a compatible AI application, using Node.js 22+ and the absolute script path below. Start the process through that AI application; a separately started terminal process is a separate bridge and cannot share the same port.
3. Copy the ephemeral pairing code from the MCP server's stderr log into **Website editor → AI connection**, then select **Connect AI to this draft**. Keep the editor open.
4. Ask the AI to inspect first and make one draft edit at a time. Review changes with the editor, undo section edits when needed, then save and publish explicitly through the website UI. Export a backup before larger website changes.
5. Disconnect to revoke the browser session. Closing the editor or switching to Viewer stops its polling. Restarting the server invalidates its pairing code. Export the editor backup to retain changes beyond the in-memory session.

MCP client example (replace the path for another checkout):

```json
{
  "mcpServers": {
    "src-editor": {
      "command": "node",
      "args": ["/Users/danieltsao/Documents/ChatGPT/Intex/srca-intex-f26-repo/prototype/scripts/editor-mcp.mjs"]
    }
  }
}
```

The in-editor setup uses a generic full-path placeholder to avoid publishing one developer's machine path in product UI. No dependency installation or API key is needed for the bridge. An optional package script can run `node scripts/editor-mcp.mjs` from `prototype/`; the bridge works without it.

## Tools and adapter contract

- `src_editor_capabilities`: connection status, supported operation names and setup instructions.
- `src_editor_inspect`: current editor snapshot and last browser refresh timestamp. The root adapter exposes page/section/element IDs, editable document data, operation schema and expected version. No CRM or field data should be included.
- `src_editor_apply_draft({command})`: one bounded JSON command, acknowledged after the browser applies or rejects it. Operations: `set_section`, `add_section`, `remove_section`, `move_section`, `create_page`, `set_element`, `set_site`. The adapter validates fields and references, role and expected version immediately before applying. No publish or delete-page operation exists.

`AutomationPanel` accepts `snapshot: () => unknown`, `apply: (unknown) => {ok:boolean;message:string}`, and `readOnly:boolean`. The parent owns draft state, schema validation and undo history. The panel owns optional connection lifecycle and status feedback. Remount it when resetting the demo so a queued operation cannot target a new session.

Snapshots must remain below 512 KB; commands below 64 KB. Only one command can be outstanding. The browser polls every 800 ms while connected. An acknowledgement updates the cached snapshot before resolving the MCP tool call. An edit is delivered once; a timeout or disconnect after delivery can have an unknown outcome, so inspect before retrying. The transport retains the command's original expected version and never substitutes a newly polled version.

## Local safeguards and limits

- HTTP bridge listens exclusively on `127.0.0.1:5174`; Host must exactly match that loopback endpoint.
- Exact Origin allowlist: `http://127.0.0.1:5173`, `http://localhost:5173`. Missing, `null`, other ports and unrelated origins are rejected.
- Random 192-bit token in the Authorization header, compared with a constant-time function. No tokens in URLs or repository files. The token is shown only on local stderr; stdout contains MCP JSON-RPC messages only.
- One connected browser, random session identifier, six-second inactivity expiry, four-second browser request timeout, ten-second command acknowledgement timeout, bounded request bodies and headers.
- No fetch occurs before explicit connection. No localStorage, sessionStorage, IndexedDB, cookies or filesystem writes are introduced.
- The bridge is a local development capability, not production auth. Existing prototype role guards remain a browser-side illustration; production requires a trusted server, durable revisions, real role enforcement, audit and authorization.
- The browser snapshot shares authored website content with the user's selected MCP client. Do not include donor/beneficiary records or secrets in this payload.
- Initial connection is tested at the local development origin only; preview/deployed origins deliberately fail. Multiple clients require separate ports/configuration, which this initial panel does not expose.
- This is stdio MCP, not a remotely hosted Streamable HTTP MCP endpoint. The loopback HTTP routes are the browser bridge protocol.

## Verification

`node prototype/scripts/editor-mcp.test.mjs` passes. It tests real stdio initialize/tools/list/tools/call and invalid JSON; no-browser error; pairing; malicious/missing/null origins; incorrect token; token-in-URL rejection; exact Host rejection; methods; invalid/oversized JSON; single browser; single outstanding command; command delivery only once; publish/delete-page rejection; unchanged originating version; adapter rejection and success propagation; acknowledgement timeout; disconnect clears queued commands and cached access. Test networking required an approved loopback sandbox escalation.

`node prototype/scripts/editor-automation.test.mjs` also passes. It bundles the real React panel into jsdom using existing project esbuild and the existing external QA jsdom install, checks default-off/no storage, token pairing, result acknowledgement with refreshed snapshot, visible status, disconnect, Viewer switch while a command is in flight, Reset/remount while a command is in flight, and role revocation while connecting. No network is used by this UI lifecycle test.

The root task owns app build, full editor integration, snapshot/adapter validation, wiring the Reset remount, and browser acceptance checks. A real external AI product's configuration UI and provider invocation are not claimed as verified by these protocol tests.

Sources: official [MCP stdio transport](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports) and [MCP tools](https://modelcontextprotocol.io/specification/2025-06-18/server/tools), inspected for framing, tool discovery, error results and local connection safeguards; existing PRD §22 and CMS01. Handshake accepts supported `2024-11-05`, `2025-03-26`, `2025-06-18`, returning `2025-06-18` for unsupported requested versions so the client can decide compatibility.
