import type { SectionData } from './model';
import type { ElementLayout } from './elementLayout';

export function clearFocus(style: ElementLayout): ElementLayout {
  const next = { ...style };
  delete next.focalX;
  delete next.focalY;
  return next;
}

/** A new subject starts from its template framing. Undo restores all sizes and the previous asset together. */
export function replacePhoto(section: SectionData, image?: string): Partial<SectionData> {
  const elements = { ...section.elements };
  const photo = elements['field-image'];
  if (!photo?.layout) return { image };
  const next = { ...photo };
  next.layout = Object.fromEntries(
    Object.entries(photo.layout)
      .map(([size, style]) => [size, clearFocus(style)] as const)
      .filter(([, style]) => Object.keys(style).length),
  );
  if (!Object.keys(next.layout).length) delete next.layout;
  if (Object.keys(next).length) elements['field-image'] = next;
  else delete elements['field-image'];
  return { image, elements: Object.keys(elements).length ? elements : undefined };
}
