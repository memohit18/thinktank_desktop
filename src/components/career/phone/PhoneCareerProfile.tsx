'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import {
  Briefcase,
  Ellipsis,
  FileText,
  Folder,
  GraduationCap,
  Pencil,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import {
  CvMenu,
  CvUploadButton,
  resumeHint,
} from '@/components/career/phone/cvParts';
import {
  Card,
  DeleteButton,
  Field,
  IconTile,
  LIST_CLASS,
  PhoneButton,
  PhoneLink,
  PhonePage,
  RemovableChip,
  RoundButton,
  ROW_CLASS,
  RowText,
  SectionTitle,
  SMALL_CLASS,
  StartHero,
  Stats,
  Switch,
  TextButton,
  TITLE_CLASS,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import UserAvatar from '@/components/layout/UserAvatar';
import {
  useCareerFoundation,
  type CareerFoundation,
} from '@/hooks/useCareerFoundation';
import { useCareerResumes } from '@/hooks/useCareerResumes';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { CareerProfile, CareerResume } from '@/lib/career/types';

export const EDIT_PROFILE_HREF = '/career/profile?view=edit';

type AddKind = 'experience' | 'skill' | 'education' | 'project';

const yearOf = (value: string | null) => value?.match(/\d{4}/)?.[0];

/** "2020 to 2023" */
function years(start: string | null, end: string | null, isCurrent = false) {
  const from = yearOf(start);
  const to = isCurrent ? 'now' : yearOf(end);
  if (from && to) return `${from} to ${to}`;
  return from ?? (isCurrent ? 'Current job' : to);
}

const joined = (...parts: (string | null | undefined)[]) =>
  parts.filter(Boolean).join(', ');

/** Career, Profile tab. The desktop version is CareerProfilePage. */
export default function PhoneCareerProfile({
  profile,
}: {
  /** Null until the person has filled it in. */
  profile: CareerProfile | null;
}) {
  const foundation = useCareerFoundation();
  const [adding, setAdding] = useState<AddKind | null>(null);

  return (
    <PhonePage>
      {profile ? (
        <ProfileCard profile={profile} />
      ) : (
        <StartHero
          icon={UserRound}
          title="Add your career profile"
          message="Your role, experience and salary decide which jobs match you."
        >
          <PhoneLink href={EDIT_PROFILE_HREF} tone="ink">
            Get started
          </PhoneLink>
        </StartHero>
      )}

      <Cvs />

      <Section title="Experience" onAdd={() => setAdding('experience')}>
        <ItemList
          icon={Briefcase}
          empty="No experience added yet."
          items={foundation.experiences.map((item) => ({
            id: item.id,
            title: item.title,
            hint: joined(
              item.company,
              years(item.startDate, item.endDate, item.isCurrent),
            ),
          }))}
          foundation={foundation}
          onRemove={foundation.removeExperience}
        />
      </Section>

      <Section title="Skills" onAdd={() => setAdding('skill')}>
        {foundation.skills.length ? (
          <div className="flex flex-wrap gap-2">
            {foundation.skills.map((skill) => (
              <RemovableChip
                key={skill.id}
                on="page"
                label={skill.name}
                disabled={foundation.busy}
                onRemove={() => void foundation.removeSkill(skill.id)}
              />
            ))}
          </div>
        ) : (
          <Empty foundation={foundation}>No skills added yet.</Empty>
        )}
      </Section>

      <Section title="Education" onAdd={() => setAdding('education')}>
        <ItemList
          icon={GraduationCap}
          empty="No education added yet."
          items={foundation.educations.map((item) => ({
            id: item.id,
            title: joined(item.degree, item.field) || item.institution,
            hint: joined(
              item.degree || item.field ? item.institution : null,
              years(item.startDate, item.endDate),
            ),
          }))}
          foundation={foundation}
          onRemove={foundation.removeEducation}
        />
      </Section>

      <Section title="Projects" onAdd={() => setAdding('project')}>
        <ItemList
          icon={Folder}
          empty="No projects added yet."
          items={foundation.projects.map((item) => ({
            id: item.id,
            title: item.name,
            hint: item.description,
          }))}
          foundation={foundation}
          onRemove={foundation.removeProject}
        />
      </Section>

      {adding ? (
        <AddSheet
          kind={adding}
          foundation={foundation}
          onClose={() => setAdding(null)}
        />
      ) : null}
    </PhonePage>
  );
}

function ProfileCard({ profile }: { profile: CareerProfile }) {
  const user = useCurrentUser();
  return (
    <>
      <Card>
        <div className="flex items-center gap-3">
          <UserAvatar
            name={user.name}
            email={user.email}
            avatar={user.avatar}
            size={60}
          />
          <div className="min-w-0 flex-1">
            <h1 className={`truncate ${TITLE_CLASS}`}>{user.name}</h1>
            <p className={`text-muted-foreground ${SMALL_CLASS}`}>
              {joined(profile.currentRole, profile.currentCompany)}
            </p>
          </div>
          <Link
            href={EDIT_PROFILE_HREF}
            aria-label="Edit profile"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-muted"
          >
            <Pencil className="size-[19px]" aria-hidden />
          </Link>
        </div>
        {profile.summary ? (
          <p className="mt-3 text-sm leading-[21px]">{profile.summary}</p>
        ) : null}
      </Card>
      <Stats
        on="card"
        items={[
          { label: 'Experience', value: `${profile.totalExperience} yrs` },
          { label: 'Notice', value: `${profile.noticePeriod} days` },
          {
            label: 'Expected',
            value: profile.expectedMinCtc
              ? `₹${profile.expectedMinCtc}L+`
              : 'Not set',
          },
        ]}
      />
    </>
  );
}

function Cvs() {
  const cv = useCareerResumes();
  const [open, setOpen] = useState<CareerResume | null>(null);
  const resumes = [...cv.resumes].sort(
    (a, b) => Number(b.isDefault) - Number(a.isDefault),
  );

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle title="CV" />
      {resumes.length ? (
        <ul className={LIST_CLASS}>
          {resumes.map((resume) => (
            <li key={resume.id} className={ROW_CLASS}>
              <IconTile
                icon={FileText}
                tone={resume.isDefault ? 'sky' : 'soft'}
              />
              <RowText title={resume.title} hint={resumeHint(resume)} />
              <RoundButton
                icon={Ellipsis}
                label={`Options for ${resume.title}`}
                debounce={false}
                onClick={() => setOpen(resume)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Card className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {cv.isLoading
              ? 'Loading your CV'
              : cv.isError
                ? 'Could not load your CV.'
                : 'No CV yet. Add it as a PDF, up to 15 MB.'}
          </p>
          {cv.isError ? (
            <TextButton onClick={() => void cv.refetch()}>Try again</TextButton>
          ) : null}
        </Card>
      )}
      <CvUploadButton cv={cv} />
      {open ? (
        <CvMenu resume={open} cv={cv} onClose={() => setOpen(null)} />
      ) : null}
    </section>
  );
}

function Section({
  title,
  onAdd,
  children,
}: {
  title: string;
  onAdd: () => void;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle title={title}>
        <TextButton
          debounce={false}
          aria-label={`Add ${title.toLowerCase()}`}
          onClick={onAdd}
        >
          Add
        </TextButton>
      </SectionTitle>
      {children}
    </section>
  );
}

function Empty({
  foundation,
  children,
}: {
  foundation: CareerFoundation;
  children: ReactNode;
}) {
  return (
    <Card>
      <p className="text-sm text-muted-foreground">
        {foundation.isLoading ? 'Loading' : children}
      </p>
    </Card>
  );
}

function ItemList({
  icon,
  items,
  empty,
  foundation,
  onRemove,
}: {
  icon: LucideIcon;
  items: { id: string; title: string; hint?: string | null }[];
  empty: string;
  foundation: CareerFoundation;
  onRemove: (id: string) => Promise<boolean>;
}) {
  if (!items.length) return <Empty foundation={foundation}>{empty}</Empty>;
  return (
    <ul className={LIST_CLASS}>
      {items.map((item) => (
        <li key={item.id} className={ROW_CLASS}>
          <IconTile icon={icon} />
          <RowText title={item.title} hint={item.hint} />
          <DeleteButton
            label={`Remove ${item.title}`}
            disabled={foundation.busy}
            onDelete={async () => {
              await onRemove(item.id);
            }}
          />
        </li>
      ))}
    </ul>
  );
}

const ADD_FORMS: Record<
  AddKind,
  { title: string; first: string; second?: string; secondOptional?: boolean }
> = {
  experience: { title: 'Add experience', first: 'Job title', second: 'Company' },
  skill: { title: 'Add a skill', first: 'Skill' },
  education: {
    title: 'Add education',
    first: 'School or university',
    second: 'Degree (optional)',
    secondOptional: true,
  },
  project: {
    title: 'Add a project',
    first: 'Project name',
    second: 'Short description (optional)',
    secondOptional: true,
  },
};

function AddSheet({
  kind,
  foundation,
  onClose,
}: {
  kind: AddKind;
  foundation: CareerFoundation;
  onClose: () => void;
}) {
  const form = ADD_FORMS[kind];
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const [isCurrent, setIsCurrent] = useState(false);
  const isReady =
    first.trim() && (!form.second || form.secondOptional || second.trim());

  const save = () => {
    switch (kind) {
      case 'experience':
        return foundation.addExperience(second, first, isCurrent);
      case 'skill':
        return foundation.addSkill(first);
      case 'education':
        return foundation.addEducation(first, second);
      case 'project':
        return foundation.addProject(first, second);
    }
  };

  return (
    <PhoneSheet
      title={form.title}
      onClose={onClose}
      footer={
        <PhoneButton
          disabled={!isReady || foundation.busy}
          onClick={async () => {
            if (await save()) onClose();
          }}
        >
          Add
        </PhoneButton>
      }
    >
      <Field label={form.first} value={first} onChange={setFirst} />
      {form.second ? (
        <Field label={form.second} value={second} onChange={setSecond} />
      ) : null}
      {kind === 'experience' ? (
        <Switch
          label="I work here now"
          checked={isCurrent}
          onChange={setIsCurrent}
        />
      ) : null}
    </PhoneSheet>
  );
}
