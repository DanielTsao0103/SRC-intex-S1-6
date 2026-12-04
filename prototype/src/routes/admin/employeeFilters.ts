import { staffRoleLabel, type StaffAccount, type StaffRole } from '../../data/authApi';

export type EmployeeStatus = 'current' | 'active' | 'disabled' | 'deleted' | 'all';
export type LoginPeriod = 'any' | '24h' | '7d' | '30d' | 'never';
export interface EmployeeFilters {
  search: string;
  status: EmployeeStatus;
  role: StaffRole | '';
  login: LoginPeriod;
}
const loginWindows = { '24h': 24 * 60 * 60_000, '7d': 7 * 24 * 60 * 60_000, '30d': 30 * 24 * 60 * 60_000 };

/** Combine saved account status, role and completed sign-in time without changing records. */
export function filterStaffAccounts(accounts: StaffAccount[], filters: EmployeeFilters, now = Date.now()): StaffAccount[] {
  const term = filters.search.trim().toLowerCase();
  return accounts.filter(account => {
    const deleted = Boolean(account.archivedAt);
    if (filters.status === 'current' && deleted) return false;
    if (filters.status === 'active' && (deleted || !account.active)) return false;
    if (filters.status === 'disabled' && (deleted || account.active)) return false;
    if (filters.status === 'deleted' && !deleted) return false;
    if (filters.role && account.role !== filters.role) return false;
    if (filters.login === 'never' && account.lastLoginAt !== null) return false;
    if (filters.login !== 'any' && filters.login !== 'never') {
      if (!account.lastLoginAt) return false;
      const elapsed = now - Date.parse(account.lastLoginAt);
      // Invalid or future timestamps do not establish a recent completed sign-in.
      if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed > loginWindows[filters.login]) return false;
    }
    return [account.username, account.displayName, account.email, account.role, staffRoleLabel[account.role]]
      .some(value => value?.toLowerCase().includes(term));
  });
}
