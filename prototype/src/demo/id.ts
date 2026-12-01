/** Session-only identifiers also work on plain HTTP phone previews. Not security tokens. */
export function createDemoId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
