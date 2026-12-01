/** Archival service examples, explicitly separate from SR&C project evidence. */
export const servicePhotos = {
  cambodia: { file: 'service-cambodia', country: 'Cambodia', year: '2010', person: 'Georgia Ferris', activity: 'Sharing games and time with a community in Sihanoukville.', credit: 'Eddie Harrison / U.S. Navy', width: 1600, height: 987, alt: 'Georgia Ferris of Latter-day Saint Charities plays a circle game with smiling children and adults in Cambodia.', source: 'https://commons.wikimedia.org/wiki/File:US_Navy_100623-N-4044H-075_Georgia_Ferris,_a_member_of_Latter-day_Saint_Charities,_plays_a_game_with_children_and_adults_during_a_community_service_event_at_the_Enfants_du_Cambodge_orphanage_in_Sihanoukville,_Cambodia.jpg' },
  ecuador: { file: 'service-ecuador', country: 'Ecuador', year: '2011', person: 'Kristen Lee', activity: 'Teaching a practical lesson in dental hygiene in Pacoche.', credit: 'Brian A. Goyak / U.S. Navy', width: 1600, height: 1143, alt: 'Latter-day Saint Charities volunteer Kristen Lee demonstrates toothbrushing to students in an Ecuador classroom.', source: 'https://commons.wikimedia.org/wiki/File:Flickr_-_Official_U.S._Navy_Imagery_-_Volunteer_shows_students_in_Ecuador_how_to_brush_their_teeth_properly_during_a_Continuing_Promise_2011_community_service_project.jpg' },
};
export function ServicePhoto({ photo, eager = false }: { photo: keyof typeof servicePhotos; eager?: boolean }) {
  const item = servicePhotos[photo];
  return <img className="service-photo" src={`${import.meta.env.BASE_URL}images/${item.file}.webp`} alt={item.alt} width={item.width} height={item.height} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
