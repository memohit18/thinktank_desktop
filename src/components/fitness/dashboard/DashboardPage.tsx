'use client';

import HomeFitnessDashboard from '@/components/dashboard/HomeFitnessDashboard';
import FitnessModuleShell from '@/components/fitness/FitnessModuleShell';
import PhoneToday from '@/components/fitness/phone/PhoneToday';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';

export default function DashboardPage() {
  const isPhone = useIsMobileNav();
  return (
    <FitnessModuleShell activeNav="dashboard">
      {isPhone ? <PhoneToday /> : <HomeFitnessDashboard />}
    </FitnessModuleShell>
  );
}
