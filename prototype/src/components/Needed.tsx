import type { ReactNode } from 'react';

/** Marker text the team searches for. Missing facts are now left out of public pages instead of flagged. */
export const NEEDED = 'ADDITIONAL INFO NEEDED';
export function Needed(_: { children?: ReactNode }) { return null; }
export function Marked({ text }: { text: string }) { return <>{text.split(NEEDED)[0]}</>; }
