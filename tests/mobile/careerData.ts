/** Sample career account for the mocked API. None of it is real. */

const daysAgo = (days: number) =>
  new Date(Date.now() - days * 86_400_000).toISOString();

const DESCRIPTION =
  '<p>You will design and run the services behind our payments platform, from API design to on-call.</p><p>We use Node.js, PostgreSQL and Kafka. You have built systems that many people depend on, and you like to write things down. You will work with two product teams.</p>';

const posting = (
  id: string,
  title: string,
  companyName: string,
  extra: object = {},
) => ({
  id,
  title,
  companyName,
  locationText: 'India',
  remoteClass: 'country',
  geoEligibility: 'eligible',
  employmentType: 'full_time',
  salaryMin: 3_500_000,
  salaryMax: 5_000_000,
  salaryCurrency: 'INR',
  status: 'active',
  applyUrl: `https://jobs.example.com/${id}`,
  descriptionText: DESCRIPTION,
  createdAt: daysAgo(2),
  ...extra,
});

const match = (jobPosting: ReturnType<typeof posting>, scoreTotal: number, recommendation: string) => ({
  id: `match-${jobPosting.id}`,
  jobPostingId: jobPosting.id,
  scoreTotal,
  recommendation,
  rationale: 'Your backend work fits this role.',
  jobPosting,
});

const JOBS = [
  match(posting('job-1', 'Senior backend engineer', 'Northwind Labs'), 92, 'strong_apply'),
  match(
    posting('job-2', 'Platform engineer', 'Lumen Pay', {
      remoteClass: 'hybrid',
      locationText: 'Bengaluru',
    }),
    81,
    'apply',
  ),
  match(
    posting('job-3', 'Full stack developer', 'Harbor Health', {
      salaryMin: null,
      salaryMax: null,
    }),
    64,
    'maybe',
  ),
];

const COMPANY_INTEL = {
  id: 'company-1',
  name: 'Northwind Labs',
  domain: 'example.com',
  potentialEmployeesByDepartment: [
    {
      department: 'Engineering',
      potentialEmployeeCount: 3,
      source: 'sample',
      notes: null,
      label: 'Engineering',
      checkedAt: daysAgo(1),
    },
  ],
  verifiedReferralsByDepartment: [],
  contacts: [
    {
      id: 'contact-1',
      name: 'Priya Sharma',
      title: 'Engineering manager',
      email: 'priya@example.com',
      verificationStatus: 'verified',
      source: 'listing',
    },
  ],
};

const application = (id: string, job: number, status: string, extra: object = {}) => ({
  id,
  jobPostingId: JOBS[job].jobPostingId,
  status,
  channelKind: 'manual',
  resolvedApplyUrl: 'https://jobs.example.com/apply',
  prepareRevision: 1,
  answersJson: { 'Why this role?': 'I enjoy building payment systems.' },
  coverLetterText: 'I have spent six years on backend systems.',
  updatedAt: daysAgo(1),
  jobPosting: JOBS[job].jobPosting,
  events: [],
  artifacts: [],
  ...extra,
});

const draft = (id: string, subject: string, status: string, name: string) => ({
  id,
  kind: 'job_specific',
  subject,
  body: 'Hello,\n\nI saw the backend role on your team and would like to talk.\n\nThank you',
  status,
  jobPostingId: 'job-1',
  companyId: 'company-1',
  contactId: 'contact-1',
  approvedAt: null,
  contact: { id: 'contact-1', email: 'priya@example.com', name, title: null },
  company: { id: 'company-1', name: 'Northwind Labs' },
});

const task = (id: string, type: string, status: string, extra: object = {}) => ({
  id,
  type,
  queueName: 'job-agent',
  status,
  error: null,
  activities: [],
  createdAt: daysAgo(1),
  updatedAt: daysAgo(1),
  ...extra,
});

const source = (key: string, name: string, supportsSync: boolean) => ({
  id: `definition-${key}`,
  key,
  name,
  category: 'job_board',
  description: `Jobs from ${name}`,
  isActive: true,
  requiresOAuth: false,
  requiresApiKey: false,
  capabilities: supportsSync ? ['public_api'] : ['extension_ingest'],
  supportsSync,
});

const REMOTIVE = source('remotive', 'Remotive', true);

export const CAREER_PROFILE = {
  id: 'career-profile',
  currentCompany: 'Example Studio',
  currentRole: 'Senior software engineer',
  totalExperience: 6,
  currentCtc: 30,
  expectedMinCtc: 35,
  expectedMaxCtc: 50,
  noticePeriod: 30,
  phone: '+91 98765 43210',
  country: 'IN',
  city: 'New Delhi',
  timezone: 'Asia/Kolkata',
  linkedinUrl: 'https://linkedin.com/in/example',
  githubUrl: 'https://github.com/example',
  portfolioUrl: '',
  summary:
    'Backend engineer with six years in Node.js, PostgreSQL and distributed job systems.',
  isActive: true,
};

const PREFERENCES = {
  id: 'preferences',
  preferredRoles: ['Backend'],
  preferredLocations: ['Remote'],
  employmentTypes: ['full_time'],
  workModes: ['remote'],
  preferredSkills: [],
  preferredCompanies: ['Northwind Labs'],
  blockedCompanies: ['Paperkite'],
  minSalary: 35,
  maxSalary: 50,
  salaryCurrency: 'INR',
  searchKeywords: [],
  workAuthorizationCountries: ['IN'],
  remoteOnly: true,
  autoApply: false,
  isActive: true,
};

const resume = (id: string, title: string, isDefault: boolean) => ({
  id,
  title,
  version: 1,
  isDefault,
  fileUrl: `https://files.example.com/${id}.pdf`,
  rating: 0,
  uploadedAt: isDefault ? '2026-12-12T09:00:00Z' : '2026-10-03T09:00:00Z',
});

const RESUMES = [
  resume('cv-1', 'Backend CV, December', true),
  resume('cv-2', 'Full stack CV', false),
];

export const RESUME_PREVIEW = {
  resumeId: 'cv-1',
  draft: {
    fullName: 'Test User',
    headline: 'Senior software engineer',
    summary: 'Backend engineer focused on payments and queues.',
    email: 'test@example.com',
    location: 'New Delhi',
    links: [],
    skills: [{ name: 'NestJS' }, { name: 'PostgreSQL' }, { name: 'Redis' }],
    experience: [
      {
        company: 'Example Studio',
        role: 'Senior software engineer',
        startDate: '2023',
        endDate: 'Present',
        description: 'Designed a ledger service.\nBuilt a job queue.',
      },
    ],
    education: [{ institution: 'Example University', degree: 'B.Tech' }],
  },
  ats: {
    score: 86,
    ready: true,
    checks: [
      { id: 'a', pass: true, severity: 'error', message: 'Clear section headings' },
      { id: 'b', pass: true, severity: 'error', message: 'Contact details found' },
      { id: 'c', pass: false, severity: 'warn', message: 'Add Kafka to your skills' },
    ],
  },
};

const EXECUTION = {
  id: 'run-1',
  instruction: 'Find new backend roles and prepare the best three',
  status: 'awaiting_approval',
  selectedAgents: ['scout'],
  planJson: { summary: 'Search, score, then prepare three applications.' },
  createdAt: daysAgo(0),
  updatedAt: daysAgo(0),
  steps: ['Find new roles', 'Score them', 'Prepare three applications'].map(
    (title, index) => ({
      id: `step-${index}`,
      stepKey: `step-${index}`,
      agentKey: 'scout',
      title,
      status: 'pending',
      requiresApproval: index === 2,
      sortOrder: index,
    }),
  ),
  approvals: [
    {
      id: 'approval-1',
      executionId: 'run-1',
      stepKey: null,
      status: 'pending',
      reason: null,
      decidedAt: null,
      createdAt: daysAgo(0),
    },
  ],
  artifacts: [],
};

export const CAREER_RESPONSES: Record<string, unknown> = {
  '/api/career': {
    profile: CAREER_PROFILE,
    preferences: PREFERENCES,
    resumes: RESUMES,
  },
  '/api/career/profile': CAREER_PROFILE,
  '/api/career/preferences': PREFERENCES,
  '/api/career/resumes': RESUMES,
  '/api/career/resumes/cv-1/enhance/preview': RESUME_PREVIEW,
  '/api/career/experiences': [
    {
      id: 'experience-1',
      company: 'Example Studio',
      title: 'Senior software engineer',
      startDate: '2023-04-01',
      endDate: null,
      isCurrent: true,
      sortOrder: 0,
    },
    {
      id: 'experience-2',
      company: 'Sample Systems',
      title: 'Software engineer',
      startDate: '2020-06-01',
      endDate: '2023-03-31',
      isCurrent: false,
      sortOrder: 1,
    },
  ],
  '/api/career/skills': ['Node.js', 'NestJS', 'PostgreSQL', 'React', 'AWS'].map(
    (name) => ({ id: `skill-${name}`, name }),
  ),
  '/api/career/educations': [
    {
      id: 'education-1',
      institution: 'Example University',
      degree: 'B.Tech',
      field: 'Computer Science',
      startDate: '2016-07-01',
      endDate: '2020-05-31',
      sortOrder: 0,
    },
  ],
  '/api/career/projects': [
    {
      id: 'project-1',
      name: 'Recipe box',
      description: 'Personal cooking app',
      sortOrder: 0,
    },
  ],
  '/api/job-agent/jobs': { items: JOBS, meta: { total: JOBS.length } },
  '/api/job-agent/jobs/job-1': JOBS[0],
  '/api/job-agent/jobs/pending-feedback': [],
  '/api/job-agent/jobs/insights': {
    eligibleMatchCount: 3,
    trendingRoles: [{ label: 'Backend engineer', count: 2 }],
    trendingSkills: [{ label: 'PostgreSQL', count: 3, onProfile: true }],
    skillGaps: [{ label: 'Kafka', count: 2, onProfile: false }],
    guidance: 'Kafka appears in two of your matches.',
  },
  '/api/job-agent/companies/by-job/job-1': COMPANY_INTEL,
  '/api/job-agent/applications': [
    application('app-1', 0, 'awaiting_approval'),
    application('app-2', 1, 'approved'),
    application('app-3', 2, 'submitted_external', { submittedAt: daysAgo(3) }),
  ],
  '/api/job-agent/outreach': [
    draft('draft-1', 'Backend role at Northwind Labs', 'awaiting_approval', 'Priya Sharma'),
    draft('draft-2', 'Hello from a platform engineer', 'draft', 'Arjun Mehta'),
    draft('draft-3', 'Following up', 'sent', 'Priya Sharma'),
  ],
  '/api/job-agent/outreach/gmail/status': {
    configured: true,
    connected: true,
    connection: { email: 'test@example.com', status: 'active' },
  },
  '/api/job-agent/background-tasks': {
    items: [
      task('task-1', 'job_source_sync', 'running'),
      task('task-2', 'company_intel', 'failed', {
        error: 'Request timed out',
        errorCode: 'timeout',
        errorMap: {
          code: 'timeout',
          title: 'The site took too long',
          why: 'The company site did not answer in time.',
          resolveHint: 'Try again later.',
          reasonKind: 'technical',
        },
      }),
      task('task-3', 'job_match', 'succeeded', { completedAt: daysAgo(1) }),
    ],
    meta: { total: 3 },
  },
  '/api/job-agent/source-definitions': [
    REMOTIVE,
    source('linkedin', 'LinkedIn', false),
  ],
  '/api/job-agent/job-sources': [
    {
      id: 'source-1',
      name: 'Remotive',
      enabled: true,
      healthStatus: 'healthy',
      lastSuccessAt: daysAgo(0),
      lastErrorAt: null,
      lastError: null,
      discoveredCount: 42,
      sourceDefinitionId: REMOTIVE.id,
      sourceDefinition: REMOTIVE,
      supportsSync: true,
    },
  ],
  '/api/job-agent/sync-runs': [
    {
      id: 'sync-1',
      status: 'succeeded',
      pagesFetched: 1,
      listingsFetched: 40,
      listingsUpserted: 12,
      error: null,
      createdAt: daysAgo(0),
      connection: { id: 'source-1', name: 'Remotive', healthStatus: 'healthy' },
    },
  ],
  '/api/job-agent/discovery/pulse': {
    ai: {
      active: false,
      workKey: null,
      workLabel: null,
      provider: null,
      model: null,
      startedAt: null,
      lastCompletedAt: daysAgo(0),
      lastWorkLabel: 'Scoring jobs',
      lastProvider: null,
      lastModel: null,
    },
    validation: null,
  },
  '/api/agents/definitions': [
    {
      key: 'scout',
      name: 'Job scout',
      description: 'Finds roles that fit your preferences',
      responsibilities: ['Search'],
      capabilities: [],
      tools: [],
      timeoutMs: 1000,
      maxRetries: 1,
      requiresApprovalFor: [],
    },
  ],
  '/api/agents/executions': [EXECUTION],
};
