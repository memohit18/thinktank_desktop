import { describe, expect, it } from 'vitest';
import { exerciseSteps } from './exerciseSteps';
import { normalizeWorkoutExercise } from './workoutResponse';

const GIFS = 'https://cdn.algoarena.co.in/catalog/workout-gifs';
const clipOf = (name: string, imageUrl: string | null) =>
  normalizeWorkoutExercise({ id: 'e', exercise: { name, imageUrl } })?.imageUrl;

describe('exerciseSteps', () => {
  it('reads other spellings of a name', () => {
    expect(exerciseSteps('push-up')).toEqual(exerciseSteps('Push Ups'));
    expect(exerciseSteps('Decline Sit-Ups')).toHaveLength(3);
  });

  it('has nothing for an exercise it does not know', () => {
    expect(exerciseSteps('Leg Press')).toEqual([]);
  });
});

describe('the clip of an exercise', () => {
  it('is not guessed when the server has none', () => {
    expect(clipOf('Jump Squats', null)).toBeNull();
  });

  it.each(['Calf Raises', 'Plank', 'Barbell Squats'])(
    'is hidden for %s, which shows a wrong movement',
    (name) => expect(clipOf(name, `${GIFS}/v2/any.gif`)).toBeNull(),
  );

  it('stays for a right one', () => {
    expect(clipOf('Pull Ups', `${GIFS}/v2/pull-ups.gif`)).toBe(
      `${GIFS}/v2/pull-ups.gif`,
    );
    expect(clipOf('Dumbbell Flyes', `${GIFS}/v2/dumbbell-flyes.gif`)).toBe(
      `${GIFS}/v9/dumbbell-flyes.gif`,
    );
    expect(clipOf('Plank', 'https://example.com/plank.gif')).toBe(
      'https://example.com/plank.gif',
    );
  });
});
