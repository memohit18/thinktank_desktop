'use client';

import Link from 'next/link';
import {
  Bot,
  Building2,
  ChevronRight,
  FileCheck2,
  Mail,
  RefreshCw,
  TriangleAlert,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { locationText } from '@/components/career/phone/jobText';
import {
  Card,
  CARD_TITLE_CLASS,
  Hero,
  IconTile,
  LIST_CLASS,
  PhoneLink,
  PhonePage,
  RoundButton,
  ROW_CLASS,
  RowText,
  SectionTitle,
  SMALL_CLASS,
  Stats,
  TITLE_CLASS,
} from '@/components/phone/kit';
import type {
  CareerDashboardData,
  DashboardAttentionItem,
} from '@/hooks/useCareerDashboard';

/** Shorter wording than the desktop cards, where the title is not enough. */
const ATTENTION: Record<
  string,
  { icon: LucideIcon; title?: string; detail?: string }
> = {
  profile: {
    icon: UserRound,
    title: 'Add your career profile',
    detail: 'Matching and outreach need it',
  },
  readiness: { icon: UserRound, title: 'Finish your setup' },
  'gmail-config': {
    icon: Mail,
    title: 'Gmail is not available yet',
    detail: 'It has to be set up on the server first',
  },
  gmail: { icon: Mail, detail: 'Send outreach from your own address' },
  'outreach-approval': { icon: Mail, detail: 'Nothing is sent until you do' },
  'app-approval': {
    icon: FileCheck2,
    detail: 'You apply on their site after that',
  },
  'agent-approval': { icon: Bot, detail: 'Approve or reject them in Agents' },
  'tasks-failed': { icon: TriangleAlert, detail: 'See what went wrong' },
};

const LINK_CLASS =
  'text-[13px] font-semibold leading-[18px] text-foreground underline underline-offset-[3px]';

/** Career, Overview tab. The desktop version is CareerDashboardPage. */
export default function PhoneOverview({ data }: { data: CareerDashboardData }) {
  const { attention, counts, topMatches, insights, dashboard } = data;
  const skills = insights?.skillGaps ?? [];

  return (
    <PhonePage>
      <Hero tone="sky">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
              {attention.length === 0
                ? 'All caught up'
                : attention.length === 1
                  ? '1 thing needs you'
                  : `${attention.length} things need you`}
            </h1>
            <p className={SMALL_CLASS}>
              {attention.length
                ? 'Everything else is fine.'
                : 'Nothing needs you right now.'}
            </p>
          </div>
          <RoundButton
            tone="card"
            icon={RefreshCw}
            label="Refresh"
            disabled={data.isFetching}
            onClick={data.refetch}
          />
        </div>
        {attention.length ? (
          <ul className="mt-4 flex flex-col gap-1">
            {attention.map((item) => (
              <AttentionRow key={item.id} item={item} />
            ))}
          </ul>
        ) : null}
      </Hero>

      <section className="flex flex-col gap-3">
        <SectionTitle title="Pipeline" />
        <Stats
          on="card"
          columns={2}
          items={[
            { label: 'Jobs found', value: counts.jobsFound.toLocaleString() },
            { label: 'Matches', value: counts.matches.toLocaleString() },
            { label: 'Drafts to review', value: counts.draftsToReview },
            { label: 'Applied', value: counts.applied },
          ]}
        />
      </section>

      {topMatches.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle title="Top matches">
            <Link href="/career/jobs" className={LINK_CLASS}>
              See all jobs
            </Link>
          </SectionTitle>
          <ul className={LIST_CLASS}>
            {topMatches.map(({ id, jobPosting, scoreTotal }) => (
              <li key={id}>
                <Link
                  href={`/career/jobs/${jobPosting.id}`}
                  className={ROW_CLASS}
                >
                  <IconTile icon={Building2} tone="sky" />
                  <RowText
                    title={jobPosting.title}
                    hint={[jobPosting.companyName, locationText(jobPosting)]
                      .filter(Boolean)
                      .join(', ')}
                  />
                  <span className={TITLE_CLASS}>
                    {Math.round(scoreTotal ?? 0)}
                    <span className="sr-only"> match</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {skills.length ? (
        <Card className="flex flex-col gap-3">
          <h2 className={CARD_TITLE_CLASS}>Skills worth adding</h2>
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            These come up often in jobs you match.
          </p>
          <ul className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li
                key={skill.label}
                className="flex h-[38px] items-center rounded-full bg-muted px-[15px] text-[13px] font-semibold text-foreground/75"
              >
                {skill.label}
              </li>
            ))}
          </ul>
          <PhoneLink href="/career/resume" tone="soft">
            Update resume
          </PhoneLink>
        </Card>
      ) : null}

      <section className="flex flex-col gap-3">
        <SectionTitle title="Your setup" />
        <ul className={LIST_CLASS}>
          <SetupRow
            label="Status"
            value={
              dashboard
                ? dashboard.status === 'ACTIVE'
                  ? 'Actively looking'
                  : 'Paused'
                : 'Not set'
            }
          />
          <SetupRow
            label="Default resume"
            value={dashboard?.defaultResumeTitle ?? 'Not set'}
            href="/career/resume"
          />
          <SetupRow
            label="Preferred roles"
            value={data.roleLabels.join(', ') || 'None picked'}
            href="/career/preferences"
          />
          <SetupRow
            label="Preferred salary"
            value={dashboard?.preferredSalaryLabel ?? 'Not set'}
            href="/career/preferences"
          />
          <SetupRow
            label="Auto apply"
            value={dashboard?.autoApply ? 'On' : 'Off'}
            href="/career/preferences"
          />
        </ul>
      </section>
    </PhonePage>
  );
}

function AttentionRow({ item }: { item: DashboardAttentionItem }) {
  const copy = ATTENTION[item.id];
  return (
    <li>
      <Link href={item.href} className={ROW_CLASS}>
        <IconTile icon={copy?.icon ?? TriangleAlert} tone="card" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold leading-5">
            {copy?.title ?? item.title}
          </span>
          <span className={`mt-0.5 block opacity-70 ${SMALL_CLASS}`}>
            {copy?.detail ?? item.detail}
          </span>
        </span>
        <ChevronRight className="size-[18px] shrink-0 opacity-60" aria-hidden />
      </Link>
    </li>
  );
}

function SetupRow({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <li className={ROW_CLASS}>
      <span className="min-w-0 flex-1">
        <span className={`block text-muted-foreground ${SMALL_CLASS}`}>
          {label}
        </span>
        <span className="mt-0.5 block text-sm font-semibold leading-5">
          {value}
        </span>
      </span>
      {href ? (
        <Link
          href={href}
          aria-label={`Edit ${label.toLowerCase()}`}
          className={`-mr-2 flex min-h-11 items-center px-2 ${LINK_CLASS}`}
        >
          Edit
        </Link>
      ) : null}
    </li>
  );
}
