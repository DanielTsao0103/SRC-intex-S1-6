import { useEffect, useState } from 'react';
import { AuthError, requestJson } from '../data/authApi';
import { updateDemo } from '../demo/state';
import { initialEditor, type EditorPage, type PageDocument, type PageRevision } from './model';
import { staticEditorPages } from './registryData';

export const hostedEditor = import.meta.env?.VITE_WEBSITE_API === 'true';
type SavedPage = {
  id: string; custom: boolean; version: number; aliases: string[]; revisions: PageRevision[];
  published: PageDocument | null; publishedRevision: number | null;
};
type Workspace = { pages: SavedPage[]; images: string[] };
type PublicResult = { page: { id: string; document: PageDocument } | null; hidden: string[] };

const builtins = { ...initialEditor(), ...staticEditorPages() };
const messages: Record<string, string> = {
  invalid_page: 'Check the page name, address, size and sections.',
  page_limit: 'The website has reached its 40-page limit.',
  unavailable_image: 'Replace the unavailable photo with one from the image library.',
  address_taken: 'Another page uses that address. Choose a different one.',
  stale_page: 'Another change was saved. Copy your edits and reload the latest version.',
  linked_page: 'This page includes field evidence and requires source review.',
  protected_content: 'Keep approved evidence and impact figures intact.',
  forbidden: 'Please sign in again with an Admin or Editor account.',
  unauthenticated: 'Please sign in again.',
  https_required: 'Open the secure HTTPS website to edit pages.',
};
export function editorMessage(error: unknown): string {
  if (error instanceof AuthError && messages[error.code]) return messages[error.code];
  return 'Could not confirm the server response. Reload to check the saved version before retrying.';
}

function fromServer(row: SavedPage): EditorPage {
  const saved = row.revisions.at(-1)!.document;
  return { ...row, saved, draft: saved, published: row.published ?? builtins[row.id]?.published ?? saved,
    publishedRevision: row.publishedRevision ?? 0, past: [], future: [] };
}

/** The canvas needs private history while mounted. Drop it when leaving the staff editor. */
export function useWorkspace() {
  const [workspace, setWorkspace] = useState<{ images: string[] } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!hostedEditor) return;
    let active = true;
    void requestJson<Workspace>('GET', '/pages').then(({ pages, images }) => {
      if (!active) return;
      const editor = structuredClone(builtins);
      for (const page of Object.values(editor)) {
        page.revisions = [];
        page.publishedRevision = 0;
      }
      for (const row of pages) editor[row.id] = fromServer(row);
      updateDemo(state => ({ ...state, editor }));
      setWorkspace({ images });
    }).catch(reason => { if (active) setError(editorMessage(reason)); });
    return () => {
      active = false;
      updateDemo(state => ({ ...state, editor: builtins }));
    };
  }, []);
  return { workspace, error };
}

export async function sendPage(page: EditorPage, publish: boolean): Promise<void> {
  const version = page.version ?? 0;
  const command = publish ? 'publish' : 'draft';
  const body = publish ? { version, revision: page.revisions.at(-1)?.id } : { version, document: page.draft };
  const row = await requestJson<SavedPage>('POST', '/pages/' + encodeURIComponent(page.id) + '/' + command, body);
  updateDemo(state => {
    const current = state.editor[page.id];
    // An old response cannot repopulate the workspace after sign-out or a reload.
    if (current !== page) return state;
    const next = { ...fromServer(row), past: page.past, future: page.future };
    return { ...state, editor: { ...state.editor, [page.id]: next } };
  });
}

/** Public navigation always requests just the selected published document. */
export function usePublication(path: string) {
  const enabled = hostedEditor && !/^\/(admin|login|field|inquiry|mentorship)(\/|$)/.test(path);
  const [result, setResult] = useState<{ path: string; value?: PublicResult } | null>(null);
  useEffect(() => {
    if (!enabled) { setResult(null); return; }
    let active = true;
    void requestJson<PublicResult>('GET', '/public/pages?slug=' + encodeURIComponent(path))
      .then(value => { if (active) setResult({ path, value }); })
      .catch(() => { if (active) setResult({ path }); });
    return () => { active = false; };
  }, [path, enabled]);
  const current = result?.path === path ? result : null;
  const hidden = current?.value?.hidden ?? [];
  const page = current?.value?.page;
  const original = Object.values(builtins).find(item => item.published.meta?.slug === path && !hidden.includes(item.id));
  return { hidden, loading: enabled && !current, failed: enabled && !!current && !current.value,
    active: page ? { id: page.id, published: page.document } : original };
}
