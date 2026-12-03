import { DeferredPhoto } from './DeferredPhoto';

/** Verified Solomon Islands scenery, never evidence of SR&C's people or projects. */
export function Landscape({ image = 'island-coast', className = '', eager = false, editable = false }: {
  image?: 'island-coast' | 'palm-island' | 'shoreline' | 'education-kids' | 'water-tank-workers' | 'field-officers'; className?: string; eager?: boolean; editable?: boolean;
}) {
  const Photo = eager ? 'img' : DeferredPhoto;
  return <Photo data-edit-id={editable ? 'field-image' : undefined} data-edit-kind={editable ? 'image' : undefined} data-photo-key={editable ? image : undefined}
    className={`landscape ${className}`} src={`${import.meta.env.BASE_URL}images/${image}.webp`}
    alt="" width={image === 'island-coast' ? 1800 : image === 'shoreline' ? 1600 : image === 'education-kids' ? 1000 : image === 'palm-island' ? 667 : 1000}
    height={image === 'island-coast' ? 1200 : image === 'shoreline' ? 1067 : image === 'education-kids' ? 750 : image === 'palm-island' ? 1000 : 1333}
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />;
}
