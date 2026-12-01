type BadgeState = 'queued' | 'syncing' | 'synced' | 'failed' | 'approved' | 'rejected' | 'pending';
const cues: Record<BadgeState, string> = { queued: '…', syncing: '↻', synced: '✓', failed: '!', approved: '✓', rejected: '×', pending: '?' };
export function StatusBadge({ children, state }: { children: string; state?: BadgeState }) {
  return <span className="status-badge" data-state={state}>{state && <span aria-hidden="true">{cues[state]} </span>}{children}</span>;
}
