import { useEffect } from 'react';

/** The hosted editor releases private drafts on exit, including edits on other pages. */
export function useDraftWarning(unsaved: boolean): void {
  useEffect(() => {
    if (!unsaved) return;
    function warnOnReload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = '';
    }
    // Hash links change views without triggering beforeunload.
    function confirmExit(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#/"]');
      if (!link || link.target === '_blank' || link.hash === window.location.hash) return;
      if (!window.confirm('Leave and discard unsaved website changes? Cancel to keep editing.')) event.preventDefault();
    }
    window.addEventListener('beforeunload', warnOnReload);
    window.addEventListener('click', confirmExit);
    return () => {
      window.removeEventListener('beforeunload', warnOnReload);
      window.removeEventListener('click', confirmExit);
    };
  }, [unsaved]);
}
