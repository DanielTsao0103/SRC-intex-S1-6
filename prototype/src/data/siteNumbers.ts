/** Publication defaults from the existing public pages. Field and financial totals are never editable here. */
export const numberFields = {
  population: ['Population', 840000, 1, 99999999],
  islands: ['Number of islands', 1000, 1, 99999],
  rural: ['Rural population (%)', 75, 0, 100],
  gdp: ['GDP per person (USD)', 2300, 0, 1000000],
  developmentRank: ['Human Development Index rank', 156, 1, 300],
  rankedCountries: ['Countries ranked', 193, 1, 300],
  poverty: ['Population below the poverty line (%)', 61, 0, 100],
  povertyLine: ['Daily poverty line (USD)', 3.65, 0.01, 1000],
  grid: ['Power grid access (%)', 17, 0, 100],
  internet: ['Internet access (%)', 29, 0, 100],
  entrants: ['Young people entering the job market each year', 9000, 0, 99999999],
  jobs: ['Formal jobs created each year', 2100, 0, 99999999],
  leastDeveloped: ['UN least developed countries', 44, 1, 300],
  founded: ['Year founded', 2025, 1900, 2100],
  missionMonths: ['Founders’ mission (months)', 18, 1, 120],
  children: ['Founders’ children', 8, 0, 99],
  grandchildren: ['Founders’ grandchildren', 31, 0, 999],
  trustNumber: ['Charitable trust registration', 134, 1, 9999999],
  trustYear: ['Trust registration year', 2026, 1900, 2100],
  pilotMonths: ['Planned business pilot (months)', 6, 1, 120],
  volunteerMin: ['HXP minimum age', 14, 1, 99],
  volunteerMax: ['HXP maximum age', 19, 1, 99],
  hxpYear: ['HXP name change year', 2021, 1900, 2100],
  box: ['Postal box', 739, 1, 999999],
  phone: ['Primary Solomon Islands phone (local digits)', 7150132, 1000000, 9999999],
  otherPhone: ['Second Solomon Islands phone (local digits)', 7566868, 1000000, 9999999],
  giftLimit: ['Major donor inquiry threshold (USD)', 10000, 1, 999999999],
} as const;
export type NumberKey = keyof typeof numberFields;
export type SiteNumbers = Record<NumberKey, number>;
export type NumberPublication = { version: number; values: SiteNumbers; highlights?: Highlights };

/** A dated staff report is a separate public statement. It never changes the underlying KPI. */
export const programLabels = {
  educationServices: 'Education services',
  basicNeedsServices: 'Basic needs services',
  paidEmployees: 'Paid employees',
  totalServices: 'Services across all programs',
} as const;
export const historicalLabels = {
  school_fees: 'children and youth in school through school fees',
  wash_stations: 'WASH stations built',
  safe_water: 'people with safe water and sanitation',
  food_support: 'widows and single mothers receiving food support',
  local_employees: 'local employees',
  microloans: 'microloans provided to start small businesses',
} as const;
export type ProgramKey = keyof typeof programLabels;
export type HistoryKey = keyof typeof historicalLabels;
export type HighlightKey = ProgramKey | HistoryKey;
export type Highlight = { amount: number; month: string; lowerBound: boolean };
export type Highlights = Partial<Record<HighlightKey, Highlight>>;
export type HistoricalFigure = Highlight & { metric: HistoryKey; source: string };
export type ProgramFigures = Record<ProgramKey, string | null> &
  Partial<Record<`${ProgramKey}AsOf`, string | null>> & { sample: boolean; asOf: string | null };

// The offline preview and the one-time CMS import share Ivy's published November cards.
const originalAmounts: Record<HistoryKey, number> = {
  school_fees: 977, wash_stations: 105, safe_water: 450, local_employees: 110, food_support: 65, microloans: 600,
};
export const originalHistory: HistoricalFigure[] = (Object.keys(originalAmounts) as HistoryKey[]).map(metric => ({
  metric, amount: originalAmounts[metric], lowerBound: metric === 'safe_water' || metric === 'microloans',
  month: '2026-11', source: 'SR&C program data',
}));

const homepageHistory: Partial<Record<ProgramKey, HistoryKey>> = {
  educationServices: 'school_fees', basicNeedsServices: 'safe_water', paidEmployees: 'local_employees',
};

/** Only a confirmed missing count can use a different measure. A released zero is a result. */
export function homepageAlternative(key: ProgramKey, counts: ProgramFigures | null,
  history: HistoricalFigure[] | null, highlights: Highlights = {}) {
  const metric = homepageHistory[key];
  if (!metric || counts?.[key] !== null) return;
  const manual = highlights[metric];
  const row = manual ? { ...manual, source: 'SR&C staff report' } : history?.find(item => item.metric === metric);
  if (!row) return;
  const label = metric === 'school_fees' ? 'students supported with school fees' : historicalLabels[metric];
  return { label: label[0].toUpperCase() + label.slice(1), month: row.month, source: row.source,
    value: row.amount.toLocaleString('en') + (row.lowerBound ? '+' : '') };
}

export function reportingMonth() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Pacific/Guadalcanal' }).format(new Date()).slice(0, 7);
}

export function validHighlights(values: Highlights): boolean {
  if (!values || typeof values !== 'object' || Array.isArray(values)) return false;
  const latest = reportingMonth();
  return Object.entries(values).every(([key, row]) =>
    (Object.hasOwn(programLabels, key) || Object.hasOwn(historicalLabels, key)) &&
    row && Object.keys(row).length === 3 && Number.isSafeInteger(row.amount) && row.amount >= 0 &&
    typeof row.lowerBound === 'boolean' && typeof row.month === 'string' &&
    /^(19|20)\d{2}-(0[1-9]|1[0-2])$/.test(row.month) && row.month <= latest);
}
export const numberKeys = Object.keys(numberFields) as NumberKey[];
export const originalNumbers = Object.fromEntries(numberKeys.map(key => [key, numberFields[key][1]])) as SiteNumbers;

export function validNumbers(values: SiteNumbers): boolean {
  return !!values && typeof values === 'object' && Object.keys(values).length === numberKeys.length &&
    numberKeys.every(key => {
      const [, , min, max] = numberFields[key];
      const value = values[key];
      return Number.isFinite(value) && value >= min && value <= max &&
        (key === 'povertyLine' ? Number(value.toFixed(2)) === value : Number.isInteger(value));
    }) && values.volunteerMin <= values.volunteerMax && values.developmentRank <= values.rankedCountries;
}

/** Fictional tracker fixtures only. They never enter field reports or verified website totals. */
export const trackerSampleAmounts: Record<HighlightKey, number> = {
  educationServices: 415, basicNeedsServices: 595, paidEmployees: 20, totalServices: 1085,
  school_fees: 120, wash_stations: 12, safe_water: 240, food_support: 35,
  local_employees: 20, microloans: 18,
};
export type TrackerData = { samples: Partial<Record<HighlightKey, number>>; history: HistoricalFigure[] };
