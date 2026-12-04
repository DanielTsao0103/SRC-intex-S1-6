import { hostedEditor } from '../editor/hosted';
import { useTickerSnapshot } from './measurementTickers';

export type StartupSection = 'pilot' | 'working' | 'possible';
export interface Startup {
id: string;
section: StartupSection;
name: string;
status: string;
summary: string;
partner?: string;
}
export interface StartupsPublication { version: number; startups: Startup[] | null }

export const sectionLabels: Record<StartupSection, string> = {
pilot: 'SR&C-owned business pilots',
working: 'What we are working on',
possible: 'Possible pilot',
};

/** Shown until staff publish their own list, and whenever the server cannot be reached. */
export const defaultStartups: Startup[] = [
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
];

const sections = Object.keys(sectionLabels);
const fields = ['id', 'section', 'name', 'status', 'summary', 'partner'];
const control = /[\u0000-\u0008\u000b-\u001f\u007f]/;
function text(value: unknown, max: number, required = true): boolean {
if (typeof value !== 'string' || control.test(value)) return false;
return required ? value.trim().length >= 1 && value.length <= max : value.length <= max;
}

/** The same limits the server enforces, so the form can explain a problem before sending. */
export function validStartups(value: unknown): value is Startup[] {
if (!Array.isArray(value) || value.length < 1 || value.length > 12) return false;
const ids = new Set<string>();
for (const item of value) {
if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
if (Object.keys(item).some(key => !fields.includes(key))) return false;
const entry = item as Record<string, unknown>;
if (typeof entry.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(entry.id) || ids.has(entry.id)) return false;
ids.add(entry.id);
if (!sections.includes(entry.section as string)) return false;
if (!text(entry.name, 100) || !text(entry.status, 60) || !text(entry.summary, 600)) return false;
if (entry.partner !== undefined && !text(entry.partner, 100, false)) return false;
}
return true;
}

/** Published entries when the live site has them, otherwise the built-in copy above. */
export function useStartups(): { startups: Startup[]; published: boolean } {
const { data } = useTickerSnapshot<StartupsPublication>('/public/startups', 60_000, hostedEditor, true);
const live = data?.startups && validStartups(data.startups) ? data.startups : null;
return { startups: live ?? defaultStartups, published: !!live };
}
