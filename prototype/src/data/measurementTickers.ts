import { useEffect, useState } from 'react';
import { requestJson } from './authApi';

export function useTickerSnapshot<T>(path: string, interval: number, enabled = true, retainLast = false) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const result = await requestJson<{ data: T }>('GET', path, undefined, controller.signal);
        if (!controller.signal.aborted) {
          setData(result.data);
          setFailed(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          if (!retainLast) setData(null);
          setFailed(true);
        }
      } finally {
        pending = false;
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, interval);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [path, interval, enabled, attempt, retainLast]);

  function retry() {
    setFailed(false);
    setAttempt(value => value + 1);
  }

  return { data, failed, retry };
}
