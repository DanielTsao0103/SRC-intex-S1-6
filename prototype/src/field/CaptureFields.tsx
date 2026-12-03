import { useEffect, useState } from 'react';
import { MAX_PHOTOS, type CapturedLocation, type LocalPhoto } from './capture';

function PhotoPreview({ photo }: { photo: LocalPhoto }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const next = URL.createObjectURL(photo.blob); setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [photo.blob]);
  return url ? <img className="photo-preview" src={url} alt="Attached practice photo" width={photo.width} height={photo.height} /> : null;
}

export function CaptureFields({ location, locating, onLocate, photos, processing, photoError, onPhotos, onRemove }: {
  location: CapturedLocation; locating: boolean; onLocate: () => void;
  photos: LocalPhoto[]; processing: boolean; photoError: string;
  onPhotos: (files: File[]) => void; onRemove: (id: string) => void;
}) {
  return <>
    <fieldset><legend>Location</legend>
      <p>Location is captured by your phone, with your permission. It stays in this local draft and is not published.</p>
      <p role="status">{locating ? 'Finding location…' : location.status === 'captured'
        ? `Location captured · device accuracy ±${Math.round(location.accuracy)} m · ${new Date(location.capturedAt).toLocaleString()}`
        : `Location unresolved: ${location.reason}`}</p>
      <button type="button" disabled={locating} onClick={onLocate}>{location.status === 'captured' ? 'Refresh location' : 'Retry location'}</button>
      <p>You can save an unresolved draft. GPS may be unavailable indoors or offline.</p>
    </fieldset>
    <fieldset><legend>Photos (optional)</legend>
      <p>Up to {MAX_PHOTOS} practice photos. Each is resized to at most 1280 pixels and compressed to 250 KB or less before saving. Only the compressed copy is kept here.</p>
      <label>Add photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={processing || photos.length >= MAX_PHOTOS} onChange={event => { const files = Array.from(event.currentTarget.files ?? []); event.currentTarget.value = ''; onPhotos(files); }} /></label>
      {processing && <p role="status">Preparing photos one at a time… Keep this page open.</p>}
      {photoError && <p role="alert">{photoError}</p>}
      <ul className="photos">{photos.map((photo, index) => <li key={photo.id}>
        <PhotoPreview photo={photo} /><p>Photo {index + 1} · {Math.ceil(photo.blob.size / 1000)} KB · {photo.width} × {photo.height}</p>
        <button type="button" disabled={processing} onClick={() => onRemove(photo.id)}>Remove photo {index + 1}</button>
      </li>)}</ul>
    </fieldset>
  </>;
}
