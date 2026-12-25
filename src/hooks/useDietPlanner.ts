'use client';

import { useGetDietPlannerQuery } from '@/lib/services/dietApi';

export function useDietPlanner(date?: string) {
  const query = useGetDietPlannerQuery(date);

  return {
    planner: query.data ?? null,
    isLoading: query.isLoading || query.isUninitialized,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: query.refetch,
  };
}
