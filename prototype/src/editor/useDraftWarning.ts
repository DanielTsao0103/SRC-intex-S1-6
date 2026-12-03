import { useEffect } from 'react';
import { guardRoute } from '../app/router';

const websiteWarning = 'Leave and discard unsaved website changes? Cancel to keep editing.';

// Older browsers expose only history.length, with no way to tell Back from Forward.
function historyIndex(): number | undefined {
  const { navigation } = window as Window & { navigation?: { currentEntry?: { index: number } } };
  return navigation?.currentEntry?.index;
}

/** Protect unsaved work before the hash router unmounts the current staff screen. */
export function useDraftWarning(unsaved: boolean, message = websiteWarning): void {
  useEffect(() => {
    if (!unsaved) return;
    const entry = { url: window.location.href, index: historyIndex(), state: window.history.state };
    let approvedLink = '';

    function warnOnReload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = '';
    }
    function confirmExit(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#/"]');
      if (!link || link.target === '_blank' || link.hash === window.location.hash) return;
      if (window.confirm(message)) approvedLink = link.href;
      else event.preventDefault();
    }
    function confirmHistory(event: HashChangeEvent): boolean {
      // The browser has already changed the URL. Stop the router only on cancellation.
      if (event.oldURL !== entry.url || event.newURL === approvedLink || window.confirm(message)) return true;
      const index = historyIndex();
      if (entry.index !== undefined && index !== undefined && entry.index !== index) {
        // Return to the actual entry, preserving both directions and the selected editor page.
        window.history.go(entry.index - index);
      } else {
        // Without an index we can safely restore the editor URL but cannot retain Forward.
        window.history.pushState(entry.state, '', entry.url);
      }
      return false;
    }
    const removeGuard = guardRoute(confirmHistory);
    window.addEventListener('beforeunload', warnOnReload);
    window.addEventListener('click', confirmExit);
    return () => {
      window.removeEventListener('beforeunload', warnOnReload);
      window.removeEventListener('click', confirmExit);
      removeGuard();
    };
  }, [unsaved, message]);
}
