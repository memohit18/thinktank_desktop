import { toPhoneTabs } from '@/lib/navigation/phoneTabs';
import {
  Bot,
  Briefcase,
  Building2,
  FileText,
  LayoutDashboard,
  ListTodo,
  Mail,
  Radar,
  Search,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react';

export type CareerModuleNavId =
  | 'dashboard'
  | 'profile'
  | 'preferences'
  | 'resume'
  | 'jobs'
  | 'sources'
  | 'tasks'
  | 'outreach'
  | 'applications'
  | 'agents';

export const CAREER_MODULE_NAV_ITEMS = [
  {
    id: 'dashboard' as const,
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/career/dashboard',
    disabled: false,
  },
  {
    id: 'jobs' as const,
    label: 'Jobs',
    icon: Search,
    href: '/career/jobs',
    disabled: false,
  },
  {
    id: 'sources' as const,
    label: 'Discovery',
    icon: Radar,
    href: '/career/sources',
    disabled: false,
  },
  {
    id: 'tasks' as const,
    label: 'Tasks',
    icon: ListTodo,
    href: '/career/tasks',
    disabled: false,
  },
  {
    id: 'outreach' as const,
    label: 'Outreach',
    icon: Mail,
    href: '/career/outreach',
    disabled: false,
  },
  {
    id: 'applications' as const,
    label: 'Applications',
    icon: Briefcase,
    href: '/career/applications',
    disabled: false,
  },
  {
    id: 'agents' as const,
    label: 'Agents',
    icon: Bot,
    href: '/career/agents',
    disabled: false,
  },
  {
    id: 'profile' as const,
    label: 'Profile',
    icon: UserRound,
    href: '/career/profile',
    disabled: false,
  },
  {
    id: 'preferences' as const,
    label: 'Preferences',
    icon: SlidersHorizontal,
    href: '/career/preferences',
    disabled: false,
  },
  {
    id: 'resume' as const,
    label: 'Resume',
    icon: FileText,
    href: '/career/resume',
    disabled: false,
  },
] as const;

/** Same pages in the order and wording of the mobile design. */
export const CAREER_PHONE_TABS = toPhoneTabs(CAREER_MODULE_NAV_ITEMS, {
  dashboard: 'Overview',
  jobs: 'Jobs',
  outreach: 'Outreach',
  applications: 'Applications',
  sources: 'Discovery',
  tasks: 'Tasks',
  agents: 'Agents',
  profile: 'Profile',
  preferences: 'Preferences',
  resume: 'Resume',
});

export const CAREER_COMPANY_ICON = Building2;
