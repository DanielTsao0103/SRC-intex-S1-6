import { ImagePicker, useMediaLibrary } from './ImageLibrary';
import { type SectionData } from './model';

interface Props {
  section: SectionData;
  images?: string[];
  canKeep: boolean;
  disabled: boolean;
  apply: (image?: string) => void;
}

/** Keep the photographer and location attached to each choice, including on mobile. */
export function PhotoReview({ section, images, disabled, apply, canKeep }: Props) {
  const { resolve } = useMediaLibrary();
  const framed = Object.values(section.elements?.['field-image']?.layout ?? {}).some(
    (style) => style.focalX !== undefined,
  );
  const current = resolve(section.image);
  return (
    <div className="photo-review">
      {current && (
        <p>
          {current.name} · {current.credit}
        </p>
      )}
      {!!images && !!current && !images.includes(current.id) && (
        <p className="photo-warning">
          {canKeep
            ? 'Keep this photo in a private draft or choose a reviewed replacement to publish.'
            : 'Choose a reviewed replacement before saving.'}
        </p>
      )}
      {framed && <p>Changing the photo resets framing for all sizes. Undo restores both.</p>}
      <ImagePicker label={section.name} kind="photo" inline value={section.image} disabled={disabled} onChange={apply} />
      {!section.fields.includes('image') && section.image && (
        <button className="button-secondary" disabled={disabled} onClick={() => apply()}>
          Use original artwork
        </button>
      )}
      <a href={import.meta.env.BASE_URL + 'images/credits.txt'} target="_blank" rel="noreferrer">
        Photo sources ↗
      </a>
    </div>
  );
}
