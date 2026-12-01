'use client';

import { use } from 'react';
import CareerJobDetailPage from '@/components/career/jobs/CareerJobDetailPage';

export default function CareerJobDetailRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <CareerJobDetailPage jobPostingId={id} />;
}
