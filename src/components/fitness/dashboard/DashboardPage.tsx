'use client';

import HomeFitnessDashboard from '@/components/dashboard/HomeFitnessDashboard';
import FitnessModuleShell from '@/components/fitness/FitnessModuleShell';
import PhoneToday from '@/components/fitness/phone/PhoneToday';
import TodayBackdrop from '@/components/fitness/phone/today/TodayBackdrop';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';

export default function DashboardPage() {
  const isPhone = useIsMobileNav();
  return (
    <FitnessModuleShell
      activeNav="dashboard"
      backdrop={isPhone ? <TodayBackdrop /> : null}
    >
      {isPhone ? <PhoneToday /> : <HomeFitnessDashboard />}
    </FitnessModuleShell>
  );
}
