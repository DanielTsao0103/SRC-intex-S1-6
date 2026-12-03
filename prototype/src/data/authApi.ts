/** Staff username/password login against the server's same-origin /api/v1 routes.
 *  The session lives in an HttpOnly cookie; only the CSRF token is kept, in memory. */
export type StaffRole = 'Admin' | 'Editor' | 'Viewer';
export const staffRoles: StaffRole[] = ['Admin', 'Editor', 'Viewer'];
export interface StaffUser { id: string; username: string; displayName: string; role: StaffRole }
type StaffSignInMethod = 'password' | 'cognito' | 'cognito-app';
interface SessionResponse {
  authenticated: boolean;
  publicAccounts?: boolean;
  user?: StaffUser;
  csrfToken?: string;
  signInMethod?: StaffSignInMethod;
  redirectTo?: string;
}
export interface StaffAccount extends StaffUser { active: boolean; createdAt: string; lastLoginAt: string | null }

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
  cognito_required: 'Continue with your staff authenticator to sign in.',
  cognito_provisioning_required: 'Ask the staff identity administrator to set up or recover this account.',
  network: 'Could not reach the server. Try again.',
};
export const authMessage = (error: unknown) => error instanceof AuthError ? authMessages[error.code] ?? 'Something went wrong. Try again.' : 'Something went wrong. Try again.';

let csrfToken: string | null = null;
let publicAccounts = false;
export const publicAccountsEnabled = () => publicAccounts;
let current: StaffUser | null = null;
let signInMethod: StaffSignInMethod | null = null;
let pendingRefresh: Promise<StaffUser | null> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(listener => listener());
export const subscribeAuth = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const currentUser = () => current;
export const currentCsrfToken = () => csrfToken;

export const staffSignInMethod = () => signInMethod;

const staffDestinationKey = 'src-staff-return';
const isStaffBookmark = (hash: string) => /^#\/admin(?:\/[a-z0-9-]+)*(?:\?[^#]*)?$/.test(hash);

export function startStaffSignIn(flow: 'login' | 'enroll' = 'login'): void {
  // Only remember staff routes in this tab. The provider always uses the registered callback.
  try {
    const hash = window.location.hash;
    if (isStaffBookmark(hash)) sessionStorage.setItem(staffDestinationKey, hash);
    else if (!staffSignInError()) sessionStorage.removeItem(staffDestinationKey);
  } catch { /* A browser that blocks storage can still sign in. */ }
  window.location.assign(flow === 'enroll' ? '/auth/enroll' : '/auth/login');
}

export function takeStaffDestination(): string {
  try {
    const saved = sessionStorage.getItem(staffDestinationKey);
    sessionStorage.removeItem(staffDestinationKey);
    if (saved && isStaffBookmark(saved)) return saved;
  } catch { /* Use the dashboard when session storage is unavailable. */ }
  return '#/admin';
}

export function staffSignInError(hash = window.location.hash): string | null {
  const error = new URLSearchParams(hash.split('?')[1]).get('staffAuth');
  switch (error) {
    case 'restart': return 'Sign-in was interrupted. Start again.';
    case 'mfa_required': return 'Sign in again with your password and a fresh six-digit code from your authenticator app.';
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
export { call as requestJson };

function apply(data: SessionResponse | null) {
  signInMethod = null;
  publicAccounts = data?.publicAccounts === true;
  if (typeof data?.authenticated === 'boolean') {
    const method = data.signInMethod ?? 'password';
    if (method === 'cognito' || method === 'cognito-app' || method === 'password') signInMethod = method;
  }
  current = signInMethod && data?.authenticated && data.user ? data.user : null;
  csrfToken = signInMethod && data?.authenticated && data.csrfToken ? data.csrfToken : null;
  emit();
  return current;
}
export function refreshSession(): Promise<StaffUser | null> {
  if (pendingRefresh) return pendingRefresh;
  // A late session lookup must not undo a newer login or sign-out.
  const request: Promise<StaffUser | null> = call<SessionResponse>('GET', '/session')
    .then(data => pendingRefresh === request ? apply(data) : current)
    .catch(error => { if (pendingRefresh === request) apply(null); throw error; })
    .finally(() => { if (pendingRefresh === request) pendingRefresh = null; });
  pendingRefresh = request;
  return request;
}
export async function login(username: string, password: string): Promise<StaffUser | null> {
  const data = await call<SessionResponse>('POST', '/session/login', { username, password });
  pendingRefresh = null;
  return apply(data);
}
/** Return one destination so the local login page cannot interrupt Cognito sign-out. */
export async function logout(): Promise<string> {
  let result: SessionResponse | null = null;
  try { result = await call<SessionResponse>('POST', '/session/logout', {}); }
  catch (error) {
    if (!(error instanceof AuthError && error.status === 401)) throw error;
    // The app may still be on a protected page after its cookie expires.
    pendingRefresh = null;
    apply(null);
    await refreshSession().catch(() => {});
    return '#/login';
  }
  pendingRefresh = null;
  apply(result);
  return result.signInMethod === 'cognito' && result.redirectTo ? result.redirectTo : '#/login';
}
export async function listAccounts(): Promise<StaffAccount[]> { return (await call<{ accounts: StaffAccount[] }>('GET', '/staff-accounts')).accounts; }
export async function createAccount(input: { username: string; displayName: string; role: StaffRole; password: string }): Promise<StaffAccount> {
  return (await call<{ account: StaffAccount }>('POST', '/staff-accounts', input)).account;
}
export async function updateAccount(id: string, changes: { role?: StaffRole; active?: boolean; password?: string }): Promise<StaffAccount> {
  return (await call<{ account: StaffAccount }>('PATCH', `/staff-accounts/${encodeURIComponent(id)}`, changes)).account;
}
