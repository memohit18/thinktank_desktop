export type JobAgentEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type PlatformCapability =
  | 'public_api'
  | 'email_alerts'
  | 'extension_ingest'
  | 'supervised_browser'
  | 'people_intel'
  | 'messaging'
  | 'apply';

export type JobSourceDefinition = {
  id: string;
  key: string;
  name: string;
  category: string;
  description: string | null;
  isActive: boolean;
  requiresOAuth: boolean;
  requiresApiKey: boolean;
  capabilities?: PlatformCapability[];
  supportsSync?: boolean;
  ingestChannels?: {
    publicApi?: boolean;
    emailAlerts?: boolean;
    extension?: boolean;
    supervisedBrowser?: boolean;
  };
};

export type JobSourceConnection = {
  id: string;
  name: string;
  enabled: boolean;
  healthStatus: string;
  lastSuccessAt: string | null;
  lastErrorAt: string | null;
  lastError: string | null;
  discoveredCount: number;
  sourceDefinitionId?: string;
  configJson?: Record<string, unknown> | null;
  sourceDefinition?: JobSourceDefinition;
  capabilities?: PlatformCapability[];
  supportsSync?: boolean;
  latestSyncRun?: {
    id: string;
    status: string;
    listingsFetched?: number;
    listingsUpserted?: number;
    error?: string | null;
    createdAt?: string;
  } | null;
};

export type DiscoveryInsights = {
  eligibleMatchCount: number;
  trendingRoles: Array<{ label: string; count: number }>;
  trendingSkills: Array<{ label: string; count: number; onProfile: boolean }>;
  skillGaps: Array<{ label: string; count: number; onProfile: boolean }>;
  guidance: string;
};

export type DiscoveryAiPulse = {
  active: boolean;
  workKey: string | null;
  workLabel: string | null;
  provider: string | null;
  model: string | null;
  startedAt: string | null;
  lastCompletedAt: string | null;
  lastWorkLabel: string | null;
  lastProvider: string | null;
  lastModel: string | null;
};

export type DiscoveryValidationPulse = {
  at: string;
  sourceKey: string | null;
  fetched: number;
  accepted: number;
  rejected: number;
  reasons: Record<string, number>;
} | null;

export type DiscoveryPulse = {
  ai: DiscoveryAiPulse;
  validation: DiscoveryValidationPulse;
};

export type JobSyncRun = {
  id: string;
  status: string;
  pagesFetched: number;
  listingsFetched: number;
  listingsUpserted: number;
  error: string | null;
  createdAt: string;
  connection?: {
    id: string;
    name: string;
    healthStatus: string;
    sourceDefinition?: { key: string; name: string };
  };
};

export type JobPosting = {
  id: string;
  title: string;
  companyName: string;
  companyId?: string | null;
  locationText?: string | null;
  remoteClass?: string | null;
  geoEligibility?: string | null;
  geoNotes?: string | null;
  employmentType?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryCurrency?: string | null;
  status: string;
  applyUrl?: string | null;
  sourceUrl?: string | null;
  descriptionText?: string | null;
  postedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  sources?: Array<{
    id: string;
    sourceUrl?: string | null;
    sourceDefinition?: { key: string; name: string };
  }>;
};

export type ExploreChannel = 'source' | 'view_role' | 'open_listing';

export type ExploreFeedbackOutcome = 'applied' | 'skipped';

export type ExploreSkipReason = 'location' | 'low_pay' | 'custom';

export type JobMatchApplicationSummary = {
  id: string;
  jobPostingId: string;
  status: string;
  submittedAt?: string | null;
  updatedAt?: string | null;
};

export type JobMatch = {
  id: string;
  jobPostingId: string;
  scoreTotal: number | null;
  recommendation: string | null;
  rationale: string | null;
  scoresJson?: Record<string, unknown> | null;
  exploredAt?: string | null;
  exploreChannel?: ExploreChannel | string | null;
  feedbackStatus?: 'pending' | 'applied' | 'dismissed' | string | null;
  feedbackReason?: ExploreSkipReason | string | null;
  feedbackMessage?: string | null;
  feedbackAt?: string | null;
  /** True when explore feedback or submitted application says applied. */
  applied?: boolean;
  application?: JobMatchApplicationSummary | null;
  jobPosting: JobPosting;
};

export type ExploreFeedbackResult = {
  match: JobMatch;
  rematchedCount: number;
  preferencesUpdated: boolean;
  feedbackSignals?: {
    avoidLocations: string[];
    avoidNotes: string[];
    minSalaryFloor?: number;
  };
};

export type TaskErrorMap = {
  code: string;
  title: string;
  why: string;
  resolveHint: string;
  reasonKind?: 'business' | 'technical';
  autoClose?: boolean;
  agentAction?: 'open_agents' | 'none';
};

export type BackgroundTaskActivity = {
  id: string;
  backgroundTaskId: string;
  userId?: string | null;
  kind: string;
  errorCode?: string | null;
  message: string;
  data?: Record<string, unknown> | null;
  createdAt: string;
};

export type BackgroundTask = {
  id: string;
  type: string;
  queueName: string;
  status: string;
  error: string | null;
  errorCode?: string | null;
  resolutionStatus?: string | null;
  resolvedAt?: string | null;
  result?: Record<string, unknown> | null;
  errorMap?: TaskErrorMap | null;
  autoClosedBusiness?: boolean;
  activities?: BackgroundTaskActivity[];
  payload?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
};

export type CompanyIntel = {
  id: string;
  name: string;
  domain: string | null;
  potentialEmployeesByDepartment: Array<{
    department: string;
    potentialEmployeeCount: number;
    source: string;
    notes: string | null;
    label: string;
    checkedAt: string;
  }>;
  verifiedReferralsByDepartment: Array<{
    department: string;
    verifiedReferralCount: number;
    source: string;
    notes: string | null;
    label: string;
    checkedAt: string;
  }>;
  contacts: Array<{
    id: string;
    name: string | null;
    title: string | null;
    email: string | null;
    verificationStatus: string;
    source: string;
  }>;
};

export type OutreachDraft = {
  id: string;
  kind: string;
  subject: string;
  body: string;
  status: string;
  jobPostingId: string | null;
  companyId: string | null;
  contactId: string | null;
  approvedAt: string | null;
  sendDeferred?: boolean;
  sendDeferredReason?: string;
  emailFrom?: string;
  gmailMessageId?: string;
  contact?: {
    id: string;
    email: string | null;
    name: string | null;
    title: string | null;
  } | null;
  company?: { id: string; name: string } | null;
};

export type JobApplication = {
  id: string;
  jobPostingId: string;
  status: string;
  channelKind: string | null;
  channelCapabilities?: {
    canPrepare?: boolean;
    canSubmitApi?: boolean;
    canAutomateBrowser?: boolean;
    requiresManual?: boolean;
  } | null;
  resolvedApplyUrl: string | null;
  destinationUrl?: string | null;
  prepareRevision: number;
  answersJson?: Record<string, string> | null;
  coverLetterText?: string | null;
  resumeId?: string | null;
  awaitingApprovalAt?: string | null;
  approvedAt?: string | null;
  submittedAt?: string | null;
  submitMode?: string | null;
  submitDeferred?: boolean;
  updatedAt?: string;
  jobPosting?: {
    id: string;
    title: string;
    companyName: string;
    applyUrl?: string | null;
    locationText?: string | null;
    remoteClass?: string | null;
    geoEligibility?: string | null;
  };
  events?: Array<{
    id: string;
    fromStatus: string | null;
    toStatus: string;
    note: string | null;
    createdAt: string;
  }>;
  artifacts?: Array<{
    id: string;
    kind: string;
    title: string | null;
    contentText?: string | null;
    fileUrl?: string | null;
    createdAt: string;
  }>;
};

export type ImportJobPayload = {
  descriptionText: string;
  title?: string;
  companyName?: string;
  locationText?: string;
  sourceUrl?: string;
  applyUrl?: string;
};

export type CreateSourceConnectionPayload = {
  sourceDefinitionId: string;
  name?: string;
  enabled?: boolean;
  configJson?: Record<string, unknown>;
};
