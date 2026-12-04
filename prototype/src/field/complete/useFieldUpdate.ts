import {useEffect, useState} from 'react';

// Switching the cached shell is independent of reloading a tab. An editor,
// sign-in flow or pending write must keep its current document.
export function useFieldUpdate(canReload: boolean) {
  const [pending, setPending] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const workers = navigator.serviceWorker;
    let previous = workers.controller;
    const changed = () => {
      if (previous && workers.controller && previous !== workers.controller) setPending(true);
      previous = workers.controller;
    };
    let lastCheck = 0;
    const check = () => {
      if (!navigator.onLine || document.hidden || Date.now() - lastCheck < 60000) return;
      lastCheck = Date.now();
      void workers.getRegistration().then(reg => {
        if (reg?.active && !reg.installing) return reg.update();
      }).catch(() => { lastCheck = 0; }); // A weak signal must not block offline work.
    };
    const reconnect = () => { lastCheck = 0; check(); };
    workers.addEventListener('controllerchange', changed);
    window.addEventListener('online', reconnect);
    document.addEventListener('visibilitychange', check);
    const timer = window.setInterval(check, 30 * 60 * 1000);
    // The normal registration checks for a new script at launch.
    return () => {
      workers.removeEventListener('controllerchange', changed);
      window.removeEventListener('online', reconnect);
      document.removeEventListener('visibilitychange', check);
      window.clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    if (!pending || !canReload) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden && navigator.onLine) window.location.reload();
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [pending, canReload]);
  return pending;
}
