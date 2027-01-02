'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import type { WorkoutSession } from '@/lib/fitness/workout/types';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useEndWorkoutSessionMutation,
  useGetActiveWorkoutSessionQuery,
  useGetWorkoutSessionQuery,
  usePauseWorkoutSessionMutation,
  useResumeWorkoutSessionMutation,
  useStartWorkoutSessionMutation,
} from '@/lib/services/workoutApi';

type LocalStatus = 'idle' | 'active' | 'paused' | 'finished';

function mapSessionStatus(session?: WorkoutSession | null): LocalStatus {
  if (!session) return 'idle';
  const status = String(session.status).toLowerCase();
  if (status === 'paused') return 'paused';
  if (status === 'completed' || status === 'finished' || status === 'ended') {
    return 'finished';
  }
  // The backend uses "partial" both for a running session with logged sets and
  // for one finished early; only the finished one has an end time.
  if (status === 'partial') return session.endedAt ? 'finished' : 'active';
  if (status === 'active' || status === 'in_progress' || status === 'started') {
    return 'active';
  }
  return 'idle';
}

export function useWorkoutSession(workoutPlanDayId?: string | null) {
  const { showToast } = useToast();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [status, setStatus] = useState<LocalStatus>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hydratedRef = useRef(false);

  const [startSession, startState] = useStartWorkoutSessionMutation();
  const [pauseSession, pauseState] = usePauseWorkoutSessionMutation();
  const [resumeSession, resumeState] = useResumeWorkoutSessionMutation();
  const [endSession, endState] = useEndWorkoutSessionMutation();
  const activeSessionQuery = useGetActiveWorkoutSessionQuery();
  const sessionQuery = useGetWorkoutSessionQuery(sessionId ?? '', {
    skip: !sessionId,
  });

  useEffect(() => {
    if (hydratedRef.current) return;
    const active = activeSessionQuery.data;
    if (!active?.sessionId) return;
    const mapped = mapSessionStatus(active);
    if (mapped === 'finished' || mapped === 'idle') return;
    hydratedRef.current = true;
    setSessionId(active.sessionId);
    setStatus(mapped);
    if (active.durationSeconds != null) {
      setElapsedSeconds(active.durationSeconds);
    } else if (active.durationMinutes != null) {
      setElapsedSeconds(active.durationMinutes * 60);
    }
  }, [activeSessionQuery.data]);
  // Not `data`, which still holds the previous session after a new one starts.
  const session = sessionQuery.currentData;
  useEffect(() => {
    if (session) {
      setStatus(mapSessionStatus(session));
      if (session.durationSeconds != null) {
        setElapsedSeconds(session.durationSeconds);
      } else if (session.durationMinutes != null) {
        setElapsedSeconds(session.durationMinutes * 60);
      }
    }
  }, [session]);

  useEffect(() => {
    if (status !== 'active') {
      if (tickRef.current) clearInterval(tickRef.current);
      tickRef.current = null;
      return;
    }
    tickRef.current = setInterval(() => {
      setElapsedSeconds((value) => value + 1);
    }, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [status]);

  const start = useCallback(async () => {
    try {
      const session = await startSession(workoutPlanDayId || undefined).unwrap();
      if (!session?.sessionId) {
        showToast('Could not start workout session.', 'error');
        return null;
      }
      if (session.endedAt) {
        showToast(
          'The server returned a workout that already ended, so a new one was not started.',
          'error',
        );
        return null;
      }
      setSessionId(session.sessionId);
      setStatus('active');
      setElapsedSeconds(session.durationSeconds ?? 0);
      showToast('Workout started.');
      return session;
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to start workout.'), 'error');
      return null;
    }
  }, [showToast, startSession, workoutPlanDayId]);

  const pause = useCallback(async () => {
    if (!sessionId) {
      setStatus('paused');
      return true;
    }
    try {
      await pauseSession(sessionId).unwrap();
      setStatus('paused');
      showToast('Workout paused.');
      return true;
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to pause workout.'), 'error');
      return false;
    }
  }, [pauseSession, sessionId, showToast]);

  const resume = useCallback(async () => {
    if (!sessionId) {
      setStatus('active');
      return true;
    }
    try {
      await resumeSession(sessionId).unwrap();
      setStatus('active');
      showToast('Workout resumed.');
      return true;
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to resume workout.'), 'error');
      return false;
    }
  }, [resumeSession, sessionId, showToast]);

  const finish = useCallback(
    async (options?: { force?: boolean; caloriesBurned?: number }) => {
      if (!sessionId) {
        setStatus('finished');
        return true;
      }
      try {
        await endSession({
          sessionId,
          durationMinutes: Math.max(1, Math.round(elapsedSeconds / 60)),
          caloriesBurned: options?.caloriesBurned,
          force: options?.force,
        }).unwrap();
        setStatus('finished');
        showToast('Workout finished.');
        return true;
      } catch (error) {
        showToast(
          getApiErrorMessage(error, 'Failed to finish workout.'),
          'error',
        );
        return false;
      }
    },
    [elapsedSeconds, endSession, sessionId, showToast],
  );

  /** Puts a finished session away. */
  const reset = useCallback(() => {
    setSessionId(null);
    setStatus('idle');
    setElapsedSeconds(0);
  }, []);

  return {
    sessionId,
    session: session ?? null,
    status,
    elapsedSeconds,
    isStarting: startState.isLoading,
    isPausing: pauseState.isLoading,
    isResuming: resumeState.isLoading,
    isEnding: endState.isLoading,
    start,
    pause,
    resume,
    finish,
    reset,
    setSessionId,
    refetchSession: sessionQuery.refetch,
  };
}
