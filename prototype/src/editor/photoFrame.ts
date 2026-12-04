import { isUploadId, media, type SectionData } from './model';
import { bounded, type ElementLayout } from './elementLayout';

export interface FramedPhoto {
  id: string;
  aspect: number;
  x: number;
  y: number;
  /** Percent of the original photo visible in the current frame. */
  width: number;
  height: number;
}

/** Only measure decoded, registered assets. Never reuse a DOM URL for the picker. */
export function measurePhoto(image: HTMLImageElement, style: CSSStyleDeclaration): FramedPhoto | undefined {
  const id = image.dataset.photoKey;
  if (
    !id || (!isUploadId(id) && !media.some(item => item.id === id)) ||
    !image.dataset.editId ||
    style.objectFit !== 'cover' ||
    !image.complete ||
    !image.naturalWidth ||
    !image.naturalHeight ||
    !image.clientWidth ||
    !image.clientHeight
  )
    return;
  const position = /^(\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/.exec(style.objectPosition);
  if (!position) return;
  // A cover frame shows one complete axis. The other is clipped in proportion
  // to the difference between the frame and the original image aspect ratios.
  const ratio = image.clientWidth / image.clientHeight / (image.naturalWidth / image.naturalHeight);
  return {
    id,
    aspect: image.naturalWidth / image.naturalHeight,
    // WebKit serializes some percentages with extra floating point digits.
    x: bounded('focalX', Number(position[1])),
    y: bounded('focalY', Number(position[2])),
    width: 100 * Math.min(1, ratio),
    height: 100 * Math.min(1, 1 / ratio),
  };
}

export function clearFocus(style: ElementLayout): ElementLayout {
  const next = { ...style };
  delete next.focalX;
  delete next.focalY;
  delete next.zoom;
  return next;
}

/** A new subject starts from its template framing. Undo restores all sizes and the previous asset together. */
export function replacePhoto(section: SectionData, image?: string, slot = 'field-image'): Partial<SectionData> {
  const pictures = { ...section.pictures };
  if (image) pictures[slot] = image;
  else delete pictures[slot];
  const patch = slot === 'field-image' ? { image } : { pictures: Object.keys(pictures).length ? pictures : undefined };
  const elements = { ...section.elements };
  const photo = elements[slot];
  if (!photo?.layout) return patch;
  const next = { ...photo };
  next.layout = Object.fromEntries(
    Object.entries(photo.layout)
      .map(([size, style]) => [size, clearFocus(style)] as const)
      .filter(([, style]) => Object.keys(style).length),
  );
  if (!Object.keys(next.layout).length) delete next.layout;
  if (Object.keys(next).length) elements[slot] = next;
  else delete elements[slot];
  return { ...patch, elements: Object.keys(elements).length ? elements : undefined };
}
