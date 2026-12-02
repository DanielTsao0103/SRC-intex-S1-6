/** Staff authentication against the server's same-origin /api/v1 routes.
 *  The session lives in an HttpOnly cookie; only the CSRF token is kept, in memory. */
export type StaffRole = 'Admin' | 'Editor' | 'Viewer';
export const staffRoles: StaffRole[] = ['Admin', 'Editor', 'Viewer'];
export interface StaffUser { id: string; username: string; displayName: string; role: StaffRole }
export interface StaffAccount extends StaffUser { active: boolean; createdAt: string; lastLoginAt: string | null }
type StaffSignInMethod = 'password' | 'cognito';
interface StaffSessionResponse {
  authenticated: boolean;
  user?: StaffUser;
  csrfToken?: string;
  signInMethod?: StaffSignInMethod;
  redirectTo?: string;
}

export class AuthError extends Error {
  constructor(public readonly code: string, public readonly status: number, public readonly fields: Record<string, string> = {}) {
    super(code);
    this.name = 'AuthError';
  }
}
export const authMessages: Record<string, string> = {
  invalid_credentials: 'That username and password do not match. Check them and try again.',
  rate_limited: 'Too many attempts. Wait about 15 minutes, then try again.',
  unavailable: 'Login is not connected on this site yet. It will work once the server and database are running.',
  forbidden: 'Only an Admin can do that.',
  unauthenticated: 'Please sign in again.',
  validation: 'Check the highlighted fields.',
  conflict: 'That username is already taken.',
  last_admin: 'Keep at least one active Admin.',
  network: 'Could not reach the server. Try again.',
  cognito_required: 'Use staff sign-in to continue with your authenticator app.',
  cognito_provisioning_required: 'Ask the staff identity administrator to provision or reset this account.',
};
export const authMessage = (error: unknown) => error instanceof AuthError ? authMessages[error.code] ?? 'Something went wrong. Try again.' : 'Something went wrong. Try again.';

let csrfToken: string | null = null;
let current: StaffUser | null = null;
let checked = false;
let signInMethod: StaffSignInMethod | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(listener => listener());
export const subscribeAuth = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const currentUser = () => current;
export const sessionChecked = () => checked;
export const staffSignInMethod = () => signInMethod;

export function startStaffSignIn(): void {
  window.location.assign('/auth/login');
}

export function staffSignInError(hash = window.location.hash): string | null {
  const error = new URLSearchParams(hash.split('?')[1]).get('staffAuth');
  switch (error) {
    case 'restart': return 'Sign-in was interrupted. Start again.';
    case 'mfa_required': return 'Sign in with your password and authenticator app.';
    case 'staff_access': return 'This account does not have staff access. Contact your administrator.';
    case 'unavailable': return 'Staff sign-in is temporarily unavailable. Try again.';
    default: return null;
  }
}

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
  if (!(response.headers.get('content-type') ?? '').includes('application/json')) throw new AuthError('unavailable', response.status);
  let data: Record<string, unknown> = {};
  try { data = await response.json(); } catch { throw new AuthError('unavailable', response.status); }
  if (!response.ok) throw new AuthError(typeof data.code === 'string' ? data.code : 'unavailable', response.status, (data.fields as Record<string, string>) ?? {});
  return data as T;
}
function apply(data: StaffSessionResponse) {
  current = data.authenticated && data.user ? data.user : null;
  csrfToken = data.authenticated && data.csrfToken ? data.csrfToken : null;
  signInMethod = data.signInMethod === 'cognito' ? 'cognito' : 'password';
  checked = true;
  emit();
  return current;
}
export async function refreshSession(): Promise<StaffUser | null> {
  try { return apply(await call('GET', '/session')); }
  catch (error) { checked = true; current = null; csrfToken = null; signInMethod = null; emit(); throw error; }
}
export async function login(username: string, password: string): Promise<StaffUser | null> {
  return apply(await call('POST', '/session/login', { username, password }));
}
export async function logout(): Promise<void> {
  try {
    const result = await call<StaffSessionResponse>('POST', '/session/logout', {});
    apply(result);
    if (result.signInMethod === 'cognito' && result.redirectTo) window.location.assign(result.redirectTo);
  } catch (error) {
    if (error instanceof AuthError && error.status === 401) {
      current = null;
      csrfToken = null;
      emit();
    }
    throw error;
  }
}
export async function listAccounts(): Promise<StaffAccount[]> { return (await call<{ accounts: StaffAccount[] }>('GET', '/staff-accounts')).accounts; }
export async function createAccount(input: { username: string; displayName: string; role: StaffRole; password: string }): Promise<StaffAccount> {
  return (await call<{ account: StaffAccount }>('POST', '/staff-accounts', input)).account;
}
export async function updateAccount(id: string, changes: { role?: StaffRole; active?: boolean; password?: string }): Promise<StaffAccount> {
  return (await call<{ account: StaffAccount }>('PATCH', `/staff-accounts/${encodeURIComponent(id)}`, changes)).account;
}
