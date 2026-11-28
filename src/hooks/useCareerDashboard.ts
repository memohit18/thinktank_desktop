'use client';

import { formatSalaryRangeLpa } from '@/lib/career/careerResponse';
import type { CareerDashboard } from '@/lib/career/types';
import { useGetCareerOverviewQuery } from '@/lib/services/careerApi';
import { RTK_QUERY_STABLE_CACHE } from '@/lib/services/rtkQueryDefaults';

/**
 * Single overview request + stable cache.
 * Avoids the previous 4× fresh refetch waterfall that made Career feel slow.
 */
export function useCareerDashboard() {
  const overviewQuery = useGetCareerOverviewQuery(
    undefined,
    RTK_QUERY_STABLE_CACHE,
  );

  const overview = overviewQuery.data;
  const profile = overview?.profile ?? null;
  const preferences = overview?.preferences ?? null;
  const resumes = overview?.resumes ?? [];
  const defaultResume = resumes.find((resume) => resume.isDefault);

  const composed: CareerDashboard | null =
    profile || preferences || resumes.length > 0
      ? {
          status: profile?.isActive === false ? 'INACTIVE' : 'ACTIVE',
          defaultResumeTitle: defaultResume?.title ?? null,
          preferredRoles: preferences?.preferredRoles ?? [],
          preferredSalaryLabel: formatSalaryRangeLpa(
            preferences?.minSalary ?? profile?.expectedMinCtc,
            preferences?.maxSalary ?? profile?.expectedMaxCtc,
          ),
          autoApply: preferences?.autoApply ?? false,
        }
      : null;

  const isLoading = overviewQuery.isLoading && !composed;

  return {
    dashboard: composed,
    roleLabels: composed?.preferredRoles ?? [],
    isLoading,
    isError: overviewQuery.isError && !composed,
    isFetching: overviewQuery.isFetching,
    refetch: () => {
      void overviewQuery.refetch();
    },
  };
}
