import { useEffect } from 'react';
import { guardRoute, navigate } from '../app/router';

const websiteWarning = 'Leave and discard unsaved website changes? Cancel to keep editing.';
const dirtyForms = new Set<{ message: string }>();
let stopWatching: (() => void) | undefined;
let confirmedDestination = '';

/** The publish dialog already confirmed what happens to drafts when leaving. */
export function goToPublishedHome(): void {
  if (stopWatching) confirmedDestination = new URL('#/', window.location.href).href;
  navigate('/');
}

function confirmExit(): boolean {
  const message = dirtyForms.size === 1 ? [...dirtyForms][0].message
    : 'Leave and discard all unsaved changes on this screen? Cancel to keep editing.';
  return window.confirm(message);
}

/** Signing out clears the current workspace before its URL changes. Check first. */
export function confirmDraftSignOut(): boolean {
  return !dirtyForms.size || window.confirm('Sign out and discard unsaved changes? Cancel to keep editing.');
}

// Older browsers expose only history.length, with no way to tell Back from Forward.
function historyIndex(): number | undefined {
  const { navigation } = window as Window & { navigation?: { currentEntry?: { index: number } } };
  return navigation?.currentEntry?.index;
}

function watchExits(): () => void {
  const entry = { url: window.location.href, index: historyIndex(), state: window.history.state };
  let approvedLink = '';

  function warnOnReload(event: BeforeUnloadEvent) {
    event.preventDefault();
    event.returnValue = '';
  }
  function confirmLink(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#/"]');
    if (!link || link.target === '_blank' || link.hash === window.location.hash) return;
    if (confirmExit()) approvedLink = link.href;
    else event.preventDefault();
  }
  function confirmHistory(event: HashChangeEvent): boolean {
    // The browser has already changed the URL. Stop the router only on cancellation.
    const confirmed = event.newURL === confirmedDestination;
    confirmedDestination = '';
    if (confirmed || event.oldURL !== entry.url || event.newURL === approvedLink || confirmExit()) return true;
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
  window.addEventListener('click', confirmLink);
  return () => {
    confirmedDestination = '';
    window.removeEventListener('beforeunload', warnOnReload);
    window.removeEventListener('click', confirmLink);
    removeGuard();
  };
}

/** Share one exit prompt across the dirty forms on the current screen. */
export function useDraftWarning(unsaved: boolean, message = websiteWarning): void {
  useEffect(() => {
    if (!unsaved) return;
    const form = { message };
    dirtyForms.add(form);
    stopWatching ??= watchExits();
    return () => {
      dirtyForms.delete(form);
      if (!dirtyForms.size) {
        stopWatching?.();
        stopWatching = undefined;
      }
    };
  }, [unsaved, message]);
}
