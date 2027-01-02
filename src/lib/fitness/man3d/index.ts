import { exerciseKey } from '@/lib/fitness/workout/exerciseSteps';
import { CORE_AND_CARDIO } from './core';
import { LOWER_BODY } from './lowerBody';
import type { Move3d } from './move';
import { UPPER_BODY } from './upperBody';

// Everything 3D is large: load this folder with import() only.
export { getStage } from './stage';

export const MOVES_3D: Record<string, Move3d> = {
  ...UPPER_BODY,
  ...LOWER_BODY,
  ...CORE_AND_CARDIO,
};

const BY_KEY = new Map(
  Object.entries(MOVES_3D).map(([name, move]) => [exerciseKey(name), move]),
);

/** The 3D movement of an exercise, by any spelling of its name. */
export const move3dOf = (name: string) => BY_KEY.get(exerciseKey(name));
