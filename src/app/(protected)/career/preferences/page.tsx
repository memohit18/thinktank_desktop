import { Suspense } from 'react';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import CareerShell from '@/components/career/CareerShell';
import CareerPreferencesPage from '@/components/career/preferences/CareerPreferencesPage';

export default function CareerPreferencesRoutePage() {
  return (
    <CareerShell>
      <Suspense
        fallback={
          <CareerModuleShell activeNav="preferences">
            <div className="h-64 animate-pulse rounded-2xl bg-muted" />
          </CareerModuleShell>
        }
      >
        <CareerPreferencesPage />
      </Suspense>
    </CareerShell>
  );
}
