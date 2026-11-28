import { Suspense } from 'react';
import CareerModuleShell from '@/components/career/CareerModuleShell';
import CareerShell from '@/components/career/CareerShell';
import CareerResumePage from '@/components/career/resume/CareerResumePage';

export default function CareerResumeRoutePage() {
  return (
    <CareerShell>
      <Suspense
        fallback={
          <CareerModuleShell activeNav="resume">
            <div className="h-64 animate-pulse rounded-2xl bg-muted" />
          </CareerModuleShell>
        }
      >
        <CareerResumePage />
      </Suspense>
    </CareerShell>
  );
}
