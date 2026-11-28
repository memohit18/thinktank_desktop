import type { PortalSettings, UserProfileDetail } from '@/lib/settings/types';

export const DEFAULT_USER_PROFILE: UserProfileDetail = {
  name: 'Mohit Kumar',
  email: 'mohit@securecore.tech',
  phone: '',
  role: 'admin',
  avatar: null,
};

export const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  sidebarNav: [
    {
      id: 'nav-dashboard',
      moduleId: 'dashboard',
      label: 'Dashboard',
      href: '/dashboard',
      description: 'Overview and quick links for your workspace.',
      visible: true,
    },
    {
      id: 'nav-design',
      moduleId: 'design',
      label: 'Design',
      href: '/design',
      description: 'HLD and LLD whiteboard designs.',
      visible: true,
    },
    {
      id: 'nav-coding-challenges',
      moduleId: 'coding-challenges',
      label: 'Coding Challenges',
      href: '/code',
      description: 'DSA practice track with editor and submissions.',
      visible: true,
    },
    {
      id: 'nav-fitforge',
      moduleId: 'fitforge',
      label: 'Fitness',
      href: '/fitforge',
      description: 'AI diet planner, nutrition, workouts, and coaching.',
      visible: true,
    },
    {
      id: 'nav-career',
      moduleId: 'career',
      label: 'Career',
      href: '/career',
      description: 'Career profile, preferences, resumes, and auto-apply.',
      visible: true,
    },
  ],
  modules: [
    {
      id: 'dashboard',
      name: 'Dashboard',
      description: 'Landing page with stats and shortcuts.',
      enabled: true,
      viewMode: 'desktop',
    },
    {
      id: 'design',
      name: 'Design',
      description: 'HLD and LLD architecture whiteboard.',
      enabled: true,
      viewMode: 'desktop',
    },
    {
      id: 'coding-challenges',
      name: 'Coding Challenges',
      description: 'Problem list, editor, roadmaps, and progress.',
      enabled: true,
      viewMode: 'desktop',
    },
    {
      id: 'fitforge',
      name: 'Fitness',
      description: 'Diet planner, nutrition tracking, and AI fitness coaching.',
      enabled: true,
      viewMode: 'desktop',
    },
    {
      id: 'career',
      name: 'Career',
      description: 'Job profile, preferences, resumes, and auto-apply.',
      enabled: true,
      viewMode: 'desktop',
    },
  ],
};
