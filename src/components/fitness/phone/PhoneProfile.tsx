'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { FitnessProfileViewProps } from '@/components/fitness/FitnessProfileView';
import {
  LIST_CLASS,
  PhoneButton,
  PhoneLink,
  PhonePage,
  ROW_CLASS,
  SMALL_CLASS,
  Stats,
  TextButton,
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
    <PhonePage>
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

      <ul className={LIST_CLASS}>
        {rows.map((row) => (
          <li key={row.label} className={ROW_CLASS}>
            <span className="min-w-0 flex-1">
              <span className={`block text-muted-foreground ${SMALL_CLASS}`}>
                {row.label}
              </span>
              <span className="mt-0.5 block text-sm font-semibold leading-5">
                {row.value}
              </span>
            </span>
            <TextButton
              className="-mr-2 min-h-11 px-2"
              aria-label={`Edit ${row.label.toLowerCase()}`}
              onClick={() => onEdit(row.step)}
            >
              Edit
            </TextButton>
          </li>
        ))}
      </ul>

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
    </PhonePage>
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
    <section className="flex items-center gap-4 rounded-[1.375rem] bg-card p-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        onError={() => setSrc(fallback)}
        className="h-28 w-[92px] shrink-0 rounded-2xl bg-muted object-cover"
      />
      <div className="min-w-0">
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>Physique goal</p>
        <h1 className={TITLE_CLASS}>{goal.title}</h1>
        <p className={`mt-1 text-muted-foreground ${SMALL_CLASS}`}>
          {goal.description}
        </p>
        <TextButton className="mt-2" onClick={onEdit}>
          Change goal
        </TextButton>
      </div>
    </section>
  );
}
