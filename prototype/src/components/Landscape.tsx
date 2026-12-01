/** Verified Solomon Islands scenery, never evidence of SR&C's people or projects. */
export function Landscape({ image = 'island-coast', className = '', eager = false }: {
  image?: 'island-coast' | 'palm-island' | 'shoreline'; className?: string; eager?: boolean;
}) {
  return <img className={`landscape ${className}`} src={`${import.meta.env.BASE_URL}images/${image}.webp`}
    alt="" width={image === 'island-coast' ? 1800 : image === 'shoreline' ? 1600 : 667}
    height={image === 'island-coast' ? 1200 : image === 'shoreline' ? 1067 : 1000}
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />;
}
