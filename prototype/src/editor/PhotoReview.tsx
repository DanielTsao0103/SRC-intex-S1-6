import { media, type SectionData } from './model';

interface Props {
  section: SectionData;
  images?: string[];
  canKeep: boolean;
  disabled: boolean;
  apply: (image?: string) => void;
}

/** Keep the photographer and location attached to each choice, including on mobile. */
export function PhotoReview({ section, images, disabled, apply, canKeep }: Props) {
  const options = media.filter((item) => !images || images.includes(item.id));
  const framed = Object.values(section.elements?.['field-image']?.layout ?? {}).some(
    (style) => style.focalX !== undefined,
  );
  const current = media.find((item) => item.id === section.image);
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
      <div className="media-grid">
        {options.map((asset) => (
          <button
            key={asset.id}
            type="button"
            aria-pressed={section.image === asset.id}
            disabled={disabled}
            aria-label={'Use ' + asset.name}
            onClick={() => apply(asset.id)}
          >
            <img src={import.meta.env.BASE_URL + 'images/' + asset.id + '.webp'} alt="" loading="lazy" />
            <span>{asset.name}</span>
          </button>
        ))}
      </div>
      {!options.length && <p>No reviewed photos are available yet.</p>}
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
