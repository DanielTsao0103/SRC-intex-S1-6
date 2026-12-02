import type { ReactNode } from 'react';

/** Exact marker the team searches for to find content the client has not supplied yet. */
export const NEEDED = 'ADDITIONAL INFO NEEDED';

/** Highlighted marker for a missing fact. Add a short note saying what is missing. */
export function Needed({ children }: { children?: ReactNode }) {
  return <><mark className="needed">{NEEDED}</mark>{children ? <> {children}</> : null}</>;
}

/** Turns any plain string containing the marker into text with the marker highlighted. */
export function Marked({ text }: { text: string }) {
  const parts = text.split(NEEDED);
  return <>{parts.map((part, i) => <span key={i}>{part}{i < parts.length - 1 && <mark className="needed">{NEEDED}</mark>}</span>)}</>;
}
