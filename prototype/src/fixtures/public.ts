export const pillars = [
  { name: 'Education', slug: 'education' },
  { name: 'Basic human needs', slug: 'basic-needs' },
  { name: 'Job creation', slug: 'job-creation' },
] as const;
export const inquiryTypes = ['donor', 'funder', 'university', 'business', 'volunteer/mentor', 'other'] as const;
export type InquiryType = typeof inquiryTypes[number];
export const supportTypes = ['funding', 'student projects', 'mentoring', 'expertise', 'in-kind'] as const;
export const resultsMessage = 'Results as of November 2026. Source: SR&C program data. Totals will update from approved field entries.';
export const typeLabels: Record<InquiryType, string> = {
  donor: 'Donor', funder: 'Funder', university: 'University', business: 'Business or NGO partner',
  'volunteer/mentor': 'Volunteer / mentor', other: 'Other',
};
