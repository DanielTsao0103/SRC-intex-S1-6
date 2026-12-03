/** Future API transport. Importing this module never connects or changes demo mode. */
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
export interface ApiResponse<T> { data: T; etag: string | null }
export interface RequestOptions<T> {
  path: string;
  method?: HttpMethod;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  decode: (value: unknown) => T;
  etag?: string;
  idempotencyKey?: string;
  publicInquiry?: boolean;
  signal?: AbortSignal;
}
export type ApiErrorKind = 'unauthenticated' | 'forbidden' | 'not-found' | 'conflict' | 'validation' | 'rate-limited' | 'unavailable' | 'invalid-response' | 'timeout' | 'network';
export class ApiError extends Error {
  constructor(public readonly kind: ApiErrorKind, public readonly status: number,
    public readonly requestId: string | null = null, public readonly retryAfter: string | null = null) {
    super({ unauthenticated: 'Please sign in again.', forbidden: 'You do not have permission for this action.',
      'not-found': 'This record is no longer available.', conflict: 'This record changed. Reload it before saving again.',
      validation: 'Check the submitted fields.', 'rate-limited': 'Please wait before trying again.',
      unavailable: 'The service is temporarily unavailable.', 'invalid-response': 'The service returned an unexpected response.',
      timeout: 'The request timed out. Its result may be unknown; check before retrying.',
      network: 'Could not reach the service. Keep your draft and try again.' }[kind]);
    this.name = 'ApiError';
  }
}
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function validEtag(value: string): boolean { return /^"[\x21\x23-\x7e]+"$/.test(value); }
const keyPattern = /^[A-Za-z0-9_-]{16,128}$/;

/** Same-origin cookie sessions; no AWS keys, bearer tokens, or browser storage. */
export function createApiClient(options: {
  origin: string;
  fetcher?: typeof fetch;
  csrfToken?: () => string | null;
  timeoutMs?: number;
}) {
  const origin = new URL(options.origin);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
  if (origin.username || origin.password || origin.search || origin.hash || origin.pathname !== '/' ||
      !(origin.protocol === 'https:' || (origin.protocol === 'http:' && loopback))) throw new Error('Use an HTTPS API origin or local development origin.');
  const timeoutMs = options.timeoutMs ?? 15000;
  if (!Number.isFinite(timeoutMs) || timeoutMs < 1 || timeoutMs > 120000) throw new Error('Invalid API timeout.');
  const fetcher = options.fetcher ?? fetch;

  async function request<T>(input: RequestOptions<T>): Promise<ApiResponse<T>> {
    const method = input.method ?? 'GET';
    // Fixed API paths cannot escape the origin, smuggle a query, or traverse directories.
    if (!/^\/api\/v1\/[A-Za-z0-9/_-]+$/.test(input.path)) throw new Error('Invalid API path.');
    const url = new URL(input.path, origin);
    for (const [key, value] of Object.entries(input.query ?? {})) if (value !== undefined) url.searchParams.set(key, String(value));
    if (method === 'GET' && input.body !== undefined) throw new Error('GET requests cannot have a body.');
    if (input.publicInquiry && !(method === 'POST' && ['/api/v1/inquiries', '/api/v1/inquiry-partnership', '/api/v1/email-preferences/withdraw'].includes(input.path))) throw new Error('Public writes are limited to inquiry intake and email opt-out.');
    const headers = new Headers({ Accept: 'application/json' });
    if (input.body !== undefined) headers.set('Content-Type', 'application/json');
    if (['PATCH', 'PUT', 'DELETE'].includes(method) && !input.etag) throw new Error('Updates and deletes require a version.');
    if (input.etag !== undefined) {
      if (!validEtag(input.etag)) throw new Error('Use the server’s strong ETag.');
      headers.set('If-Match', input.etag);
    }
    if (method === 'POST' && !input.idempotencyKey) throw new Error('Creates and commands require an idempotency key.');
    if (input.idempotencyKey !== undefined) {
      if (!keyPattern.test(input.idempotencyKey)) throw new Error('Invalid idempotency key.');
      headers.set('Idempotency-Key', input.idempotencyKey);
    }
    if (method !== 'GET' && !input.publicInquiry) {
      const token = options.csrfToken?.();
      if (!token || /[\r\n]/.test(token)) throw new Error('A session CSRF token is required.');
      headers.set('X-CSRF-Token', token);
    }
    const controller = new AbortController();
    const abort = () => controller.abort(input.signal?.reason);
    if (input.signal?.aborted) abort();
    else input.signal?.addEventListener('abort', abort, { once: true });
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
    try {
      // Never retry writes automatically: timeout does not prove a mutation failed.
      const response = await fetcher(url.toString(), { method, headers, body: input.body === undefined ? undefined : JSON.stringify(input.body),
        credentials: 'same-origin', redirect: 'error', cache: 'no-store', signal: controller.signal });
      const requestId = response.headers.get('X-Request-Id');
      if (!response.ok) {
        const kind: ApiErrorKind = response.status === 401 ? 'unauthenticated' : response.status === 403 ? 'forbidden' :
          response.status === 404 ? 'not-found' : [409, 412, 428].includes(response.status) ? 'conflict' :
          [400, 413, 422].includes(response.status) ? 'validation' : response.status === 429 ? 'rate-limited' : 'unavailable';
        throw new ApiError(kind, response.status, requestId, response.headers.get('Retry-After'));
      }
      if (response.status === 204) {
        try { return { data: input.decode(undefined), etag: response.headers.get('ETag') }; }
        catch { throw new ApiError('invalid-response', response.status, requestId); }
      }
      if (!response.headers.get('Content-Type')?.toLowerCase().includes('application/json')) throw new ApiError('invalid-response', response.status, requestId);
      try {
        const envelope: unknown = await response.json();
        if (!isRecord(envelope) || !Object.hasOwn(envelope, 'data')) throw new Error('Missing data envelope.');
        return { data: input.decode(envelope.data), etag: response.headers.get('ETag') };
      } catch (error) {
        if (controller.signal.aborted) throw error;
        throw new ApiError('invalid-response', response.status, requestId);
      }
    } catch (error) {
      if (timedOut) throw new ApiError('timeout', 0);
      if (input.signal?.aborted) throw input.signal.reason ?? new DOMException('Aborted', 'AbortError');
      if (error instanceof ApiError) throw error;
      throw new ApiError('network', 0);
    } finally {
      clearTimeout(timer);
      input.signal?.removeEventListener('abort', abort);
    }
  }
  return { request };
}
export type ApiClient = ReturnType<typeof createApiClient>;
