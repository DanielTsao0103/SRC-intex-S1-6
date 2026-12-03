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
      field('deliverable', 'What would the team produce?', 'A guide or prototype'),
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
