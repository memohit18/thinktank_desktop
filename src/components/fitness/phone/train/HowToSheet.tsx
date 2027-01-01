import { Stats } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { describeTarget } from '@/lib/fitness/workout/training';
import type { WorkoutExercise } from '@/lib/fitness/workout/types';

/** One exercise: the movement, the target and the coach's notes. */
export default function HowToSheet({
  exercise,
  onClose,
}: {
  exercise: WorkoutExercise;
  onClose: () => void;
}) {
  return (
    <PhoneSheet title={exercise.name} onClose={onClose}>
      {exercise.imageUrl ? (
        // A plain image keeps the GIF moving.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={exercise.imageUrl}
          alt={`${exercise.name} movement`}
          className="mx-auto aspect-square w-full max-w-80 shrink-0 rounded-[1.25rem] bg-[#F4E7D4] object-cover"
        />
      ) : null}
      <Stats
        on="soft"
        columns={2}
        items={[
          { label: 'Target', value: describeTarget(exercise) },
          {
            label: 'Rest',
            value: exercise.restSeconds ? `${exercise.restSeconds} s` : '–',
          },
        ]}
      />
      {exercise.notes ? (
        <p className="text-sm leading-[21px]">{exercise.notes}</p>
      ) : null}
    </PhoneSheet>
  );
}
