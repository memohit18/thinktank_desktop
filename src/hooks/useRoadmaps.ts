'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import type { Roadmap } from '@/lib/code/roadmapTypes';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useActivateRoadmapMutation,
  useGetRoadmapsQuery,
} from '@/lib/services/roadmapsApi';

export function useRoadmaps(options?: { skip?: boolean }) {
  const { showToast } = useToast();
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const { data, isLoading, isError, refetch } = useGetRoadmapsQuery(
    { page: 1, limit: 20 },
    options,
  );
  const [activateRoadmap] = useActivateRoadmapMutation();

  async function activate(roadmap: Roadmap) {
    if (roadmap.isActive || activatingId) return;

    setActivatingId(roadmap.roadmapId);

    try {
      await activateRoadmap(roadmap.roadmapId).unwrap();
      showToast(`"${roadmap.name}" is now active.`);
      void refetch();
    } catch (error) {
      showToast(
        getApiErrorMessage(error, 'Failed to activate roadmap.'),
        'error',
      );
    } finally {
      setActivatingId(null);
    }
  }

  const roadmaps = data?.items ?? [];

  return {
    roadmaps,
    activeRoadmap: roadmaps.find((roadmap) => roadmap.isActive),
    isLoading,
    isError,
    refetch,
    activatingId,
    activate,
  };
}
