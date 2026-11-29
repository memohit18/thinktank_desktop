'use client';

import HomeFitnessDashboard from '@/components/dashboard/HomeFitnessDashboard';
import FitnessModuleShell from '@/components/fitness/FitnessModuleShell';

export default function DashboardPage() {
  return (
    <FitnessModuleShell activeNav="dashboard">
      <HomeFitnessDashboard />
    </FitnessModuleShell>
  );
}
