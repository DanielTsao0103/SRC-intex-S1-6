/** Local capture defaults, pending agreement with the backend/media owner. */
export const MAX_PHOTOS = 4;
export const MAX_PHOTO_BYTES = 250_000;
export interface LocalPhoto {
  id: string; blob: Blob; width: number; height: number; originalBytes: number;
}
export type CapturedLocation =
  | { status: 'unresolved'; reason: string }
  | { status: 'captured'; latitude: number; longitude: number; accuracy: number; capturedAt: string };
export interface ConsentEvidence {
  personId: string; giver: string; date: string; scope: string; guardian: string;
}

export function consentIssues(people: { id: string; person: string; consent: boolean; minor: boolean; guardianConsent: boolean }[], evidence: ConsentEvidence[], peopleComplete: boolean, today: string): string[] {
  const issues: string[] = [];
  if (!peopleComplete) issues.push('Confirm that every depicted person has been listed, or that no people are depicted.');
  for (const [index, person] of people.entries()) {
    // An untouched placeholder is allowed only when the recorder confirms no people.
    const item = evidence.find(entry => entry.personId === person.id);
    if (!person.person.trim() && !person.consent && !person.minor && !item) continue;
    if (!person.person.trim()) issues.push(`Add a name for person ${index + 1}.`);
    if (!person.consent) issues.push(`Record consent for person ${index + 1}.`);
    if (!item?.giver.trim() || !item.scope.trim()) issues.push(`Record the consent giver and scope for person ${index + 1}.`);
    const date = item?.date ?? '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date || date > today) issues.push(`Record a valid consent date for person ${index + 1}.`);
    if (person.minor && (!person.guardianConsent || !item?.guardian.trim())) issues.push(`Record guardian name and consent for child ${index + 1}.`);
  }
  return issues;
}

export function captureLocation(): Promise<CapturedLocation> {
  return new Promise(resolve => {
    if (!navigator.geolocation) {
      resolve({ status: 'unresolved', reason: 'Location is unavailable in this browser. Use HTTPS and retry on your phone.' }); return;
    }
    navigator.geolocation.getCurrentPosition(position => {
      const { latitude, longitude, accuracy } = position.coords;
      if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180 || !Number.isFinite(accuracy) || accuracy < 0 || !Number.isFinite(new Date(position.timestamp).getTime())) {
        resolve({ status: 'unresolved', reason: 'The device returned an invalid location. Retry outdoors.' }); return;
      }
      resolve({ status: 'captured', latitude, longitude, accuracy, capturedAt: new Date(position.timestamp).toISOString() });
    }, error => resolve({ status: 'unresolved', reason: error.code === 1
      ? 'Location permission was denied. Allow location in browser settings, then retry.'
      : error.code === 3 ? 'Location timed out. Move outdoors and retry; your draft can still be saved.'
      : 'Your phone could not find its location. Retry outdoors; your draft can still be saved.' }),
    { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 });
  });
}

/** Re-encode pixels instead of retaining the original file or its embedded metadata. */
export async function compressPhoto(file: File): Promise<LocalPhoto> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a JPEG, PNG or WebP photo.');
  if (!file.size || file.size > 12_000_000) throw new Error('Choose a photo smaller than 12 MB.');
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw new Error('This photo could not be opened. Choose another image.'); });
  try {
    if (!image.width || !image.height || image.width * image.height > 24_000_000) throw new Error('Choose a photo with at most 24 megapixels.');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo processing is unavailable. Your existing draft is unchanged.');
    let edge = Math.min(1280, Math.max(image.width, image.height));
    for (let attempt = 0; attempt < 5; attempt++, edge = Math.floor(edge * .75)) {
      const scale = Math.min(1, edge / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error('Photo compression failed. Please retry.')), 'image/jpeg', .75));
      if (blob.type === 'image/jpeg' && blob.size > 0 && blob.size <= MAX_PHOTO_BYTES) {
        return { id: crypto.randomUUID(), blob, width: canvas.width, height: canvas.height, originalBytes: file.size };
      }
    }
    throw new Error('This photo could not fit the 250 KB limit. Choose a smaller or simpler image.');
  } finally { image.close(); }
}
