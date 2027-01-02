'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import {
  Armchair,
  Check,
  ChartLine,
  ChevronLeft,
  Dumbbell,
  Footprints,
  PersonStanding,
  RefreshCw,
  Sparkles,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import GoalStep from '@/components/fitness/setup/steps/GoalStep';
import TrainingPlace from '@/components/fitness/training/TrainingPlace';
import {
  Bar,
  Card,
  Chips,
  Field,
  FieldError,
  Hero,
  IconTile,
  LIST_CLASS,
  PhoneButton,
  ROW_CLASS,
  RoundButton,
  RowText,
  Segments,
  Slider,
  SMALL_CLASS,
  Tag,
  TextButton,
} from '@/components/phone/kit';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import Button from '@/components/ui/Button';
import type { FitnessSetupForm } from '@/hooks/useFitnessSetup';
import {
  ACTIVITY_LEVEL_OPTIONS,
  DIET_TYPE_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  FITNESS_SETUP_STEPS,
  GENDER_OPTIONS,
  WORKOUT_DAYS_OPTIONS,
} from '@/lib/fitness/constants';
import { parseFormNumber } from '@/lib/fitness/formUtils';
import { getPhysiqueGoalFallbackImage } from '@/lib/fitness/physiqueGoalMapper';
import { buildFitnessReviewSections } from '@/lib/fitness/reviewLabels';
import { ALLERGY_QUICK_TAGS } from '@/lib/fitness/stepMeta';
import { BODY_METRICS } from '@/lib/fitness/transformation/constants';
import type {
  ActivityLevel,
  FitnessSetupFormValues,
  FitnessSetupStepId,
  PhysiqueGoal,
} from '@/lib/fitness/types';

const STEP_COPY: Record<
  Exclude<FitnessSetupStepId, 'welcome'>,
  { title: string; message: string }
> = {
  'basic-info': {
    title: 'Tell us about you',
    message: 'We use this to work out your daily energy needs.',
  },
  activity: {
    title: 'How active are you?',
    message: 'Think about a normal week, not your best one.',
  },
  goal: {
    title: 'Pick the physique you want',
    message: 'Your targets and training split follow this choice.',
  },
  diet: {
    title: 'How do you eat and train?',
    message: 'You can change any of this later.',
  },
  allergy: {
    title: 'Anything you cannot eat?',
    message: 'We keep these out of every meal we suggest.',
  },
  review: {
    title: 'Check your answers',
    message: 'Next we build your meals and workouts from these.',
  },
};

const BENEFITS = [
  {
    icon: RefreshCw,
    title: 'Plans that adapt',
    hint: 'Meals and workouts follow your progress',
  },
  {
    icon: ChartLine,
    title: 'Real targets',
    hint: 'Macros and training based on your metrics',
  },
  {
    icon: Sparkles,
    title: 'A coach on call',
    hint: 'Ask about meals, form or travel days',
  },
] as const;

type Errors = Partial<Record<string, string>>;

type PhoneSetupProps = {
  form: FitnessSetupForm;
  step: FitnessSetupStepId;
  errors: Errors;
  goals: PhysiqueGoal[];
  isGoalsLoading: boolean;
  isGoalsError: boolean;
  onRetryGoals: () => void;
  nextLabel: string;
  newPlanChoice: ReactNode;
  isSubmitting: boolean;
  onBack: () => void;
  onNext: () => void;
  onEditStep: (step: FitnessSetupStepId) => void;
};

/** The setup questions on phones. FitnessSetupWizard holds the answers. */
export default function PhoneSetup({
  form,
  step,
  errors,
  goals,
  isGoalsLoading,
  isGoalsError,
  onRetryGoals,
  nextLabel,
  newPlanChoice,
  isSubmitting,
  onBack,
  onNext,
  onEditStep,
}: PhoneSetupProps) {
  const nextButton = (
    <PhoneButton
      disabled={isSubmitting}
      icon={step === 'review' ? Sparkles : undefined}
      onClick={onNext}
    >
      {isSubmitting ? 'Saving' : nextLabel}
    </PhoneButton>
  );

  if (step === 'welcome') {
    return (
      <PhoneFullScreen header={<SkipHeader />} footer={nextButton}>
        <Hero>
          <Dumbbell className="size-10" aria-hidden />
          <h1 className="mt-5 text-[40px] font-bold leading-[44px] tracking-[-1px]">
            A plan built around your body.
          </h1>
          <p className="mt-5 text-sm leading-[21px]">
            Answer a few questions and get meals, workouts and targets that
            change as you do.
          </p>
        </Hero>
        <ul className={LIST_CLASS}>
          {BENEFITS.map((benefit) => (
            <li key={benefit.title} className={ROW_CLASS}>
              <IconTile icon={benefit.icon} />
              <RowText title={benefit.title} hint={benefit.hint} />
            </li>
          ))}
        </ul>
      </PhoneFullScreen>
    );
  }

  const total = FITNESS_SETUP_STEPS.length - 1;
  const number = FITNESS_SETUP_STEPS.findIndex((item) => item.id === step);

  return (
    <PhoneFullScreen
      // Each step starts at the top.
      key={step}
      footer={nextButton}
      header={
        <div className="flex items-center gap-3">
          <RoundButton
            icon={ChevronLeft}
            label="Back"
            tone="card"
            debounce={false}
            onClick={onBack}
          />
          <div className="flex-1">
            <Bar label="Setup progress" value={number} max={total} />
          </div>
          <span className="text-sm font-semibold">
            {number} of {total}
          </span>
        </div>
      }
    >
      <div>
        <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
          {STEP_COPY[step].title}
        </h1>
        <p className="mt-1.5 text-sm leading-[21px] text-muted-foreground">
          {STEP_COPY[step].message}
        </p>
      </div>
      {step === 'basic-info' ? <Basics form={form} errors={errors} /> : null}
      {step === 'activity' ? <Activity form={form} errors={errors} /> : null}
      {step === 'goal' ? (
        <GoalStep
          form={form}
          goals={goals}
          isLoading={isGoalsLoading}
          isError={isGoalsError}
          onRetry={onRetryGoals}
          error={errors.physiqueGoalId ?? errors.fitnessGoal}
        />
      ) : null}
      {step === 'diet' ? <DietAndTraining form={form} errors={errors} /> : null}
      {step === 'allergy' ? <Allergies form={form} errors={errors} /> : null}
      {step === 'review' ? (
        <>
          {newPlanChoice}
          <Review
            values={form.getValues()}
            goals={goals}
            onEditStep={onEditStep}
          />
        </>
      ) : null}
    </PhoneFullScreen>
  );
}

export function SkipHeader() {
  return (
    <div className="flex min-h-11 items-center justify-end">
      <Link
        href="/dashboard"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-muted-foreground"
      >
        Skip for now
      </Link>
    </div>
  );
}

function Group({
  title,
  error,
  children,
}: {
  title: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className={`font-semibold ${SMALL_CLASS}`}>{title}</p>
      {children}
      <FieldError message={error} />
    </div>
  );
}

type StepProps = { form: FitnessSetupForm; errors: Errors };

type NumberField =
  | 'age'
  | 'heightCm'
  | 'targetWeightKg'
  | 'targetBodyFatPercent';

function NumberInput({
  form,
  errors,
  name,
  label,
  placeholder,
}: StepProps & { name: NumberField; label: string; placeholder?: string }) {
  return (
    <Field
      on="page"
      type="number"
      label={label}
      placeholder={placeholder}
      value={String(form.watch(name))}
      error={errors[name]}
      onChange={(value) =>
        form.setValue(name, parseFormNumber(value), { shouldDirty: true })
      }
    />
  );
}

function Basics({ form, errors }: StepProps) {
  const weight = form.watch('weightKg');
  const height = form.watch('heightCm');
  const bmi = weight && height ? weight / (height / 100) ** 2 : null;
  const range = BODY_METRICS.find(({ id }) => id === 'bmi')?.getBadge?.({
    bmi: bmi ?? 0,
  });

  return (
    <>
      <Group title="Gender" error={errors.gender}>
        <Chips
          on="page"
          label="Gender"
          options={GENDER_OPTIONS}
          value={form.watch('gender') || null}
          onChange={(value) =>
            form.setValue('gender', value, { shouldDirty: true })
          }
        />
      </Group>
      <div className="grid grid-cols-2 gap-3">
        <NumberInput form={form} errors={errors} name="age" label="Age" />
        <NumberInput
          form={form}
          errors={errors}
          name="heightCm"
          label="Height (cm)"
        />
      </div>
      <Slider
        label="Weight"
        unit="kg"
        min={40}
        max={150}
        step={0.1}
        value={weight === '' ? null : weight}
        error={errors.weightKg}
        onChange={(value) =>
          form.setValue('weightKg', value, { shouldDirty: true })
        }
      />
      {bmi && range ? (
        <Card className="flex items-center justify-between gap-3">
          <p className="text-base font-semibold leading-[22px]">
            Your BMI is {bmi.toFixed(1)}
          </p>
          <Tag tone={range.tone === 'success' ? 'accent' : 'soft'}>
            {range.label}
          </Tag>
        </Card>
      ) : null}
    </>
  );
}

const ACTIVITY_ICONS: Record<ActivityLevel, LucideIcon> = {
  sedentary: Armchair,
  light: Footprints,
  moderate: PersonStanding,
  active: Zap,
  athlete: Trophy,
};

const ACTIVITY_HINTS: Record<ActivityLevel, string> = {
  sedentary: 'Little or no exercise',
  light: '1 to 3 days a week',
  moderate: '3 to 5 days a week',
  active: 'Hard exercise 6 to 7 days a week',
  athlete: 'Very hard exercise or a physical job',
};

function Activity({ form, errors }: StepProps) {
  const selected = form.watch('activityLevel');
  return (
    <div className="flex flex-col gap-2.5" role="group" aria-label="Activity">
      {ACTIVITY_LEVEL_OPTIONS.map(({ value, label }) => {
        const isSelected = value === selected;
        return (
          <Button
            key={value}
            variant="none"
            debounce={false}
            aria-pressed={isSelected}
            onClick={() =>
              form.setValue('activityLevel', value, { shouldDirty: true })
            }
            className={`flex items-center gap-3 rounded-[1.375rem] p-4 text-left ${
              isSelected ? 'bg-foreground text-background' : 'bg-card'
            }`}
          >
            <span className={isSelected ? '' : 'text-foreground'}>
              <IconTile
                icon={ACTIVITY_ICONS[value]}
                tone={isSelected ? 'accent' : 'soft'}
              />
            </span>
            <span className="flex-1">
              <span className="block text-base font-semibold leading-[22px]">
                {label}
              </span>
              <span className={`block opacity-70 ${SMALL_CLASS}`}>
                {ACTIVITY_HINTS[value]}
              </span>
            </span>
            {isSelected ? <Check className="size-5" aria-hidden /> : null}
          </Button>
        );
      })}
      <FieldError message={errors.activityLevel} />
    </div>
  );
}

function DietAndTraining({ form, errors }: StepProps) {
  return (
    <>
      <Group title="Diet type" error={errors.dietType}>
        <Chips
          on="page"
          label="Diet type"
          options={DIET_TYPE_OPTIONS}
          value={form.watch('dietType') || null}
          onChange={(value) =>
            form.setValue('dietType', value, { shouldDirty: true })
          }
        />
      </Group>
      <Group title="Workout experience" error={errors.workoutExperience}>
        <Segments
          label="Workout experience"
          options={EXPERIENCE_LEVEL_OPTIONS}
          value={form.watch('workoutExperience') || null}
          onChange={(value) =>
            form.setValue('workoutExperience', value, { shouldDirty: true })
          }
        />
      </Group>
      <Group title="Workout days a week" error={errors.workoutDaysPerWeek}>
        <Chips
          on="page"
          label="Workout days a week"
          options={WORKOUT_DAYS_OPTIONS.map((days) => ({
            value: days,
            label: String(days),
          }))}
          value={form.watch('workoutDaysPerWeek') || null}
          onChange={(value) =>
            form.setValue('workoutDaysPerWeek', value, { shouldDirty: true })
          }
        />
      </Group>
      <TrainingPlace
        mode={form.watch('workoutMode')}
        equipment={form.watch('equipmentAvailable')}
        error={errors.workoutMode}
        onModeChange={(value) =>
          form.setValue('workoutMode', value, { shouldDirty: true })
        }
        onEquipmentChange={(value) =>
          form.setValue('equipmentAvailable', value, { shouldDirty: true })
        }
      />
      <div className="grid grid-cols-2 gap-3">
        <NumberInput
          form={form}
          errors={errors}
          name="targetWeightKg"
          label="Target weight (kg)"
          placeholder="Optional"
        />
        <NumberInput
          form={form}
          errors={errors}
          name="targetBodyFatPercent"
          label="Target body fat (%)"
          placeholder="Optional"
        />
      </div>
    </>
  );
}

const splitList = (text: string) =>
  text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

function Allergies({ form, errors }: StepProps) {
  const text = form.watch('allergies');
  const items = splitList(text);
  const setText = (value: string) =>
    form.setValue('allergies', value, { shouldDirty: true });

  return (
    <>
      <Field
        on="page"
        label="Allergies or intolerances"
        placeholder="Peanuts, shellfish"
        value={text}
        error={errors.allergies}
        onChange={setText}
      />
      <Group title="Common ones">
        <div className="flex flex-wrap gap-2">
          {ALLERGY_QUICK_TAGS.map((tag) => {
            const isPicked = items.some(
              (item) => item.toLowerCase() === tag.toLowerCase(),
            );
            return (
              <Button
                key={tag}
                variant="none"
                debounce={false}
                aria-pressed={isPicked}
                onClick={() =>
                  setText(
                    (isPicked
                      ? items.filter(
                          (item) => item.toLowerCase() !== tag.toLowerCase(),
                        )
                      : [...items, tag]
                    ).join(', '),
                  )
                }
                className={`h-[38px] rounded-full px-[15px] text-[13px] font-semibold ${
                  isPicked
                    ? 'bg-foreground text-background'
                    : 'bg-card text-foreground/75'
                }`}
              >
                {tag}
              </Button>
            );
          })}
        </div>
      </Group>
    </>
  );
}

function Review({
  values,
  goals,
  onEditStep,
}: {
  values: FitnessSetupFormValues;
  goals: PhysiqueGoal[];
  onEditStep: (step: FitnessSetupStepId) => void;
}) {
  return (
    <ul className={LIST_CLASS}>
      {buildFitnessReviewSections(values, goals).map((section) => (
        <li key={section.id} className={ROW_CLASS}>
          <div className="min-w-0 flex-1">
            <h2 className={`text-muted-foreground ${SMALL_CLASS}`}>
              {section.title}
            </h2>
            <dl className="mt-1 flex flex-col gap-0.5">
              {section.items.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-wrap gap-x-1.5 text-sm leading-5"
                >
                  <dt>{item.label}:</dt>
                  <dd className="font-semibold">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <TextButton
            className="-mr-2 min-h-11 px-2"
            aria-label={`Edit ${section.title.toLowerCase()}`}
            onClick={() => onEditStep(section.id)}
          >
            Edit
          </TextButton>
        </li>
      ))}
    </ul>
  );
}

type GoalOption = {
  value: string;
  label: string;
  description?: string;
  imageUrl?: string;
};

/** Phone version of CardSelector for the physique goals. */
export function PhoneGoalCards({
  options,
  value,
  error,
  onChange,
  onEditImage,
}: {
  options: GoalOption[];
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onEditImage?: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <FieldError message={error} />
      <div className="grid grid-cols-2 gap-3" role="group" aria-label="Physique">
        {options.map((option) => (
          <div key={option.value} className="flex flex-col gap-1">
            <GoalCard
              option={option}
              isSelected={option.value === value}
              onSelect={() => onChange(option.value)}
            />
            {onEditImage ? (
              <TextButton
                className="min-h-11"
                aria-label={`Edit image for ${option.label}`}
                onClick={() => onEditImage(option.value)}
              >
                Edit image
              </TextButton>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function GoalCard({
  option,
  isSelected,
  onSelect,
}: {
  option: GoalOption;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const src =
    option.imageUrl && option.imageUrl !== failedUrl
      ? option.imageUrl
      : getPhysiqueGoalFallbackImage(option.label);

  return (
    <Button
      variant="none"
      debounce={false}
      aria-pressed={isSelected}
      onClick={onSelect}
      className={`flex flex-1 flex-col rounded-[1.375rem] p-4 text-left ${
        isSelected ? 'bg-foreground text-background' : 'bg-card'
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        onError={() => setFailedUrl(option.imageUrl)}
        className="aspect-square w-full rounded-2xl bg-muted object-cover object-top"
      />
      <span className="mt-2.5 flex w-full items-center justify-between gap-2 text-base font-semibold leading-[22px]">
        {option.label}
        {isSelected ? <Check className="size-4 shrink-0" aria-hidden /> : null}
      </span>
      {option.description ? (
        <span className={`mt-0.5 opacity-70 ${SMALL_CLASS}`}>
          {option.description}
        </span>
      ) : null}
    </Button>
  );
}
