export type EmploymentType =
  | 'full_time'
  | 'part_time'
  | 'contract'
  | 'internship'
  | 'freelance';

export type WorkMode = 'remote' | 'hybrid' | 'onsite';

export type CreateCareerProfileDto = {
  currentCompany: string;
  currentRole: string;
  totalExperience: number;
  currentCtc: number;
  expectedMinCtc: number;
  expectedMaxCtc: number;
  noticePeriod: number;
  phone?: string;
  country?: string;
  city?: string;
  timezone?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  summary: string;
  isActive?: boolean;
};

export type CareerProfile = CreateCareerProfileDto & {
  id: string;
  phone?: string;
  country?: string;
  city?: string;
  timezone?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CareerProfilePayload = CreateCareerProfileDto;

export type CareerPreferences = {
  id?: string;
  preferredRoles: string[];
  preferredLocations: string[];
  employmentTypes: EmploymentType[];
  workModes: WorkMode[];
  preferredSkills: string[];
  preferredCompanies: string[];
  blockedCompanies: string[];
  minSalary: number | null;
  maxSalary: number | null;
  salaryCurrency: string;
  searchKeywords: string[];
  workAuthorizationCountries: string[];
  remoteOnly: boolean;
  autoApply: boolean;
  isActive: boolean;
};

export type CareerPreferencesPayload = {
  preferredRoles: string[];
  preferredLocations: string[];
  employmentTypes: EmploymentType[];
  workModes: WorkMode[];
  preferredSkills: string[];
  preferredCompanies: string[];
  blockedCompanies: string[];
  minSalary: number | null;
  maxSalary: number | null;
  salaryCurrency: string;
  searchKeywords: string[];
  workAuthorizationCountries: string[];
  remoteOnly: boolean;
  autoApply: boolean;
  isActive: boolean;
};

export type UpdateCareerPreferencesPayload = Partial<CareerPreferencesPayload>;

export type CareerExperience = {
  id: string;
  company: string;
  title: string;
  employmentType: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  achievements: string[];
  technologies: string[];
  sortOrder: number;
};

export type CareerExperiencePayload = {
  company: string;
  title: string;
  employmentType?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
  achievements?: string[];
  technologies?: string[];
  sortOrder?: number;
};

export type CareerSkill = {
  id: string;
  name: string;
  category: string | null;
  proficiency: string | null;
  yearsUsed: number | null;
  lastUsedAt: string | null;
};

export type CareerSkillPayload = {
  name: string;
  category?: string;
  proficiency?: string;
  yearsUsed?: number;
  lastUsedAt?: string;
};

export type CareerEducation = {
  id: string;
  institution: string;
  degree: string | null;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
  grade: string | null;
  description: string | null;
  sortOrder: number;
};

export type CareerEducationPayload = {
  institution: string;
  degree?: string;
  field?: string;
  startDate?: string;
  endDate?: string;
  grade?: string;
  description?: string;
  sortOrder?: number;
};

export type CareerProject = {
  id: string;
  name: string;
  description: string | null;
  technologies: string[];
  achievements: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  sortOrder: number;
};

export type CareerProjectPayload = {
  name: string;
  description?: string;
  technologies?: string[];
  achievements?: string[];
  githubUrl?: string;
  liveUrl?: string;
  sortOrder?: number;
};

export type CareerResumeParsed = {
  skills: unknown[];
  experience: unknown[];
  education: unknown[];
};

export type ResumeDraftSkill = {
  name: string;
  level?: string | null;
};

export type ResumeDraftExperience = {
  company: string;
  role: string;
  startDate?: string | null;
  endDate?: string | null;
  description?: string | null;
};

export type ResumeDraftEducation = {
  institution: string;
  degree?: string | null;
  field?: string | null;
  startDate?: string | null;
  endDate?: string | null;
};

export type ResumeEnhanceDraft = {
  fullName?: string | null;
  headline?: string | null;
  summary?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  links?: string[];
  skills?: ResumeDraftSkill[];
  experience?: ResumeDraftExperience[];
  education?: ResumeDraftEducation[];
};

export type ResumeAtsCheck = {
  id: string;
  pass: boolean;
  severity: 'error' | 'warn' | 'info';
  message: string;
};

export type ResumeAtsReport = {
  score: number;
  ready: boolean;
  checks: ResumeAtsCheck[];
};

export type ResumeEnhancePreview = {
  resumeId: string;
  draft: ResumeEnhanceDraft;
  ats: ResumeAtsReport;
};

export type CareerResume = {
  id: string;
  title: string;
  version: number;
  isDefault: boolean;
  fileUrl: string | null;
  rating: number;
  uploadedAt: string;
  parsed?: CareerResumeParsed | null;
};

export type UploadCareerResumePayload = {
  file: File;
  title?: string;
};

export type CareerOverview = {
  profile: CareerProfile | null;
  preferences: CareerPreferences | null;
  resumes: CareerResume[];
  experienceCount?: number;
  skillCount?: number;
  educationCount?: number;
  projectCount?: number;
};

export type CareerDashboard = {
  status: 'ACTIVE' | 'INACTIVE';
  defaultResumeTitle: string | null;
  preferredRoles: string[];
  preferredSalaryLabel: string | null;
  autoApply: boolean;
};

export type CareerProfileFormValues = {
  currentCompany: string;
  currentRole: string;
  totalExperience: number | '';
  currentCtc: number | '';
  expectedMinCtc: number | '';
  expectedMaxCtc: number | '';
  noticePeriod: number | '';
  phone: string;
  country: string;
  city: string;
  timezone: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  summary: string;
  isActive: boolean;
};
