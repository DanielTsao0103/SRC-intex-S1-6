import { createContext, useContext } from 'react';
import { useMediaLibrary } from '../editor/ImageLibrary';
import type { ImageMetadata, SiteSettings } from '../editor/model';
import { SectionContext } from '../editor/PageComposer';

/** The layout chooses the draft or published settings once for all shared marks. */
export const SitePictures = createContext<SiteSettings['pictures']>(undefined);

/** Read within the composer so duplicated sections can choose different photos. */
export function useSectionPictures() {
  const section = useContext(SectionContext);
  const { resolve } = useMediaLibrary();
  return (slot: string) => resolve(section?.pictures?.[slot]);
}

export type Picture = (ImageMetadata & { src: string }) | undefined;

export function pictureProps(slot: string, label: string, picture: Picture, file: string, alt = '') {
  return {
    'data-edit-id': slot,
    'data-edit-kind': 'image',
    'data-image-label': label,
    'data-photo-key': picture?.id ?? file,
    src: picture?.src ?? `${import.meta.env.BASE_URL}images/${file}.webp`,
    alt: picture?.alt ?? alt,
  };
}

export function pictureCredit(picture: NonNullable<Picture>) {
  return [picture.place, picture.credit, picture.context].filter(Boolean).join(' · ');
}
