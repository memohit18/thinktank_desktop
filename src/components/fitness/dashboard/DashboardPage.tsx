'use client';

import HomeFitnessDashboard from '@/components/dashboard/HomeFitnessDashboard';
import FitnessModuleShell from '@/components/fitness/FitnessModuleShell';
import PhoneToday from '@/components/fitness/phone/PhoneToday';
import FitnessBackdrop from '@/components/fitness/phone/FitnessBackdrop';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';

export default function DashboardPage() {
  const isPhone = useIsMobileNav();
  return (
    <FitnessModuleShell
      activeNav="dashboard"
      backdrop={isPhone ? <FitnessBackdrop field="today" /> : null}
    >
      {isPhone ? <PhoneToday /> : <HomeFitnessDashboard />}
    </FitnessModuleShell>
  );
}
