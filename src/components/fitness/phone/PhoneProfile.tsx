'use client';

import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import type { FitnessProfileViewProps } from '@/components/fitness/FitnessProfileView';
import { FitnessPage } from '@/components/fitness/phone/page';
import PlanWorkouts from '@/components/fitness/training/PlanWorkouts';
import {
  PhoneButton,
  PhoneLink,
  SMALL_CLASS,
  Stats,
  TITLE_CLASS,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import { getPhysiqueGoalFallbackImage } from '@/lib/fitness/physiqueGoalMapper';
import { buildFitnessReviewSectionsFromProfile } from '@/lib/fitness/reviewLabels';
import type { FitnessSetupStepId } from '@/lib/fitness/types';

/** Age, height and weight are the three stats at the top. */
const STAT_LABELS = ['Age', 'Height', 'Weight'];

/** Fitness, Profile tab. The desktop version is FitnessProfileView. */
export default function PhoneProfile({
  profile,
  onEdit,
  onDelete,
  isDeleting = false,
}: FitnessProfileViewProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const rows = buildFitnessReviewSectionsFromProfile(profile).flatMap(
    (section) =>
      section.items
        // The goal has its own card.
        .filter(
          (item) =>
            !STAT_LABELS.includes(item.label) && item.label !== 'Selected goal',
        )
        .map((item) => ({ ...item, step: section.id as FitnessSetupStepId })),
  );

  return (
    <FitnessPage>
      {profile.physiqueGoal ? (
        <GoalCard goal={profile.physiqueGoal} onEdit={() => onEdit('goal')} />
      ) : null}

      <Stats
        on="card"
        items={[
          { label: 'Age', value: profile.age || '–' },
          {
            label: 'Height',
            value: profile.heightCm ? `${profile.heightCm} cm` : '–',
          },
          {
            label: 'Weight',
            value: profile.weightKg ? `${profile.weightKg} kg` : '–',
          },
        ]}
      />

      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
        {rows.map((row) => (
          <li
            key={row.label}
            className="relative flex min-h-24 min-w-0 max-md:last:odd:col-span-2 flex-col justify-between gap-2 rounded-[1.375rem] bg-card p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className={`text-muted-foreground ${SMALL_CLASS}`}>
                {row.label}
              </p>
              {/* The whole tile is the target. */}
              <button
                type="button"
                aria-label={`Edit ${row.label.toLowerCase()}`}
                onClick={() => onEdit(row.step)}
                className="shrink-0 rounded-md after:absolute after:inset-0 after:rounded-[1.375rem]"
              >
                <Pencil className="size-4" aria-hidden />
              </button>
            </div>
            <p className="break-words text-[15px] font-semibold leading-5">
              {row.value}
            </p>
          </li>
        ))}
      </ul>

      <PlanWorkouts />

      <PhoneLink href="/fitness/transformation" tone="ink">
        View transformation plan
      </PhoneLink>
      <PhoneButton
        tone="danger"
        icon={Trash2}
        debounce={false}
        onClick={() => setIsConfirming(true)}
      >
        Delete fitness profile
      </PhoneButton>

      {isConfirming ? (
        <PhoneSheet
          title="Delete fitness profile?"
          onClose={() => setIsConfirming(false)}
          footer={
            <>
              <PhoneButton
                tone="danger"
                disabled={isDeleting}
                onClick={onDelete}
              >
                {isDeleting ? 'Deleting' : 'Delete fitness profile'}
              </PhoneButton>
              <PhoneButton
                tone="plain"
                debounce={false}
                onClick={() => setIsConfirming(false)}
              >
                Keep it
              </PhoneButton>
            </>
          }
        >
          <p className="text-sm leading-[21px] text-muted-foreground">
            Meals, progress and other data from it are removed. Your workout
            plan and finished workouts stay. You can set it up again afterwards.
          </p>
        </PhoneSheet>
      ) : null}
    </FitnessPage>
  );
}

function GoalCard({
  goal,
  onEdit,
}: {
  goal: NonNullable<FitnessProfileViewProps['profile']['physiqueGoal']>;
  onEdit: () => void;
}) {
  const fallback = getPhysiqueGoalFallbackImage(goal.title);
  const [src, setSrc] = useState(goal.imageUrl ?? fallback);
  return (
    <section className="flex items-center gap-4 rounded-[1.75rem] bg-inverse p-4 text-inverse-foreground">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        onError={() => setSrc(fallback)}
        className="h-28 w-[92px] shrink-0 rounded-2xl bg-muted object-cover"
      />
      <div className="min-w-0">
        <p className={`opacity-70 ${SMALL_CLASS}`}>Physique goal</p>
        <h1 className={TITLE_CLASS}>{goal.title}</h1>
        <p className={`mt-1 opacity-70 ${SMALL_CLASS}`}>
          {goal.description}
        </p>
        <PhoneButton
          tone="accent"
          size="sm"
          className="mt-3"
          onClick={onEdit}
        >
          Change goal
        </PhoneButton>
      </div>
    </section>
  );
}
