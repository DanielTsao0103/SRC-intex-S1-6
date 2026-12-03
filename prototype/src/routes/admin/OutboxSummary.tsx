import { useEffect, useState } from 'react';
import { liveInquiryApi, type OutboxGroup } from '../../data/inquiryApi';
import { Panel, timestamp } from './shared';

const labels: Record<OutboxGroup['status'], string> = {
  failed: 'Failed', unknown: 'Outcome uncertain', queued: 'Queued', dispatching: 'Dispatch started',
  suppressed: 'Suppressed', accepted: 'Accepted by provider', sent: 'Marked sent',
  delivered: 'Delivered', captured: 'Test capture only',
};

/** Keep outbox failures independent of the manual follow-up queues. */
export function OutboxSummary() {
  const [groups, setGroups] = useState<OutboxGroup[] | 'loading' | 'failed'>('loading');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    liveInquiryApi().outboxSummary(controller.signal).then(({ data }) => {
      if (!controller.signal.aborted) setGroups(data);
    }).catch(() => {
      if (!controller.signal.aborted) setGroups('failed');
    });
    return () => controller.abort();
  }, [refresh]);

  return <Panel title="Email outbox">
    <div className="inquiry-summary-controls outbox-controls">
      <p role="status">{groups === 'loading' ? 'Checking the outbox…'
        : groups === 'failed' ? 'Outbox counts are unavailable. You can still use the queues above.'
        : groups.length === 0 ? 'No email records in the outbox.'
        : 'Counts by current status. Only “Delivered” confirms delivery.'}</p>
      <button type="button" className="button-secondary" disabled={groups === 'loading'} onClick={() => {
        setGroups('loading');
        setRefresh(previous => previous + 1);
      }}>{groups === 'failed' ? 'Retry outbox' : 'Refresh outbox'}</button>
    </div>
    {Array.isArray(groups) && groups.length > 0 && <ul className="outbox-states">
      {groups.map(({ status, count, latestCreatedAt }) => <li key={status}>
        <strong>{labels[status]} · {count}</strong>
        <span>Newest entry <time dateTime={latestCreatedAt}>{timestamp(latestCreatedAt)}</time></span>
      </li>)}
    </ul>}
  </Panel>;
}
