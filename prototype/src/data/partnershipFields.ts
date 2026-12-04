// Validate one address on both sides before accepting a request or building an envelope.
export function isInquiryEmail(value: string): boolean {
  const [local, domain, extra] = value.split('@');
  if (!local || !domain || extra !== undefined || value.length > 254 || local.length > 64) return false;
  if (!/^[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+$/i.test(local) ||
      local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  const labels = domain.split('.');
  return labels.length >= 2 && labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

// The browser and Beanstalk API share these field names, limits and choices.
type Participant = 'person' | 'university' | 'business' | 'institution';
export type PartnerQuestion = {
  code: string; label: string; hint?: string; options?: readonly string[]; limit: number;
};
const choice = (code: string, label: string, options: string[]): PartnerQuestion => ({ code, label, options, limit: 80 });
const field = (code: string, label: string, hint: string): PartnerQuestion => ({ code, label, hint, limit: 300 });
const project = field('projectFocus', 'Which project or community interests you?', 'A project or location');
const profiles = {
  university: {
    title: 'Your university project',
    questions: [
      field('team', 'Who would take part?', '12 students and an adviser'),
      field('deliverable', 'What would the team produce?', 'A guide or sample design'),
      field('academicDeadline', 'What deadlines should we plan around?', 'Term dates or final review'),
    ],
  },
  business: {
    title: 'Your business partnership',
    questions: [
      choice('contribution', 'What could your business offer?', ['Professional expertise', 'Equipment or supplies', 'Employee volunteers', 'Sponsorship', 'A mix or another idea']),
      field('capacity', 'How much could your team contribute?', 'Hours or items per month'),
      field('businessNeeds', 'What would you need from SR&C?', 'Local contacts or guidance'),
    ],
  },
  institution: {
    title: 'Your organization',
    questions: [
      field('mission', 'Which communities or groups do you serve?', 'Families or local schools'),
      field('resources', 'What support could you offer?', 'Training or meeting space'),
      field('coordination', 'What would you like SR&C to coordinate?', 'Local introductions'),
    ],
  },
  person: {
    title: 'Your interests',
    questions: [
      project,
      field('experience', 'What experience would you like to share?', 'Skills or community ties'),
      field('supportNeeded', 'What would help you get started?', 'A question for our team'),
    ],
  },
  'volunteer/mentor': {
    title: 'Volunteering and mentoring',
    questions: [
      field('skills', 'What skills would you like to share?', 'Teaching or bookkeeping'),
      choice('location', 'Where could you help?', ['Remotely', 'In the Solomon Islands', 'Either works', 'Still exploring']),
      field('availability', 'How much time could you offer?', 'Two hours per week'),
    ],
  },
  donor: {
    title: 'Your giving preferences',
    questions: [
      project,
      choice('frequency', 'What kind of support are you considering?', ['A one-time gift', 'Ongoing support', 'Goods or services', 'Still exploring']),
      field('givingQuestions', 'What would you like to know before giving?', 'How a gift would be used'),
    ],
  },
  funder: {
    title: 'Your funding opportunity',
    questions: [
      field('fundingCriteria', 'What are the eligibility requirements?', 'Eligible projects or places'),
      field('fundingDeadline', 'When is the application due?', 'A date or rolling deadline'),
      field('reporting', 'What would you need from SR&C?', 'A proposal or report'),
    ],
  },
};

export function partnershipProfile(topic: string, participant: Participant) {
  const key = topic === 'funder' || topic === 'donor' || topic === 'volunteer/mentor' ? topic : participant;
  const { title, questions } = profiles[key];
  return { title, questions: [...questions, choice('nextStep', 'How would you like us to follow up?',
    ['Reply by email', 'Email me to arrange a call', 'Send more information'])] };
}

// These are reports for matching, never transactions. Each answer is saved under a
// stable code, separate from the text that staff see and the legal gift ledger.
export type GiftField = PartnerQuestion & { optional?: boolean; section?: string };
const countries = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
const money = 'Money';
const property = 'Property or goods';
const services = 'Time or services';
const mixed = 'Money and property';
const unsure = 'Unsure';
export const giftGoal = 'Request a review of a past gift';
export const giftTiming = 'Already given';

export function giftFields(values: Record<string, string>): GiftField[] {
  const questions: GiftField[] = [
    { ...choice('giftDonor', 'Who made the gift?', ['Individual', 'Organization', 'Donor-advised fund', 'Other or unsure']), section: 'Donor information' },
    { code: 'giftName', label: 'Legal name of the donor shown on the gift', limit: 200 },
    choice('giftTaxCountry', 'Country or territory for tax review', [...countries, unsure]),
    { code: 'giftTaxRegion', label: 'State, province or region for tax review', limit: 100, optional: true },
    choice('giftDelivery', 'If a receipt is available, how would you like to receive it?', ['Original inquiry email', 'Postal mail']),
  ];
  if (values.giftDelivery === 'Postal mail') questions.push(
    { code: 'giftStreet', label: 'Mailing address, including unit or PO box', limit: 200 },
    { code: 'giftCity', label: 'City, town or village', limit: 100 },
    { code: 'giftRegion', label: 'State, province or region', limit: 100, optional: true },
    { code: 'giftPostal', label: 'Postal code', limit: 24, optional: true },
    choice('giftCountry', 'Mailing country or territory', countries),
  );
  questions.push(
    { ...choice('giftKind', 'What did you give?', [money, property, mixed, services]), section: 'One gift per request' },
    { code: 'giftDate', label: 'Date you gave', limit: 10 },
    { code: 'giftRecipient', label: 'Organization that received the gift', hint: 'As shown on your confirmation, or “Unsure”', limit: 200 },
    choice('giftChannel', 'How did you give?', ['Zeffy', 'Other platform', 'Cash', 'Check', 'Bank transfer', 'Direct handoff', 'Through a third party', 'Other or unsure']),
    { code: 'giftReference', label: 'Confirmation reference', limit: 100, optional: true, hint: 'No card or account numbers' },
  );
  if (['Other platform', 'Through a third party'].includes(values.giftChannel) || values.giftDonor === 'Donor-advised fund')
    questions.push({ code: 'giftIntermediary', label: 'Platform, intermediary or sponsoring organization', limit: 200 });
  if ([property, mixed].includes(values.giftKind))
    questions.push(field('giftLocation', 'Where did you deliver the items?', 'Town or site and country, without a home address'));
  if ([money, mixed].includes(values.giftKind)) questions.push(
    choice('giftCurrency', 'Original currency', Intl.supportedValuesOf('currency')),
    { code: 'giftAmount', label: 'Amount given, excluding any platform tip', limit: 17, hint: 'For example, 125.50' },
  );
  if ([property, mixed, services].includes(values.giftKind)) questions.push(
    field('giftDescription', values.giftKind === services ? 'Describe the service, without a dollar value' : 'Describe the items, quantity and condition', 'Leave out estimated values'),
  );
  questions.push(
    { ...choice('giftBenefit', 'Were you offered anything in return?', ['No', 'Yes', 'Offered but declined', unsure]), section: 'Gift terms and receipts' },
  );
  if (['Yes', 'Offered but declined'].includes(values.giftBenefit)) questions.push(
    field('giftBenefitDetails', 'What was offered and what did you receive?', 'For example, event tickets or sponsorship benefits'),
  );
  questions.push(choice('giftRestriction', 'Did you specify how the gift must be used?', ['No', 'Yes', unsure]));
  if (values.giftRestriction === 'Yes') questions.push(field('giftPurpose', 'What use did you specify?', 'Omit personal details of beneficiaries'));
  questions.push(choice('giftReversal', 'Has any part been returned, refunded or disputed?', ['No', 'Yes', unsure]));
  questions.push(choice('giftPriorReceipt', 'Has anyone already issued a receipt for this gift?', ['No', 'Yes', unsure]));
  if (values.giftPriorReceipt === 'Yes') questions.push({ code: 'giftIssuer', label: 'Who issued it?', limit: 200 });
  questions.push(choice('giftRequest', 'What do you need?', ['Receipt review', 'Copy or correction', 'Help matching a gift']));
  return questions;
}

// Compare calendar dates, including donors up to 14 hours ahead of UTC.
export const latestGiftDate = () => new Date(Date.now() + 14 * 3600000).toISOString().slice(0, 10);

export function giftError(question: GiftField, values: Record<string, string>): string | null {
  const raw = values[question.code] === undefined ? '' : values[question.code];
  if (typeof raw !== 'string' || raw.length > question.limit || /[\u0000-\u001f]/.test(raw)) return 'Check this answer.';
  const value = raw.trim();
  if (!value) return question.optional ? null : 'Please complete this field.';
  if (question.options && !question.options.includes(raw)) return 'Choose a listed option.';
  if (question.code === 'giftDate') {
    const date = new Date(value + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(date.getTime()) || value.startsWith('0000') ||
        date.toISOString().slice(0, 10) !== value || value > latestGiftDate()) return 'Enter the date of a past or current gift.';
  }
  if (question.code === 'giftAmount') {
    const currency = values.giftCurrency;
    if (!Intl.supportedValuesOf('currency').includes(currency)) return 'Choose the currency first.';
    const places = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
    if (!/^(0|[1-9]\d{0,11})(\.\d+)?$/.test(value) || !/[1-9]/.test(value) || (value.split('.')[1]?.length ?? 0) > places)
      return 'Enter a positive amount with up to ' + places + ' decimal places, without commas or symbols.';
  }
  return null;
}

// Review prompts never establish eligibility, exchange rates or deductible amounts.
export function giftReview(values: Record<string, string>): string[] {
  const notes = [
    'Verify the legal donor, recipient, authorized issuer and eligibility on the gift date. Check the original evidence for receipt, refunds and duplicates before recording a gift.',
    'Check the applicable state or local rules and any required disclosure deadlines.',
  ];
  if (values.giftReversal !== 'No') notes.push('Resolve any return, refund or dispute before acknowledgment.');
  if (values.giftPriorReceipt !== 'No' || values.giftRequest === 'Copy or correction')
    notes.push('Check for an existing receipt and coordinate corrections with the original issuer.');
  if (values.giftRestriction !== 'No') notes.push('Review restrictions, earmarking and the recipient’s control over the funds.');
  if (values.giftDonor === 'Donor-advised fund' || values.giftIntermediary)
    notes.push('Confirm who actually made the gift. Check the intermediary’s role before acknowledging a donor.');
  if (values.giftTaxCountry !== 'US') {
    notes.push('Refer to a qualified adviser for this jurisdiction. U.S. thresholds have not been applied.');
    return notes;
  }
  if (values.giftKind === 'Time or services') notes.push('Do not assign a deductible value to time or services. Review eligible expenses separately.');
  if ([property, mixed].includes(values.giftKind)) notes.push('Review noncash documentation, including any Form 8283 or special property requirements. Describe the property without pricing it.');
  if (values.giftCurrency && values.giftCurrency !== 'USD') notes.push('Verify the exchange rate and U.S. dollar equivalent before checking monetary thresholds.');
  const usd = values.giftCurrency === 'USD' ? Number(values.giftAmount) : 0;
  if (usd >= 250) notes.push('Check the U.S. contemporaneous written acknowledgment requirement for this gift of $250 or more.');
  if (values.giftBenefit !== 'No') notes.push(usd > 75
    ? 'Check the U.S. quid pro quo disclosure rule for payments over $75. Verify benefits and their fair market value promptly.'
    : 'Verify benefits, their fair market value and any required disclosures.');
  else notes.push('Independently confirm whether goods or services were provided in exchange and document that finding.');
  return notes;
}
