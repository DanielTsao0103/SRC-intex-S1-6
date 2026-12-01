import { validatePage, type PageDocument } from '../editor/model';
import { isRecord, validEtag, type ApiClient, type ApiResponse } from './http';

/** Draft contract proposal; the backend must enforce authorization and validation again. */
export interface ContentRecord {
  id: string;
  version: number;
  document: PageDocument;
  publishedRevisionId: string | null;
  deletedAt: string | null;
}
export interface ContentList { items: ContentRecord[]; nextCursor: string | null }
export interface ContentRepository {
  list(cursor?: string, signal?: AbortSignal): Promise<ApiResponse<ContentList>>;
  read(id: string, signal?: AbortSignal): Promise<ApiResponse<ContentRecord>>;
  create(document: PageDocument, key: string): Promise<ApiResponse<ContentRecord>>;
  update(id: string, document: PageDocument, etag: string): Promise<ApiResponse<ContentRecord>>;
  trash(id: string, etag: string): Promise<ApiResponse<void>>;
  restore(id: string, etag: string, key: string): Promise<ApiResponse<ContentRecord>>;
  publish(id: string, etag: string, key: string): Promise<ApiResponse<ContentRecord>>;
}
const idPattern = /^[A-Za-z0-9_-]{1,100}$/;
function pathFor(id: string): string {
  if (!idPattern.test(id)) throw new Error('Invalid page identifier.');
  return `/api/v1/pages/${id}`;
}
function checkedDocument(document: PageDocument): PageDocument {
  if (validatePage(document).length) throw new Error('Invalid page document.');
  return document;
}
function record(value: unknown): ContentRecord {
  if (!isRecord(value) || typeof value.id !== 'string' || !idPattern.test(value.id) ||
    !Number.isSafeInteger(value.version) || (value.version as number) < 1 || validatePage(value.document).length ||
    !(value.publishedRevisionId === null || (typeof value.publishedRevisionId === 'string' && idPattern.test(value.publishedRevisionId))) ||
    !(value.deletedAt === null || (typeof value.deletedAt === 'string' && Number.isFinite(Date.parse(value.deletedAt))))) throw new Error('Invalid content record.');
  // Explicit projection prevents unknown server properties from entering application state.
  return { id: value.id, version: value.version as number, document: value.document as PageDocument,
    publishedRevisionId: value.publishedRevisionId as string | null, deletedAt: value.deletedAt as string | null };
}
function list(value: unknown): ContentList {
  if (!isRecord(value) || !Array.isArray(value.items) || value.items.length > 100 ||
    !(value.nextCursor === null || (typeof value.nextCursor === 'string' && value.nextCursor.length <= 500))) throw new Error('Invalid content list.');
  return { items: value.items.map(record), nextCursor: value.nextCursor as string | null };
}
function version(etag: string): string {
  if (!validEtag(etag)) throw new Error('Read the current server version before changing a page.');
  return etag;
}

/** Not selected by the demo. Wiring this in requires a real session and live API tests. */
export function createContentApi(client: ApiClient): ContentRepository {
  return {
    list: (cursor, signal) => client.request({ path: '/api/v1/pages', query: { cursor, limit: 50 }, decode: list, signal }),
    read: (id, signal) => client.request({ path: pathFor(id), decode: record, signal }),
    create: (document, key) => client.request({ path: '/api/v1/pages', method: 'POST', body: { document: checkedDocument(document) }, idempotencyKey: key, decode: record }),
    update: (id, document, etag) => client.request({ path: pathFor(id), method: 'PUT', body: { document: checkedDocument(document) }, etag: version(etag), decode: record }),
    trash: (id, etag) => client.request({ path: pathFor(id), method: 'DELETE', etag: version(etag), decode: value => {
      if (value !== undefined) throw new Error('Expected an empty delete response.');
    } }),
    restore: (id, etag, key) => client.request({ path: `${pathFor(id)}/restore`, method: 'POST', etag: version(etag), idempotencyKey: key, decode: record }),
    publish: (id, etag, key) => client.request({ path: `${pathFor(id)}/publish`, method: 'POST', etag: version(etag), idempotencyKey: key, decode: record }),
  };
}
