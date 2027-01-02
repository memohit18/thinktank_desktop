import { ScanSearch } from 'lucide-react';
import {
  Card,
  CARD_TITLE_CLASS,
  PhoneButton,
  SMALL_CLASS,
  Tag,
} from '@/components/phone/kit';
import { formatDay } from '@/lib/phoneFormat';
import type {
  PhotoCheck as Check,
  ProgressPhotoSet,
} from '@/lib/fitness/progress/types';

const CHANGES = {
  start: { label: 'Start', tone: 'soft' },
  better: { label: 'Better', tone: 'good' },
  same: { label: 'Same', tone: 'soft' },
  less: { label: 'Less', tone: 'medium' },
  unclear: { label: 'Unclear', tone: 'soft' },
} as const;

/** What the AI sees in a photo set, or the button that asks for it. */
export default function PhotoCheck({
  set,
  isFirstSet,
  isChecking,
  onCheck,
}: {
  set: ProgressPhotoSet;
  isFirstSet: boolean;
  isChecking: boolean;
  onCheck: (id: string) => Promise<unknown>;
}) {
  if (set.check) return <Result check={set.check} />;
  if (!set.isPrivate) return null;
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className={CARD_TITLE_CLASS}>
          {isFirstSet ? 'Your starting point' : 'What changed?'}
        </h2>
        <p className="mt-1.5 text-sm leading-[21px] text-muted-foreground">
          {isFirstSet
            ? 'AI describes where you start and what to train first.'
            : 'AI compares these photos with your first and previous ones.'}{' '}
          Your photos, weight and workout results are sent to Google Gemini for
          this. Nothing is sent until you tap Analyse.
        </p>
      </div>
      <PhoneButton
        icon={ScanSearch}
        disabled={isChecking}
        onClick={() => void onCheck(set.id)}
      >
        {isChecking ? 'Looking at your photos' : 'Analyse'}
      </PhoneButton>
    </Card>
  );
}

function Result({ check }: { check: Check }) {
  const { weightKg, weightChangeKg, workoutsSince } = check;
  const facts = [
    weightKg === null ? null : { value: `${weightKg} kg`, label: 'Weight' },
    weightChangeKg === null
      ? null
      : {
          value: `${weightChangeKg > 0 ? '+' : ''}${weightChangeKg} kg`,
          label: 'Change',
        },
    workoutsSince === null
      ? null
      : { value: `${workoutsSince}`, label: 'Workouts' },
  ].filter((fact) => fact !== null);
  const since = check.comparedWith ? formatDay(check.comparedWith) : null;

  return (
    <section aria-label="AI photo check" className="flex flex-col gap-2.5">
      <Card>
        <h2 className={CARD_TITLE_CLASS}>
          {since ? `Since ${since}` : 'Your starting point'}
        </h2>
        <p className="mt-1.5 text-sm leading-[21px]">{check.summary}</p>
        {facts.length ? (
          <dl className="mt-4 flex gap-2">
            {facts.map(({ value, label }) => (
              <div
                key={label}
                className="flex min-w-0 flex-1 flex-col-reverse rounded-2xl bg-muted px-3 py-2.5"
              >
                <dt className={`text-muted-foreground ${SMALL_CLASS}`}>
                  {label}
                </dt>
                <dd className="text-[17px] font-bold leading-6">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Card>

      {check.areas.length ? (
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
          {check.areas.map(({ area, change, note }) => (
            <li
              key={area}
              // An odd last tile fills its row on a phone.
              className="rounded-[1.375rem] bg-card p-4 last:odd:col-span-2 md:last:odd:col-span-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <h3 className="text-base font-semibold leading-[22px]">
                  {area}
                </h3>
                <Tag tone={CHANGES[change].tone}>{CHANGES[change].label}</Tag>
              </div>
              <p className={`mt-2 text-muted-foreground ${SMALL_CLASS}`}>
                {note}
              </p>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="rounded-[1.375rem] bg-accent p-[18px] text-accent-foreground">
        <h3 className="text-base font-semibold leading-[22px]">Train next</h3>
        <p className="mt-1 text-sm leading-[21px]">{check.focus}</p>
      </div>
      {check.photoTip ? (
        <p className={`px-1 text-muted-foreground ${SMALL_CLASS}`}>
          Next photo: {check.photoTip}
        </p>
      ) : null}
    </section>
  );
}
