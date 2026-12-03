import { useEffect, useState } from 'react';
export interface Route { path: string; query: URLSearchParams; key: string; source: string }
export function readRoute(): Route {
  const key = window.location.hash.slice(1) || '/';
  const [path, query = ''] = key.split('?');
  return { path, query: new URLSearchParams(query), key, source: "Direct entry" };
}
type RouteGuard = (event: HashChangeEvent) => boolean;
const guards = new Set<RouteGuard>();

/** Ask mounted staff forms before changing screens, including on browser history traversal. */
export function guardRoute(guard: RouteGuard): () => void {
  guards.add(guard);
  return () => { guards.delete(guard); };
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute);
  useEffect(() => {
    const update = (event: HashChangeEvent): void => {
      for (const guard of guards) if (!guard(event)) return;
      const next = readRoute();
      // Source comes from observed navigation, never an untrusted query parameter.
      setRoute(previous => ({ ...next, source: next.path === '/inquiry' && !previous.path.startsWith('/inquiry') ? `#${previous.path}` : previous.source }));
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return route;
}
export function navigate(path: string): void { window.location.hash = path; }
