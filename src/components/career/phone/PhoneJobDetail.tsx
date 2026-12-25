'use client';

import { useState } from 'react';
import {
  Building2,
  ExternalLink,
  RefreshCw,
  UserRound,
} from 'lucide-react';
import CareerApiErrorState from '@/components/career/CareerApiErrorState';
import {
  locationText,
  salaryText,
} from '@/components/career/phone/jobText';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import {
  BackHeader,
  Card,
  CARD_TITLE_CLASS,
  Hero,
  IconTile,
  KeyValues,
  LoadingCards,
  PhoneButton,
  PhoneExternalLink,
  PhoneLink,
  RoundButton,
  RowText,
  ROW_CLASS,
  SMALL_CLASS,
  Stats,
  Tag,
  TextButton,
} from '@/components/phone/kit';
import type { JobDetail } from '@/hooks/useJobDetail';
import { htmlToPlainText } from '@/lib/job-agent/htmlToPlainText';
import {
  presentApplicationStatus,
  presentEmploymentType,
  presentFit,
} from '@/lib/job-agent/jobPresentation';
import type { CompanyIntel, JobMatch } from '@/lib/job-agent/types';
import { sentenceCase } from '@/lib/phoneFormat';

const LOCATION_FITS: Record<string, string> = {
  eligible: 'Yes',
  needs_review: 'Check it',
  ineligible: 'No',
};

const WORK_MODEL: Record<string, string> = {
  worldwide: 'Remote',
  country: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On site',
};

/** One job, full screen. The desktop version is CareerJobDetailPage. */
export default function PhoneJobDetail({ job }: { job: JobDetail }) {
  const { match } = job;
  const listing = match?.jobPosting.applyUrl || match?.jobPosting.sourceUrl;

  return (
    <PhoneFullScreen
      header={
        <BackHeader href="/career/jobs" backLabel="Back to jobs">
          {match ? (
            <RoundButton
              tone="card"
              icon={RefreshCw}
              label="Score this match again"
              disabled={job.isRematching}
              onClick={() => void job.rematch()}
            />
          ) : null}
          {listing ? (
            <PhoneExternalLink
              href={listing}
              tone="card"
              size="sm"
              icon={ExternalLink}
              label="Open the listing"
              className="size-11 rounded-full px-0"
              onClick={job.openListing}
            />
          ) : null}
        </BackHeader>
      }
    >
      {job.isLoading ? (
        <LoadingCards label="Loading job" />
      ) : match ? (
        <Details job={job} match={match} />
      ) : (
        <CareerApiErrorState
          title="Could not load job"
          message="This matched job could not be loaded."
          onRetry={() => void job.refetch()}
        />
      )}
    </PhoneFullScreen>
  );
}

function Details({ job, match }: { job: JobDetail; match: JobMatch }) {
  const posting = match.jobPosting;
  const status = presentApplicationStatus(match);
  const fit = presentFit(match.recommendation, match.scoreTotal);
  const tags = [
    locationText(posting),
    salaryText(posting),
    presentEmploymentType(posting.employmentType)?.replace('-', ' '),
  ].filter(Boolean);
  const { intel } = job;

  return (
    <>
      <Hero tone="sky">
        <IconTile icon={Building2} tone="card" large />
        <h1 className="mt-4 text-[28px] font-bold leading-[34px] tracking-[-0.6px]">
          {posting.title}
        </h1>
        <p className="mt-1.5 text-sm">{posting.companyName}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {match.scoreTotal != null ? (
            <Tag tone="accent">{Math.round(match.scoreTotal)} match</Tag>
          ) : null}
          {tags.map((tag) => (
            <Tag key={tag} tone="card">
              {tag}
            </Tag>
          ))}
          {status?.key === 'applied' ? <Tag tone="ink">Applied</Tag> : null}
        </div>
      </Hero>

      {status?.key === 'applied' ? (
        <PhoneLink href="/career/applications" tone="outline">
          View applications
        </PhoneLink>
      ) : status?.key === 'in_progress' ? (
        <PhoneLink href="/career/applications">Continue application</PhoneLink>
      ) : (
        <PhoneButton
          disabled={job.isPreparing}
          onClick={() => job.prepareApplication()}
        >
          Prepare application
        </PhoneButton>
      )}

      <Card className="flex flex-col gap-3">
        <h2 className={CARD_TITLE_CLASS}>Why this fits</h2>
        <p className="text-sm leading-[21px]">{match.rationale || fit.hint}</p>
        <Stats
          on="soft"
          columns={2}
          items={[
            {
              label: 'Location works',
              value:
                LOCATION_FITS[posting.geoEligibility?.toLowerCase() ?? ''] ??
                'Unknown',
            },
            {
              label: 'Work model',
              value:
                WORK_MODEL[posting.remoteClass?.toLowerCase() ?? ''] ??
                'Unclear',
            },
          ]}
        />
      </Card>

      <Description html={posting.descriptionText} />

      {intel ? (
        <>
          <People job={job} intel={intel} company={posting.companyName} />
          <PhoneButton
            tone="outline"
            icon={RefreshCw}
            disabled={job.isRefreshingIntel}
            onClick={() => job.refreshIntel(intel.id)}
          >
            Refresh company details
          </PhoneButton>
        </>
      ) : (
        <Card>
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            {job.isIntelLoading
              ? 'Loading company details'
              : `No details about ${posting.companyName} yet.`}
          </p>
        </Card>
      )}
    </>
  );
}

/** Longer texts start folded. */
const FOLD_AT = 220;

function Description({ html }: { html?: string | null }) {
  const [isOpen, setIsOpen] = useState(false);
  const text = htmlToPlainText(html);
  return (
    <Card className="flex flex-col items-start gap-3">
      <h2 className={CARD_TITLE_CLASS}>About the role</h2>
      <p
        className={`whitespace-pre-wrap text-sm leading-[21px] text-muted-foreground [overflow-wrap:anywhere] ${
          isOpen ? '' : 'line-clamp-5'
        }`}
      >
        {text || 'The listing has no description.'}
      </p>
      {text.length > FOLD_AT ? (
        <TextButton debounce={false} onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? 'Show less' : 'Read the full description'}
        </TextButton>
      ) : null}
    </Card>
  );
}

function People({
  job,
  intel,
  company,
}: {
  job: JobDetail;
  intel: CompanyIntel;
  company: string;
}) {
  return (
    <Card className="flex flex-col gap-2">
      <h2 className={CARD_TITLE_CLASS}>People at {company}</h2>
      {intel.contacts.length ? (
        <ul className="divide-y divide-border">
          {intel.contacts.map((contact) => {
            const name = contact.name || contact.email || 'Contact';
            return (
              <li key={contact.id} className={ROW_CLASS}>
                <IconTile icon={UserRound} />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <RowText
                    title={name}
                    hint={
                      contact.title || sentenceCase(contact.verificationStatus)
                    }
                  />
                </span>
                <PhoneButton
                  tone="soft"
                  size="sm"
                  aria-label={`Draft an email to ${name}`}
                  disabled={job.isDrafting}
                  onClick={() => job.draftOutreach(intel.id, contact.id)}
                >
                  Draft email
                </PhoneButton>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>
          The listing names no contacts.
        </p>
      )}
      <KeyValues
        items={[
          ...intel.potentialEmployeesByDepartment.map((row) => ({
            label: `${row.department}, may work there`,
            value: row.potentialEmployeeCount,
          })),
          ...(intel.verifiedReferralsByDepartment.length
            ? intel.verifiedReferralsByDepartment.map((row) => ({
                label: `${row.department}, verified referrals`,
                value: row.verifiedReferralCount,
              }))
            : [{ label: 'Verified referrals', value: 'None yet' }]),
        ]}
      />
    </Card>
  );
}
