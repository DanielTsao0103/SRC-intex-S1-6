/** Staff username/password login against the server's same-origin /api/v1 routes.
 *  The session lives in an HttpOnly cookie; only the CSRF token is kept, in memory. */
export type StaffRole = 'Admin' | 'Editor' | 'Viewer';
export const staffRoles: StaffRole[] = ['Admin', 'Editor', 'Viewer'];
export interface StaffUser { id: string; username: string; displayName: string; role: StaffRole }
export interface StaffAccount extends StaffUser { active: boolean; createdAt: string; lastLoginAt: string | null }

export class AuthError extends Error {
  constructor(public readonly code: string, public readonly status: number, public readonly fields: Record<string, string> = {},
    public readonly requestId: string | null = null) {
    super(code);
    this.name = 'AuthError';
  }
}
export const authMessages: Record<string, string> = {
  invalid_credentials: 'That username and password do not match. Check them and try again.',
  rate_limited: 'Too many attempts. Wait about 15 minutes, then try again.',
  database_unavailable: 'The staff database is temporarily unavailable. Try again in a moment.',
  unavailable: 'The staff service is temporarily unavailable. Try again in a moment.',
  not_configured: 'Staff sign-in is unavailable on this site.',
  forbidden: 'Only an Admin can do that.',
  unauthenticated: 'Please sign in again.',
  validation: 'Check the highlighted fields.',
  conflict: 'That username is already taken.',
  last_admin: 'Keep at least one active Admin.',
  network: 'Could not reach the server. Try again.',
};
export function authMessage(error: unknown) {
  if (!(error instanceof AuthError)) return 'Something went wrong. Try again.';
  const message = authMessages[error.code] ?? 'Something went wrong. Try again.';
  return error.requestId ? `${message} Reference ${error.requestId}.` : message;
}

let csrfToken: string | null = null;
let current: StaffUser | null = null;
let checked = false;
let checkError: string | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(listener => listener());
export const subscribeAuth = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const currentUser = () => current;
export const sessionChecked = () => checked;
export const sessionError = () => checkError;

async function call<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/v1${path}`, {
      method, credentials: 'same-origin', cache: 'no-store',
      headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(method !== 'GET' && csrfToken ? { 'X-CSRF-Token': csrfToken } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch { throw new AuthError('network', 0); }
  // A static host answers /api with an HTML 404; that means "no server here", not "bad request".
  if (!(response.headers.get('content-type') ?? '').includes('application/json')) {
    throw new AuthError(response.status === 404 ? 'not_configured' : 'unavailable', response.status);
  }
  let data: Record<string, unknown> = {};
  try { data = await response.json(); } catch { throw new AuthError('unavailable', response.status); }
  if (!response.ok) {
    const requestId = response.headers.get('X-Request-Id');
    const reference = requestId && /^[a-f0-9-]{36}$/i.test(requestId) ? requestId : null;
    throw new AuthError(typeof data.code === 'string' ? data.code : 'unavailable', response.status, (data.fields as Record<string, string>) ?? {}, reference);
  }
  return data as T;
}
function apply(data: { authenticated?: boolean; user?: StaffUser; csrfToken?: string }) {
  current = data.authenticated && data.user ? data.user : null;
  csrfToken = data.authenticated && data.csrfToken ? data.csrfToken : null;
  checked = true;
  checkError = null;
  emit();
  return current;
}
export async function refreshSession(): Promise<StaffUser | null> {
  try { return apply(await call('GET', '/session')); }
  catch (error) {
    checked = true;
    current = null;
    csrfToken = null;
    checkError = authMessage(error);
    emit();
    throw error;
  }
}
export async function login(username: string, password: string): Promise<StaffUser | null> {
  return apply(await call('POST', '/session/login', { username, password }));
}
export async function logout(): Promise<void> {
  try { await call('POST', '/session/logout', {}); }
  catch (error) { if (!(error instanceof AuthError && error.status === 401)) throw error; }
  apply({ authenticated: false });
}
export async function listAccounts(): Promise<StaffAccount[]> { return (await call<{ accounts: StaffAccount[] }>('GET', '/staff-accounts')).accounts; }
export async function createAccount(input: { username: string; displayName: string; role: StaffRole; password: string }): Promise<StaffAccount> {
  return (await call<{ account: StaffAccount }>('POST', '/staff-accounts', input)).account;
}
export async function updateAccount(id: string, changes: { role?: StaffRole; active?: boolean; password?: string }): Promise<StaffAccount> {
  return (await call<{ account: StaffAccount }>('PATCH', `/staff-accounts/${encodeURIComponent(id)}`, changes)).account;
}
