import type { ImageMetadata } from '../editor/model';

export const stages = { 'in-progress': 'In progress', established: 'Established', working: 'What we are working on', possible: 'Possible pilot' } as const;
export type Stage = keyof typeof stages;

export interface StartupProfile {
  name: string;
  status: string;
  partner: string;
  description: string;
  location: string;
  startedOn: string;
  stage: Stage;
  running: boolean;
  jobs: number | null;
  employees: number | null;
  progress: string;
  asOf: string;
  source: string;
  published: boolean;
  photos: string[];
}

export type Startup = StartupProfile & { id: string | null; version: number };
export type PublicStartup = Omit<Startup, 'source' | 'published' | 'version' | 'photos' | 'id'> & {
  id: string;
  photos: Pick<ImageMetadata, 'id' | 'alt' | 'place' | 'credit'>[];
};

export function photoUrl(id: string, staff = false) {
  if (!id.startsWith('upload-')) return (import.meta.env?.BASE_URL ?? '/') + 'images/' + id + '.webp';
  return (staff ? '/api/v1/pages/images/' : '/api/v1/public/startups/photos/') + id;
}

// Ivy's slide 7 is the initial publication only. An intentional empty list stays empty.
export const defaultStartups: Startup[] = ([
  { id: 'cafe-shave-ice', section: 'pilot', name: 'Café and shave ice shop', status: 'Pilot 1 · planned',
    summary: 'Led by the SR&C women’s team. Looking for a location outside the hotels, such as Pematina Plaza or the port. Rent quotes and a forecast are in progress.' },
  { id: 'farming-gardens', section: 'pilot', name: 'Farming and gardens', status: 'Pilot 2 · planned',
    summary: 'Raising chickens, pigs and crops to sell in local markets. Poultry demand is high: one supplier imports all the day-old chicks.' },
  { id: 'work-location', section: 'working', name: 'Finding a location', status: 'In progress',
    summary: 'The café and shave ice team is looking for a spot outside the hotels, such as Pematina Plaza or the port.' },
  { id: 'work-forecast', section: 'working', name: 'Rent quotes and a forecast', status: 'In progress',
    summary: 'Rent quotes and a forecast for the café and shave ice shop are in progress.' },
  { id: 'work-her', section: 'working', name: 'Exploring the HER Project', status: 'Not confirmed',
    summary: 'SR&C is exploring a possible third pilot with World Vision.' },
  { id: 'her-project', section: 'possible', name: 'HER Project', partner: 'World Vision', status: 'Possible pilot · not confirmed',
    summary: 'Women make and sell reusable sanitary pads, paired with menstrual health education for girls in Makira Province.' },
] as const).map(item => ({
  id: item.id, version: 0, name: item.name, description: item.summary, status: item.status,
  partner: 'partner' in item ? item.partner : '', stage: item.section === 'pilot' ? 'in-progress' : item.section,
  location: '', startedOn: '', running: false, jobs: null, employees: null, progress: '', asOf: '',
  photos: [], published: true, source: 'Ivy Sanford, SR&C slide 7',
}));
