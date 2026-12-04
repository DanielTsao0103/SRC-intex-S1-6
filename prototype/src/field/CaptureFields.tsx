import { useEffect, useState } from 'react';
import { MAX_PHOTOS, type CapturedLocation, type LocalPhoto } from './capture';

function PhotoPreview({ photo }: { photo: LocalPhoto }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const next = URL.createObjectURL(photo.blob); setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [photo.blob]);
  return url ? <img className="photo-preview" src={url} alt="Attached photo" width={photo.width} height={photo.height} /> : null;
}

export function CaptureFields({ location, locating, retrying, locationWarning, onLocate, photos, processing, photoError, onPhotos, onRemove }: {
  location: CapturedLocation; locating: boolean; retrying?: boolean; locationWarning?: string; onLocate: () => void;
  photos: LocalPhoto[]; processing: boolean; photoError: string;
  onPhotos: (files: File[]) => void; onRemove: (id: string) => void;
}) {
  return <>
    <fieldset id="entry-location" tabIndex={-1}>
      <legend>Location (required)</legend>
      <p>Your device finds your location automatically. It stays private.</p>
      <div role="status" aria-atomic="true">
        {locating ? <p className="field-feedback waiting">
          {retrying ? 'Trying again with standard accuracy…' : 'Finding location… Allow access if prompted.'}
        </p> : location.status === 'captured' ? <>
          <p className="field-feedback success">
            Location captured · device accuracy ±{Math.ceil(location.accuracy)} m · {new Date(location.capturedAt).toLocaleString()}
          </p>
          {locationWarning && <p className="field-feedback attention">{locationWarning}</p>}
        </> : <p className="field-feedback attention">{location.reason}</p>}
      </div>
      {!locating && <button type="button" onClick={onLocate}>
        {location.status === 'captured' ? 'Refresh location' : 'Retry location'}
      </button>}
      {location.status !== 'captured' && <p>Save a draft now or retry at the visit site before sending.</p>}
      {(!locating && (location.status !== 'captured' || locationWarning)) && <details>
        <summary>How to allow location</summary>
        <ol>
          <li>Turn on Location Services in your device settings and allow your browser to use it.</li>
          <li>Open site settings beside the address bar and allow Location for this site.</li>
          <li>Return here and tap Retry location or Refresh location. If needed, try outdoors.</li>
        </ol>
      </details>}
    </fieldset>
    <fieldset><legend>Photos (optional)</legend>
      <p>Up to {MAX_PHOTOS} photos. Each is resized to at most 1280 pixels and compressed to 250 KB or less before saving. Only the compressed copy is kept here.</p>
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
