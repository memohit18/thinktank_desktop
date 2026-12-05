import type { UploadCareerResumePayload } from '@/lib/career/types';

export const careerService = {
  overview() {
    return '/career';
  },
  profile() {
    return '/career/profile';
  },
  preferences() {
    return '/career/preferences';
  },
  experiences() {
    return '/career/experiences';
  },
  experienceById(id: string) {
    return `/career/experiences/${id}`;
  },
  skills() {
    return '/career/skills';
  },
  skillById(id: string) {
    return `/career/skills/${id}`;
  },
  educations() {
    return '/career/educations';
  },
  educationById(id: string) {
    return `/career/educations/${id}`;
  },
  projects() {
    return '/career/projects';
  },
  projectById(id: string) {
    return `/career/projects/${id}`;
  },
  resumes() {
    return '/career/resumes';
  },
  resumeDefault(resumeId: string) {
    return `/career/resumes/${resumeId}/default`;
  },
  resumeById(resumeId: string) {
    return `/career/resumes/${resumeId}`;
  },
  enhanceResume(resumeId: string) {
    return `/career/resumes/${resumeId}/enhance`;
  },
  previewEnhanceResume(resumeId: string) {
    return `/career/resumes/${resumeId}/enhance/preview`;
  },
  exportEnhanceResume(resumeId: string) {
    return `/career/resumes/${resumeId}/enhance/export`;
  },
  uploadResume(payload: UploadCareerResumePayload) {
    const body = new FormData();
    body.append('file', payload.file);
    if (payload.title?.trim()) {
      body.append('title', payload.title.trim());
    }

    return {
      url: '/career/resumes/upload',
      method: 'POST' as const,
      body,
    };
  },
};
