/** SR&C photos supplied by the team. Captions describe only what is visible; names, places and dates are marked as needed. */
export const servicePhotos = {
  classroom: { file: 'classroom-visit', label: 'Education', activity: 'Children in a classroom, learning together.', alt: 'Children in green uniforms seated at long desks in a classroom while adults help.', width: 1600, height: 1200 },
  business: { file: 'business-class', label: 'Job creation', activity: 'Women meeting together in a small business class.', alt: 'A group of women gathered around a table in a small business class.', width: 1600, height: 1200 },
  office: { file: 'office-team', label: 'SR&C team', activity: 'The SR&C office team, together for a photo.', alt: 'A group of men and women posing together in an office.', width: 1600, height: 1200 },
  school: { file: 'school-group', label: 'Education', activity: 'Students and adults outside a school.', alt: 'Children in green and blue uniforms posing with adults outside a school.', width: 1600, height: 1200 },
};
export function ServicePhoto({ photo, eager = false }: { photo: keyof typeof servicePhotos; eager?: boolean }) {
  const item = servicePhotos[photo];
  return <img className="service-photo" src={`${import.meta.env.BASE_URL}images/${item.file}.webp`} alt={item.alt} width={item.width} height={item.height} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
