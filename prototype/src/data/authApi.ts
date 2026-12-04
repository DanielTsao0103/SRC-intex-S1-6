/** Staff username/password login against the server's same-origin /api/v1 routes.
 *  The session lives in an HttpOnly cookie; only the CSRF token is kept, in memory. */
export type StaffRole = 'Admin' | 'Editor' | 'Viewer';
export const staffRoles: StaffRole[] = ['Admin', 'Editor', 'Viewer'];
export const staffRoleLabel: Record<StaffRole, string> = { Admin: 'Admin', Editor: 'Staff-Editor', Viewer: 'Staff-Viewer' };
export interface StaffUser { id: string; username: string; displayName: string; role: StaffRole }
type StaffSignInMethod = 'password' | 'cognito' | 'cognito-app';
interface SessionResponse {
  authenticated: boolean;
  canInviteStaff?: boolean;
  canManageStaff?: boolean;
  user?: StaffUser;
  csrfToken?: string;
  signInMethod?: StaffSignInMethod;
  redirectTo?: string;
}
export interface StaffAccount extends StaffUser {
  identityLinked?: boolean; active: boolean; createdAt: string; lastLoginAt: string | null;
  email?: string | null; archivedAt?: string | null;
  mfaStatus?: 'active' | 'not_set_up' | 'not_linked' | 'unknown';
}

export class AuthError extends Error {
  constructor(public readonly code: string, public readonly status: number, public readonly fields: Record<string, string> = {}) {
    super(code);
    this.name = 'AuthError';
  }
}
export const authMessages: Record<string, string> = {
  disable_first: 'Disable this employee before deleting them. Their history will be kept.',
  confirm_delete: 'Confirm that you want to delete this employee.',
  identity_required: 'This employee needs a verified sign-in identity before their password can be changed.',
  password_unconfirmed: 'The password change could not be confirmed. The employee was signed out. Check with the identity administrator before trying again.',
  invalid_credentials: 'That username and password do not match. Check them and try again.',
  rate_limited: 'Too many attempts. Wait about 15 minutes, then try again.',
  unavailable: 'Login is not connected on this site yet. It will work once the server and database are running.',
  forbidden: 'Only an Admin can do that.',
  unauthenticated: 'Please sign in again.',
  validation: 'Check the highlighted fields.',
  conflict: 'That username is already taken.',
  last_admin: 'Keep at least one active Admin.',
  cognito_required: 'Continue with your staff authenticator to sign in.',
  invites_unavailable: 'Staff invitations are not configured yet. Contact the identity administrator.',
  invitation_unconfirmed: 'An invitation may have been sent. Ask the identity administrator to check the account before inviting again.',
  cognito_provisioning_required: 'Ask the staff identity administrator to set up or recover this account.',
  network: 'Could not reach the server. Try again.',
  timeout: 'The server took too long to respond. Check your connection and try again.',
  unknown_result: 'The server may have saved this change. Check the current record before trying again.',
  sign_in_unknown: 'Sign-in could not be confirmed. Reload to check whether you signed in.',
  sign_out_unknown: 'Sign-out could not be confirmed. Reload to check whether you are still signed in.',
};
export const authMessage = (error: unknown) => error instanceof AuthError ? authMessages[error.code] ?? 'Something went wrong. Try again.' : 'Something went wrong. Try again.';

let csrfToken: string | null = null;
let invitations = false;
export const staffInvitationsEnabled = () => invitations;
let management = false;
export const staffManagementEnabled = () => management;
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

type StaffMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

/** A lost reply can follow a committed write. Preserve known client errors and never replay a write. */
function interrupted(method: StaffMethod, path: string, status: number, reason: 'network' | 'unavailable' | 'timeout'): AuthError {
  if (method === 'GET' || (status >= 400 && status < 500)) return new AuthError(reason, status);
  if (path === '/session/login') return new AuthError('sign_in_unknown', status);
  if (path === '/session/logout') return new AuthError('sign_out_unknown', status);
  return new AuthError('unknown_result', status);
}

async function call<T>(method: StaffMethod, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  signal?.throwIfAborted();
  const controller = new AbortController();
  const cancel = () => controller.abort(signal?.reason);
  signal?.addEventListener('abort', cancel, { once: true });
  // Use the same 15-second window as inquiry and field requests, including the JSON body.
  const timer = setTimeout(() => controller.abort(), 15_000);
  let response: Response | undefined;
  try {
    response = await fetch(`/api/v1${path}`, {
      method, credentials: 'same-origin', cache: 'no-store',
      signal: controller.signal,
      headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(method !== 'GET' && csrfToken ? { 'X-CSRF-Token': csrfToken } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw interrupted(method, path, response.status, 'unavailable');
    }
    const data: unknown = await response.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw interrupted(method, path, response.status, 'unavailable');
    }
    if (!response.ok) {
      const { code, fields } = data as { code?: unknown; fields?: Record<string, string> };
      if (response.status >= 500 && (typeof code !== 'string' || code === 'unavailable')) {
        throw interrupted(method, path, response.status, 'unavailable');
      }
      throw new AuthError(typeof code === 'string' ? code : 'unavailable', response.status, fields ?? {});
    }
    return data as T;
  } catch (error) {
    signal?.throwIfAborted();
    if (error instanceof AuthError) throw error;
    const reason = controller.signal.aborted ? 'timeout' : response ? 'unavailable' : 'network';
    throw interrupted(method, path, response?.status ?? 0, reason);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
export { call as requestJson };

function apply(data: SessionResponse | null) {
  signInMethod = null;
  if (typeof data?.authenticated === 'boolean') {
    const method = data.signInMethod;
    if (method === 'cognito' || method === 'cognito-app') signInMethod = method;
    // Password-only responses are valid exclusively in offline verification builds.
    else if (import.meta.env?.VITE_REQUIRE_STAFF_LOGIN === 'false' && (!method || method === 'password')) signInMethod = 'password';
  }
  current = signInMethod && data?.authenticated && data.user ? data.user : null;
  csrfToken = signInMethod && data?.authenticated && data.csrfToken ? data.csrfToken : null;
  invitations = signInMethod === 'cognito-app' && current?.role === 'Admin' && data?.canInviteStaff === true;
  management = current?.role === 'Admin' && data?.canManageStaff === true;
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
export async function listAccounts(includeDeleted = false): Promise<StaffAccount[]> {
  return (await call<{ accounts: StaffAccount[] }>('GET', '/staff-accounts' + (includeDeleted ? '?includeDeleted=true' : ''))).accounts;
}
export async function createAccount(input: { username: string; displayName: string; role: StaffRole } & ({ password: string } | { email: string })): Promise<StaffAccount> {
  return (await call<{ account: StaffAccount }>('POST', '/staff-accounts', input)).account;
}
export async function updateAccount(id: string, changes: { username?: string; displayName?: string; role?: StaffRole; active?: boolean; password?: string }): Promise<StaffAccount> {
  return (await call<{ account: StaffAccount }>('PATCH', `/staff-accounts/${encodeURIComponent(id)}`, changes)).account;
}
export async function deleteAccount(id: string): Promise<void> {
  await call('DELETE', `/staff-accounts/${encodeURIComponent(id)}`, { confirmDelete: true });
}
export async function setEmployeePassword(id: string, password: string): Promise<void> {
  await call('POST', `/staff-accounts/${encodeURIComponent(id)}/password`, { password });
}
