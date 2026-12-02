/** SAMPLE DATA ONLY. Illustrative entries for the prototype impact map. None of these are real SR&C projects or counts. */
export type ImpactCategory = 'Education' | 'Water and sanitation' | 'Homes and food' | 'Jobs and business';
export type ImpactStatus = 'Active' | 'Complete' | 'Planned';
export interface ImpactEntry { id: string; name: string; place: string; province: string; lat: number; lon: number; category: ImpactCategory; status: ImpactStatus; people: number; since: number; note: string }
export const categoryColors: Record<ImpactCategory, string> = { 'Education': '#4e79a7', 'Water and sanitation': '#76b7b2', 'Homes and food': '#f28e2b', 'Jobs and business': '#59a14f' };
export const impactSample: ImpactEntry[] = [
  { id: 's1', name: 'School fee support', place: 'Honiara', province: 'Guadalcanal', lat: -9.43, lon: 159.95, category: 'Education', status: 'Active', people: 42, since: 2025, note: 'Tuition from nursery to Form 7.' },
  { id: 's2', name: 'Uniforms and books', place: 'Gizo', province: 'Western', lat: -8.10, lon: 156.84, category: 'Education', status: 'Active', people: 65, since: 2025, note: 'Uniforms and books at the start of term.' },
  { id: 's3', name: 'Form 7 completion', place: 'Auki', province: 'Malaita', lat: -8.77, lon: 160.70, category: 'Education', status: 'Active', people: 18, since: 2026, note: 'Fees and mentoring for the final year.' },
  { id: 's4', name: 'Village school repairs', place: 'Buala', province: 'Isabel', lat: -8.14, lon: 159.59, category: 'Education', status: 'Complete', people: 120, since: 2025, note: 'Classroom roof and desks, built by a local crew.' },
  { id: 's5', name: 'Water tank and taps', place: 'Munda', province: 'Western', lat: -8.32, lon: 157.26, category: 'Water and sanitation', status: 'Complete', people: 90, since: 2025, note: 'Rainwater tank, taps and a sink.' },
  { id: 's6', name: 'Toilets and showers', place: 'Tulagi', province: 'Central', lat: -9.10, lon: 160.15, category: 'Water and sanitation', status: 'Complete', people: 70, since: 2025, note: 'Shared toilets, showers and sinks.' },
  { id: 's7', name: 'Village water station', place: 'Kirakira', province: 'Makira-Ulawa', lat: -10.45, lon: 161.92, category: 'Water and sanitation', status: 'Active', people: 55, since: 2026, note: 'Water tank and hand-washing station.' },
  { id: 's8', name: 'Water station cluster', place: 'Taro', province: 'Choiseul', lat: -6.70, lon: 156.40, category: 'Water and sanitation', status: 'Planned', people: 80, since: 2026, note: 'Planned stations for several villages.' },
  { id: 's9', name: 'Home repair crew', place: 'Honiara', province: 'Guadalcanal', lat: -9.52, lon: 160.14, category: 'Homes and food', status: 'Active', people: 36, since: 2025, note: 'Roof and floor repairs for vulnerable families.' },
  { id: 's10', name: 'Food support', place: 'Auki', province: 'Malaita', lat: -8.90, lon: 160.84, category: 'Homes and food', status: 'Active', people: 48, since: 2026, note: 'Food packages for families with no income.' },
  { id: 's11', name: 'Home repairs', place: 'Gizo', province: 'Western', lat: -7.98, lon: 156.68, category: 'Homes and food', status: 'Complete', people: 22, since: 2025, note: 'Repairs after storm damage.' },
  { id: 's12', name: 'Cafe and shave ice shop', place: 'Honiara', province: 'Guadalcanal', lat: -9.38, lon: 159.82, category: 'Jobs and business', status: 'Planned', people: 8, since: 2026, note: 'Planned SR&C-owned business.' },
  { id: 's13', name: 'Farming and gardens', place: 'Seghe', province: 'Western', lat: -8.57, lon: 157.87, category: 'Jobs and business', status: 'Planned', people: 14, since: 2026, note: 'Planned farming project.' },
  { id: 's14', name: 'Field crew', place: 'Marau', province: 'Guadalcanal', lat: -9.80, lon: 160.80, category: 'Jobs and business', status: 'Active', people: 12, since: 2026, note: 'Local crew employed on building projects.' }
];
