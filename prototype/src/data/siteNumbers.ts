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
export type NumberPublication = { version: number; values: SiteNumbers };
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
