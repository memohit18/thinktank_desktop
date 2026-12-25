import { toPhoneTabs } from '@/lib/navigation/phoneTabs';
import {
  Activity,
  CalendarDays,
  Dumbbell,
  LayoutDashboard,
  LineChart,
  Salad,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';

export type FitnessModuleNavId =
  | 'dashboard'
  | 'transformation'
  | 'setup'
  | 'nutrition'
  | 'diet'
  | 'meals'
  | 'workout'
  | 'progress'
  | 'analytics';

export const FITNESS_MODULE_NAV_ITEMS = [
  {
    id: 'dashboard' as const,
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/fitness/dashboard',
    disabled: false,
  },
  {
    id: 'transformation' as const,
    label: 'Transformation',
    icon: Sparkles,
    href: '/fitness/transformation',
    disabled: false,
  },
  {
    id: 'setup' as const,
    label: 'My Profile',
    icon: Dumbbell,
    href: '/fitness/setup?mode=edit',
    disabled: false,
  },
  {
    id: 'nutrition' as const,
    label: 'Nutrition',
    icon: UtensilsCrossed,
    href: '/fitness/food-preferences',
    disabled: false,
  },
  {
    id: 'diet' as const,
    label: 'Diet',
    icon: Salad,
    href: '/fitness/diet',
    disabled: false,
  },
  {
    id: 'meals' as const,
    label: 'Meals',
    icon: CalendarDays,
    href: '/fitness/meals',
    disabled: false,
  },
  {
    id: 'workout' as const,
    label: 'Workout',
    icon: Activity,
    href: '/fitness/workout',
    disabled: false,
  },
  {
    id: 'progress' as const,
    label: 'Progress',
    icon: LineChart,
    href: '/fitness/progress',
    disabled: false,
  },
] as const;

/** Same pages in the order and wording of the mobile design. */
const FITNESS_PHONE_TAB_LABELS: Partial<Record<FitnessModuleNavId, string>> = {
  dashboard: 'Today',
  meals: 'Meals',
  workout: 'Workout',
  diet: 'Diet',
  progress: 'Progress',
  transformation: 'Plan',
  nutrition: 'Food',
  setup: 'Profile',
};

export const FITNESS_PHONE_TABS = toPhoneTabs(
  FITNESS_MODULE_NAV_ITEMS,
  FITNESS_PHONE_TAB_LABELS,
);

/** Browser tab title for a fitness page, e.g. "Diet — Veyron". */
export function getFitnessPageTitle(id: FitnessModuleNavId): string {
  const item = FITNESS_MODULE_NAV_ITEMS.find((nav) => nav.id === id);
  return `${item?.label ?? 'Fitness'} — Veyron`;
}

export const FITNESS_SETUP_NAV_ITEMS = [
  {
    id: 'transformation' as const,
    label: 'Transformation',
    icon: LayoutDashboard,
    href: '/fitness/transformation',
    disabled: false,
  },
  {
    id: 'setup' as const,
    label: 'Onboarding',
    icon: Dumbbell,
    href: '/fitness/setup',
    disabled: false,
  },
  {
    id: 'nutrition' as const,
    label: 'Nutrition',
    icon: UtensilsCrossed,
    href: '/fitness/food-preferences',
    disabled: false,
  },
  {
    id: 'diet' as const,
    label: 'Diet',
    icon: Salad,
    href: '/fitness/diet',
    disabled: false,
  },
  {
    id: 'meals' as const,
    label: 'Meals',
    icon: CalendarDays,
    href: '/fitness/meals',
    disabled: false,
  },
  {
    id: 'progress' as const,
    label: 'Progress',
    icon: LineChart,
    href: '/fitness/progress',
    disabled: false,
  },
] as const;
