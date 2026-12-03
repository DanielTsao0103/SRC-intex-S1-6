import { useRef, useState } from 'react';
import { AuthError } from '../data/authApi';
import { confirmPublication } from './hosted';
import type { PageDocument, SiteSettings } from './model';

type Operation = 'save' | 'publish' | 'check';

/** A publish can commit even if the visitor check fails. Keep that distinction
 * when switching pages, and only read the public site when the author retries. */
export function useEditorDelivery(id: string, published: PageDocument | SiteSettings | null) {
  const [operation, setOperation] = useState<Operation | null>(null);
  const [issues, setIssues] = useState<ReadonlyMap<string, 'check' | 'reload'>>(new Map());
  const inFlight = useRef(false);

  async function run(action: Operation, request: () => Promise<void>): Promise<void> {
    if (inFlight.current) throw new AuthError('busy', 409);
    inFlight.current = true;
    setOperation(action);
    try {
      await request();
      if (action !== 'save') {
        setIssues(previous => {
          if (!previous.has(id)) return previous;
          const next = new Map(previous);
          next.delete(id);
          return next;
        });
      }
    } catch (error) {
      if (error instanceof AuthError && (error.code === 'published_unconfirmed' || error.code === 'publish_unknown')) {
        // With no publish receipt, the local published document may still be the old one.
        const recovery = error.code === 'publish_unknown' ? 'reload' : 'check';
        setIssues(previous => new Map(previous).set(id, recovery));
      }
      throw error;
    } finally {
      inFlight.current = false;
      setOperation(null);
    }
  }

  return {
    busy: operation !== null,
    pending: operation === 'save' ? 'Saving draft…' : operation === 'publish' ? 'Publishing…' :
      operation === 'check' ? 'Checking live site…' : '',
    unconfirmed: issues.has(id),
    reloadRequired: issues.get(id) === 'reload',
    write: (publish: boolean, request: () => Promise<void>) => run(publish ? 'publish' : 'save', request),
    recheck: () => run('check', () => confirmPublication(id, published)),
  };
}
