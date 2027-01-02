import EquipmentIcon from '@/components/fitness/training/EquipmentIcon';
import { FieldError, Segments, SMALL_CLASS } from '@/components/phone/kit';
import {
  HOME_EQUIPMENT_OPTIONS,
  WORKOUT_MODE_OPTIONS,
} from '@/lib/fitness/constants';
import type { HomeEquipment, WorkoutMode } from '@/lib/fitness/types';

const HINTS: Record<WorkoutMode, string> = {
  gym: 'Free weights, cables and machines.',
  home: 'Your plan only uses what you pick here.',
  calisthenics: 'No equipment at all.',
};

/** Where someone trains and, at home, what they own. Workouts are built on it. */
export default function TrainingPlace({
  mode,
  equipment,
  error,
  on = 'page',
  onModeChange,
  onEquipmentChange,
}: {
  mode: WorkoutMode | '';
  equipment: HomeEquipment[];
  error?: string;
  /** The surface behind the tiles. */
  on?: 'page' | 'card';
  onModeChange: (mode: WorkoutMode) => void;
  onEquipmentChange: (equipment: HomeEquipment[]) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className={`font-semibold ${SMALL_CLASS}`}>Where you train</p>
      <Segments
        label="Where you train"
        options={WORKOUT_MODE_OPTIONS}
        value={mode || null}
        onChange={onModeChange}
      />
      {mode ? (
        <p className={`text-foreground/75 ${SMALL_CLASS}`}>
          {mode === 'home' && !equipment.length
            ? 'Pick what you own. With nothing picked, you train with body weight.'
            : HINTS[mode]}
        </p>
      ) : null}
      <FieldError message={error} />
      {mode === 'home' ? (
        <div
          role="group"
          aria-label="Your equipment"
          className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-4"
        >
          {HOME_EQUIPMENT_OPTIONS.map(({ value, label }) => {
            const isOwned = equipment.includes(value);
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isOwned}
                onClick={() =>
                  onEquipmentChange(
                    isOwned
                      ? equipment.filter((item) => item !== value)
                      : [...equipment, value],
                  )
                }
                className={`flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-[1.25rem] px-1 py-2.5 text-center text-[13px] font-semibold leading-4 transition-colors ${
                  isOwned
                    ? 'bg-foreground text-background'
                    : on === 'page'
                      ? 'bg-card text-foreground'
                      : 'bg-muted text-foreground'
                }`}
              >
                <EquipmentIcon item={value} />
                {label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
