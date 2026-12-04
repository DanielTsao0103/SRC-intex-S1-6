import { useEffect, useState } from 'react';
import { focusAdminHeading } from '../app/focusAdminHeading';
import { AuthError, requestJson } from '../data/authApi';
import { getDemoState, updateDemo } from '../demo/state';
import { initialEditor, initialSite, withSitePicture, type ImageMetadata, type PageHeader, type SiteEditorState, type SiteSettings, type EditorPage, type PageDocument, type PageRevision } from './model';
import { staticEditorPages } from './registryData';

export const hostedEditor = import.meta.env?.VITE_WEBSITE_API === 'true';
type SavedPage = {
  id: string; custom: boolean; linked: boolean; version: number; aliases: string[]; revisions: PageRevision[];
  published: PageDocument | null; publishedRevision: number | null;
};
type SavedSettings = {
  version: number; published: SiteSettings | null; publishedRevision: number | null; revisions: { id: number; document: SiteSettings }[];
};
type Workspace = { uploads?: ImageMetadata[]; pages: SavedPage[]; images: string[]; site: SavedSettings | null; destinations: string[] };
type PublicResult = { homeHeader?: PageHeader | null; uploads?: ImageMetadata[]; page: { id: string; document: PageDocument } | null; hidden: string[]; site: SiteSettings | null; destinations: string[] };

const builtins = { ...initialEditor(), ...staticEditorPages() };
const messages: Record<string, string> = {
  publish_unknown: 'Could not confirm publication. Reload and check the live page before trying again.',
  published_unconfirmed: 'The live version could not be verified. Check again without republishing.',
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
  if (!row) return { ...site, destinations, usesDefaults: true };
  const latest = row.revisions.at(-1)!;
  return { ...site, destinations, version: row.version, revision: latest.id, saved: latest.document,
    draft: latest.document, published: row.published ?? site.published, usesDefaults: row.published === null };
}

type EditorChange =
  | { version: number; document: PageDocument | SiteSettings; copySource?: EditorPage['copySource'] }
  | { version: number; revision: number | undefined }
  | { version: number; revision: number; slot: string };

function draftVersionMatches(before: number, after?: number): boolean {
  return after === before + 1 || (before > 0 && after === before);
}

/** A committed save can lose its reply. Verify the exact outcome once, without repeating the write. */
async function sendChange<Row extends SavedPage | SavedSettings>(
  id: string, change: EditorChange, expected: PageDocument | SiteSettings,
  select: (workspace: Workspace) => Row | null | undefined,
  picturePublication?: SiteSettings | null,
): Promise<Row> {
  const command = 'slot' in change ? 'publish-picture' : 'revision' in change ? 'publish' : 'draft';
  function matches(row: Row | null | undefined): row is Row {
    const latest = row?.revisions?.at(-1);
    if (!row || !latest || !same(latest.document, expected)) return false;
    // Identical drafts leave the existing revision and version in place.
    if ('document' in change ? !draftVersionMatches(change.version, row.version) : row.version !== change.version + 1)
      return false;
    if ('id' in row ? row.id !== id : id !== '_website') return false;
    if ('slot' in change) {
      // The public copy may be a separate revision. The latest draft must still
      // contain every private edit, including links that were never published.
      if (id !== '_website' || !same(row.published, picturePublication)) return false;
      if (picturePublication === null) return row.publishedRevision === null && latest.id === change.revision;
      if (same(expected, picturePublication))
        return row.publishedRevision === change.revision && latest.id === change.revision;
      return row.publishedRevision === change.revision + 1 && latest.id === change.revision + 2;
    }
    return !('revision' in change) || (latest.id === change.revision &&
      row.publishedRevision === change.revision && same(row.published, expected));
  }
  try {
    const receipt = await requestJson<Row>('POST', '/pages/' + encodeURIComponent(id) + '/' + command, change);
    // A successful HTTP response alone cannot identify which edit was stored.
    if (!matches(receipt)) throw new AuthError('unknown_result', 0);
    return receipt;
  } catch (error) {
    if (!(error instanceof AuthError && error.code === 'unknown_result')) throw error;
    const workspace = await requestJson<Workspace>('GET', '/pages').catch(() => null);
    const row = workspace && select(workspace);
    // A newer or different edit belongs to another operation. Keep the local draft intact.
    if (!matches(row)) {
      if ('revision' in change) throw new AuthError('publish_unknown', 0);
      throw error;
    }
    return row;
  }
}

const publicationChannel = 'sr-website-published';
/** Compare the JSON that crosses the wire, ignoring object key order but preserving array order. */
function same(a: unknown, b: unknown): boolean {
  const ordered = (_key: string, value: unknown) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0))
    : value;
  return JSON.stringify(a, ordered) === JSON.stringify(b, ordered);
}

/** Read the visitor endpoint independently, even after recovering a lost publish reply. */
export async function confirmPublication(id: string, document: PageDocument | SiteSettings | null) {
  const page = document && 'sections' in document ? document : null;
  const slug = page?.meta?.slug ?? '/';
  const result = await requestJson<PublicResult>('GET', '/public/pages?slug=' + encodeURIComponent(slug)).catch(() => null);
  const confirmed = result && (page
    ? page.meta?.archived
      ? result.page === null && Array.isArray(result.destinations) && !result.destinations.includes(slug) &&
        (!Object.hasOwn(builtins, id) || result.hidden?.includes(id))
      : result.page?.id === id && same(result.page.document, page)
    : same(result.site, document));
  if (!confirmed) throw new AuthError('published_unconfirmed', 0);
  // Only send an invalidation signal. No private content crosses tabs.
  // A browser may restrict cross-tab messaging even when the visitor read succeeded.
  try {
    const channel = new BroadcastChannel(publicationChannel);
    channel.postMessage('refresh');
    channel.close();
  } catch { /* Other tabs can still refresh normally. */ }
}

export async function sendSettings(site: SiteEditorState, publish: boolean, saveFirst = false, slot?: string): Promise<void> {
  if (publish && saveFirst) {
    await sendSettings(site, false);
    const fresh = getDemoState().site;
    if (fresh === site || !draftVersionMatches(site.version ?? 0, fresh.version) ||
        !same(fresh.saved, site.draft) || fresh.draft !== fresh.saved)
      throw new AuthError('stale_page', 409);
    return sendSettings(fresh, true, false, slot);
  }
  const version = site.version ?? 0;
  let body: EditorChange = publish ? { version, revision: site.revision } : { version, document: site.draft };
  let publication: SiteSettings | null = site.saved;
  if (publish && slot) {
    if (!site.revision || !same(site.draft, site.saved)) throw new AuthError('stale_page', 409);
    body = { version, revision: site.revision, slot };
    const candidate = withSitePicture(site.published, slot, site.saved.pictures?.[slot]);
    // Removing the last override restores the site's template, including future updates.
    publication = same(candidate, initialSite().published) ? null : candidate;
  }
  const row = await sendChange('_website', body, publish ? site.saved : site.draft, workspace => workspace.site, publication);
  updateDemo(state => {
    if (state.site !== site) return state;
    const saved = siteFromServer(row, site.destinations ?? []);
    return { ...state, site: { ...saved, past: site.past, future: site.future } };
  });
  if (publish) await confirmPublication('_website', publication);
}

/** The canvas needs private history while mounted. Drop it when leaving the staff editor. */
export function useWorkspace() {
  const [workspace, setWorkspace] = useState<Pick<Workspace, 'images' | 'uploads'> | null>(null);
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
    void requestJson<Workspace>('GET', '/pages').then(({ pages, images, uploads, site, destinations }) => {
      if (!active) return;
      const editor = structuredClone(builtins);
      for (const page of Object.values(editor)) {
        page.revisions = [];
        page.publishedRevision = 0;
      }
      for (const row of pages) editor[row.id] = fromServer(row);
      updateDemo(state => ({ ...state, editor, site: siteFromServer(site, destinations) }));
      setWorkspace({ images, uploads });
    }).catch(reason => { if (active) setError(editorMessage(reason, 'read')); });
    return () => {
      active = false;
      updateDemo(state => ({ ...state, editor: builtins, site: initialSite() }));
    };
  }, [attempt]);
  return { workspace, error, retry };
}

export async function sendPage(page: EditorPage, publish: boolean, saveFirst = false): Promise<void> {
  if (publish && saveFirst) {
    await sendPage(page, false);
    const fresh = getDemoState().editor[page.id];
    if (!fresh || fresh === page || !draftVersionMatches(page.version ?? 0, fresh.version) ||
        !same(fresh.saved, page.draft) || fresh.draft !== fresh.saved)
      throw new AuthError('stale_page', 409);
    return sendPage(fresh, true);
  }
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
  if (publish) await confirmPublication(page.id, page.saved);
}

/** Revalidate only the open route. Its ETag covers public content, shared artwork,
 * navigation and withdrawals, even when different servers handle the requests. */
export function usePublication(path: string) {
  const enabled = hostedEditor && !/^\/(admin|field)(\/|$)/.test(path);
  const needsPage = enabled && !/^\/(login|inquiry|mentorship)(\/|$)/.test(path);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ path: string; value?: PublicResult } | null>(null);
  useEffect(() => {
    setResult(null);
    if (!enabled) return;
    let etag: string | null = null;
    let request: AbortController | undefined;
    let timer: number | undefined;
    async function refresh() {
      window.clearTimeout(timer);
      request?.abort();
      const controller = new AbortController();
      request = controller;
      const timeout = window.setTimeout(() => controller.abort(), 15_000);
      try {
        const response = await fetch('/api/v1/public/pages?slug=' + encodeURIComponent(path), {
          method: 'GET', cache: 'no-store', signal: controller.signal,
          headers: { Accept: 'application/json', ...(etag ? { 'If-None-Match': etag, 'Cache-Control': 'max-age=0' } : {}) },
        });
        if (response.status === 304 && etag) return;
        if (!response.ok) throw new Error('Publication unavailable');
        const value: PublicResult = await response.json();
        if (!value || !Array.isArray(value.destinations) || !Array.isArray(value.hidden) || !('page' in value))
          throw new Error('Incomplete publication');
        if (request !== controller) return;
        const nextTag = response.headers.get('etag');
        if (!nextTag || nextTag !== etag) setResult({ path, value });
        etag = nextTag;
      } catch {
        // Keep the visible page and retry on the next check after a network failure.
        if (request === controller) setResult(previous => previous?.path === path ? previous : { path });
      } finally {
        window.clearTimeout(timeout);
        if (request === controller && needsPage && !document.hidden) timer = window.setTimeout(refresh, 10_000);
      }
    }
    void refresh();
    let channel: BroadcastChannel | undefined;
    try {
      channel = new BroadcastChannel(publicationChannel);
      channel.addEventListener('message', refresh);
    } catch { /* Conditional reads also work when cross-tab messaging is unavailable. */ }
    const resume = () => {
      if (document.hidden) window.clearTimeout(timer);
      else void refresh();
    };
    const restored = (event: PageTransitionEvent) => { if (event.persisted) refresh(); };
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('online', resume);
    window.addEventListener('pageshow', restored);
    return () => {
      window.clearTimeout(timer);
      request?.abort();
      request = undefined;
      channel?.close();
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('online', resume);
      window.removeEventListener('pageshow', restored);
    };
  }, [path, enabled, attempt]);
  const current = result?.path === path ? result : null;
  const hidden = current?.value?.hidden ?? [];
  const page = current?.value?.page;
  const original = Object.values(builtins).find(item => item.published.meta?.slug === path && !hidden.includes(item.id));
  return { hidden, homeHeader: current?.value?.homeHeader, uploads: current?.value?.uploads, site: current?.value?.site, destinations: current?.value?.destinations,
    retry: () => setAttempt(previous => previous + 1),
    loading: needsPage && !current, failed: needsPage && !!current && !current.value,
    active: page ? { id: page.id, published: page.document } : original };
}
