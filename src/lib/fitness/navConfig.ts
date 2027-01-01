import {
  Activity,
  CalendarDays,
  Clock,
  Dumbbell,
  Flag,
  LayoutDashboard,
  LineChart,
  Salad,
  Sparkles,
  TrendingUp,
  UserRound,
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

/** The five tabs of the phone bottom bar. */
export const FITNESS_PHONE_TABS = [
  { id: 'dashboard', label: 'Today', icon: Clock, href: '/fitness/dashboard' },
  { id: 'workout', label: 'Train', icon: Dumbbell, href: '/fitness/workout' },
  { id: 'meals', label: 'Eat', icon: Salad, href: '/fitness/meals' },
  {
    id: 'transformation',
    label: 'Plan',
    icon: Flag,
    href: '/fitness/transformation',
  },
  {
    id: 'progress',
    label: 'Progress',
    icon: TrendingUp,
    href: '/fitness/progress',
  },
] as const;

/** Fitness pages without a tab. The square button in the bottom bar has them. */
export const FITNESS_PHONE_MORE = [
  { id: 'diet', label: 'Diet', icon: CalendarDays, href: '/fitness/diet' },
  {
    id: 'nutrition',
    label: 'Food',
    icon: UtensilsCrossed,
    href: '/fitness/food-preferences',
  },
  {
    id: 'setup',
    label: 'Profile',
    icon: UserRound,
    href: '/fitness/setup?mode=edit',
  },
] as const;

export function isFitnessPhonePageActive(href: string, pathname: string) {
  return pathname === href.split('?')[0];
}

/** Name of a fitness page in the phone top bar, e.g. "Eat". */
export function getFitnessPhoneTitle(pathname: string): string {
  return (
    [...FITNESS_PHONE_TABS, ...FITNESS_PHONE_MORE].find(({ href }) =>
      isFitnessPhonePageActive(href, pathname),
    )?.label ?? 'Fitness'
  );
}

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
