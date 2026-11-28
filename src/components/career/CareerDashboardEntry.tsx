'use client';

import CareerShell from '@/components/career/CareerShell';
import CareerDashboardPage from '@/components/career/dashboard/CareerDashboardPage';

/** Keep-alive entry for Personal → Career. */
export default function CareerDashboardEntry() {
  return (
    <CareerShell>
      <CareerDashboardPage />
    </CareerShell>
  );
}
