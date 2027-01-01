import Link from 'next/link';
import { Route, Sparkles } from 'lucide-react';
import { FitnessPage } from '@/components/fitness/phone/page';
import {
  LIST_CLASS,
  PhoneButton,
  PhoneLink,
  ROW_CLASS,
  SectionTitle,
  SMALL_CLASS,
  StartHero,
} from '@/components/phone/kit';
import type { TransformationGenerateViewProps } from '@/components/fitness/transformation/TransformationGenerateView';
import { buildFitnessReviewSectionsFromProfile } from '@/lib/fitness/reviewLabels';

/** Plan tab before there is a plan. */
export default function PhonePlanStart({
  profile,
  isGenerating,
  onGenerate,
}: TransformationGenerateViewProps) {
  if (!profile) {
    return (
      <FitnessPage>
        <StartHero
          icon={Route}
          title="Map your transformation"
          message="Set up your fitness profile first. It takes six short steps."
        >
          <PhoneLink href="/fitness/setup" tone="ink">
            Set up fitness
          </PhoneLink>
        </StartHero>
      </FitnessPage>
    );
  }

  return (
    <FitnessPage>
      <StartHero
        icon={Route}
        title="Map your transformation"
        message="Get daily targets, milestones and an estimated finish from your profile."
      >
        <PhoneButton
          tone="ink"
          icon={Sparkles}
          disabled={isGenerating}
          onClick={onGenerate}
        >
          {isGenerating ? 'Generating' : 'Generate my plan'}
        </PhoneButton>
      </StartHero>
      <section className="flex flex-col gap-3">
        <SectionTitle title="What we will use">
          <Link
            href="/fitness/setup?mode=edit"
            className="font-semibold text-foreground underline underline-offset-[3px]"
          >
            Edit
          </Link>
        </SectionTitle>
        <ul className={LIST_CLASS}>
          {buildFitnessReviewSectionsFromProfile(profile).map((section) => (
            <li key={section.id} className={ROW_CLASS}>
              <span className="min-w-0 flex-1">
                <span className={`block text-muted-foreground ${SMALL_CLASS}`}>
                  {section.title}
                </span>
                <span className="mt-0.5 block text-sm font-semibold leading-5">
                  {section.items.map((item) => item.value).join(', ')}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </FitnessPage>
  );
}
