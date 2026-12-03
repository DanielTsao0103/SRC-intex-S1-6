import { useEffect, useState } from 'react';
import { focusAdminHeading } from '../app/focusAdminHeading';
import { AuthError, requestJson } from '../data/authApi';
import { updateDemo } from '../demo/state';
import { initialEditor, initialSite, type SiteEditorState, type SiteSettings, type EditorPage, type PageDocument, type PageRevision } from './model';
import { staticEditorPages } from './registryData';

export const hostedEditor = import.meta.env?.VITE_WEBSITE_API === 'true';
type SavedPage = {
  id: string; custom: boolean; linked: boolean; version: number; aliases: string[]; revisions: PageRevision[];
  published: PageDocument | null; publishedRevision: number | null;
};
type SavedSettings = {
  version: number; published: SiteSettings | null; publishedRevision: number | null; revisions: { id: number; document: SiteSettings }[];
};
type Workspace = { pages: SavedPage[]; images: string[]; site: SavedSettings | null; destinations: string[] };
type PublicResult = { page: { id: string; document: PageDocument } | null; hidden: string[]; site: SiteSettings | null; destinations: string[] };

const builtins = { ...initialEditor(), ...staticEditorPages() };
const messages: Record<string, string> = {
  invalid_settings: 'Check your website labels and links.',
  unpublished_link: 'A linked page is unavailable. Refresh and choose a published destination.',
  invalid_page: 'Check the page name, address, size and sections.',
  page_limit: 'The website has reached its 40-page limit.',
  unavailable_image: 'Replace the unavailable photo with one from the image library.',
  address_taken: 'Another page uses that address. Choose a different one.',
  stale_page: 'Another change was saved. Copy your edits and reload the latest version.',
  linked_page: 'This page or its source has linked media or field evidence. It requires source review.',
  protected_content: 'Keep approved evidence and impact figures intact.',
  forbidden: 'Please sign in again with an Admin or Editor account.',
  unauthenticated: 'Please sign in again.',
  https_required: 'Open the secure HTTPS website to edit pages.',
};
export function editorMessage(error: unknown, operation: 'read' | 'write' = 'write'): string {
  if (error instanceof AuthError && messages[error.code]) return messages[error.code];
  if (operation === 'read') return 'Could not load the saved website changes. Check your connection and try again.';
  return 'Could not confirm the update. Copy any unsaved changes, then reload and check the saved version before retrying.';
}

function fromServer(row: SavedPage): EditorPage {
  const saved = row.revisions.at(-1)!.document;
  return { ...row, saved, draft: saved, published: row.published ?? builtins[row.id]?.published ?? saved,
    publishedRevision: row.publishedRevision ?? 0, past: [], future: [] };
}

function siteFromServer(row: SavedSettings | null, destinations: string[]): SiteEditorState {
  const site = initialSite();
  if (!row) return { ...site, destinations };
  const latest = row.revisions.at(-1)!;
  return { ...site, destinations, version: row.version, revision: latest.id, saved: latest.document,
    draft: latest.document, published: row.published ?? site.published };
}

type EditorChange =
  | { version: number; document: PageDocument | SiteSettings; copySource?: EditorPage['copySource'] }
  | { version: number; revision: number | undefined };

/** A committed save can lose its reply. Verify the exact outcome once, without repeating the write. */
async function sendChange<Row extends SavedPage | SavedSettings>(
  id: string, change: EditorChange, expected: PageDocument | SiteSettings,
  select: (workspace: Workspace) => Row | null | undefined,
): Promise<Row> {
  const command = 'revision' in change ? 'publish' : 'draft';
  try {
    return await requestJson<Row>('POST', '/pages/' + encodeURIComponent(id) + '/' + command, change);
  } catch (error) {
    if (!(error instanceof AuthError && error.code === 'unknown_result')) throw error;
    const workspace = await requestJson<Workspace>('GET', '/pages').catch(() => null);
    const row = workspace && select(workspace);
    const latest = row?.revisions.at(-1);
    // A newer or different edit belongs to another operation. Keep the local draft intact.
    if (!row || row.version !== change.version + 1 || !latest ||
        JSON.stringify(latest.document) !== JSON.stringify(expected)) throw error;
    if ('revision' in change && (latest.id !== change.revision || row.publishedRevision !== change.revision ||
        JSON.stringify(row.published) !== JSON.stringify(expected))) throw error;
    return row;
  }
}

export async function sendSettings(site: SiteEditorState, publish: boolean): Promise<void> {
  const version = site.version ?? 0;
  const body = publish ? { version, revision: site.revision } : { version, document: site.draft };
  const row = await sendChange('_website', body, publish ? site.saved : site.draft, workspace => workspace.site);
  updateDemo(state => {
    if (state.site !== site) return state;
    const saved = siteFromServer(row, site.destinations ?? []);
    return { ...state, site: { ...saved, past: site.past, future: site.future } };
  });
}

/** The canvas needs private history while mounted. Drop it when leaving the staff editor. */
export function useWorkspace() {
  const [workspace, setWorkspace] = useState<{ images: string[] } | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  function retry() {
    // The retry button disappears while loading. Give keyboard users a stable starting point.
    focusAdminHeading();
    setError('');
    setAttempt(previous => previous + 1);
  }
  useEffect(() => {
    if (!hostedEditor) return;
    let active = true;
    void requestJson<Workspace>('GET', '/pages').then(({ pages, images, site, destinations }) => {
      if (!active) return;
      const editor = structuredClone(builtins);
      for (const page of Object.values(editor)) {
        page.revisions = [];
        page.publishedRevision = 0;
      }
      for (const row of pages) editor[row.id] = fromServer(row);
      updateDemo(state => ({ ...state, editor, site: siteFromServer(site, destinations) }));
      setWorkspace({ images });
    }).catch(reason => { if (active) setError(editorMessage(reason, 'read')); });
    return () => {
      active = false;
      updateDemo(state => ({ ...state, editor: builtins, site: initialSite() }));
    };
  }, [attempt]);
  return { workspace, error, retry };
}

export async function sendPage(page: EditorPage, publish: boolean): Promise<void> {
  const version = page.version ?? 0;
  const body = publish ? { version, revision: page.revisions.at(-1)?.id } : { version, document: page.draft, copySource: page.copySource };
  const row = await sendChange(page.id, body, publish ? page.saved : page.draft,
    workspace => workspace.pages.find(row => row.id === page.id));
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
  const enabled = hostedEditor && !/^\/(admin|field)(\/|$)/.test(path);
  const needsPage = enabled && !/^\/(login|inquiry|mentorship)(\/|$)/.test(path);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ path: string; value?: PublicResult } | null>(null);
  useEffect(() => {
    setResult(null);
    if (!enabled) return;
    let active = true;
    void requestJson<PublicResult>('GET', '/public/pages?slug=' + encodeURIComponent(path))
      .then(value => { if (active) setResult({ path, value }); })
      .catch(() => { if (active) setResult({ path }); });
    return () => { active = false; };
  }, [path, enabled, attempt]);
  const current = result?.path === path ? result : null;
  const hidden = current?.value?.hidden ?? [];
  const page = current?.value?.page;
  const original = Object.values(builtins).find(item => item.published.meta?.slug === path && !hidden.includes(item.id));
  return { hidden, site: current?.value?.site, destinations: current?.value?.destinations,
    retry: () => setAttempt(previous => previous + 1),
    loading: needsPage && !current, failed: needsPage && !!current && !current.value,
    active: page ? { id: page.id, published: page.document } : original };
}
