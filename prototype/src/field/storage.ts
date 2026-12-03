import type { FieldDraft } from '../fixtures/field';
import type { CapturedLocation, ConsentEvidence, LocalPhoto } from './capture';

export interface LocalRecord {
  id: string;
  schemaVersion: 1;
  savedAt: string;
  status: 'local-draft' | 'queued';
  data: FieldDraft;
  training?: { staffId: string; projectId: string };
  // Optional additive fields preserve existing v1 text-only drafts without a destructive migration.
  location?: CapturedLocation;
  photos?: LocalPhoto[];
  consentEvidence?: ConsentEvidence[];
  peopleComplete?: boolean;
  queuedAt?: string;
  localVersion?: string;
  conflictOf?: string;
  trashedAt?: string;
}

/** Reversible metadata update; photos stay in the same record and stale actions fail. */
export async function setRecordTrashed(id: string, expectedVersion: string, trashed: boolean): Promise<LocalRecord> {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('records', 'readwrite'); const store = tx.objectStore('records');
      let result: LocalRecord; let failure: Error | undefined;
      tx.oncomplete = () => resolve(result);
      tx.onabort = tx.onerror = () => reject(failure ?? tx.error ?? new Error('Could not update Trash.'));
      const request = store.get(id);
      request.onsuccess = () => {
        try {
          const current = request.result as LocalRecord | undefined;
          if (!current || (current.localVersion ?? current.savedAt) !== expectedVersion) throw new Error('This entry changed in another tab. Reopen the app before updating Trash.');
          result = { ...current, trashedAt: trashed ? new Date().toISOString() : undefined, status: 'local-draft', queuedAt: undefined, localVersion: crypto.randomUUID() };
          store.put(result);
        } catch (error) { failure = error instanceof Error ? error : new Error('Could not update Trash.'); tx.abort(); }
      };
    });
  } finally { db.close(); }
}

/** Local optimistic concurrency; this is not a replacement for server version checks. */
export async function saveVersionedRecord(record: LocalRecord, expectedVersion: string | null): Promise<{ record: LocalRecord; otherVersion?: LocalRecord }> {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('records', 'readwrite');
      const store = tx.objectStore('records');
      let result: { record: LocalRecord; otherVersion?: LocalRecord };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error ?? new Error('The save was interrupted.'));
      tx.onerror = () => reject(tx.error ?? new Error('Device storage is unavailable.'));
      const request = store.get(record.id);
      request.onsuccess = () => {
        try {
          const current = request.result as LocalRecord | undefined;
          const currentVersion = current ? current.localVersion ?? current.savedAt : null;
          const captureKey = (item: LocalRecord) => JSON.stringify({ data: item.data, location: item.location, evidence: item.consentEvidence, peopleComplete: item.peopleComplete,
            photos: item.photos?.map(photo => [photo.id, photo.blob.type, photo.blob.size, photo.width, photo.height]) });
          // Two tabs can stage the same immutable local capture. Treat that as one
          // operation, not as competing edits; actual server idempotency is separate.
          if (currentVersion !== expectedVersion && current?.status === 'queued' && record.status === 'queued' && !current.conflictOf && !record.conflictOf && captureKey(current) === captureKey(record)) {
            result = { record: current }; return;
          }
          const next = { ...record, localVersion: crypto.randomUUID() };
          if (currentVersion !== expectedVersion) {
            // Persist the incoming alternative in the same transaction. Never overwrite
            // newer data or leave the only copy of the losing version in React memory.
            next.id = crypto.randomUUID(); next.status = 'local-draft'; next.queuedAt = undefined;
            next.conflictOf = current?.id ?? record.id;
            result = { record: next, otherVersion: current };
          } else result = { record: next };
          store.put(next);
        } catch { tx.abort(); }
      };
    });
  } finally { db.close(); }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let blocked = false;
    const request = indexedDB.open('src-field-local', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('records', { keyPath: 'id' });
    request.onerror = () => reject(request.error);
    request.onblocked = () => { blocked = true; reject(new Error('Close other field app tabs and try again.')); };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}

export async function readRecords(): Promise<LocalRecord[]> {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('records', 'readonly');
      const request = tx.objectStore('records').getAll();
      tx.oncomplete = () => resolve((request.result as LocalRecord[]).sort((a, b) => b.savedAt.localeCompare(a.savedAt)));
      tx.onabort = () => reject(tx.error ?? new Error('Unable to read saved records.'));
      tx.onerror = () => reject(tx.error ?? new Error('Unable to read saved records.'));
    });
  } finally { db.close(); }
}
