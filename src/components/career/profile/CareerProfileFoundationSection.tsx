'use client';
import Button from '@/components/ui/Button';

import { useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import {
  useCareerFoundation,
  type CareerFoundation,
} from '@/hooks/useCareerFoundation';

export default function CareerProfileFoundationSection() {
  const foundation = useCareerFoundation();

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Foundation
        </p>
        <h2 className="mt-2 text-xl font-bold text-foreground">
          Experience, skills, education & projects
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Structured profile data used for matching. Keep this accurate before
          enabling discovery.
        </p>
      </header>

      {foundation.isLoading ? (
        <div className="flex min-h-[120px] items-center justify-center">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-6">
          <ExperienceBlock foundation={foundation} />
          <SkillBlock foundation={foundation} />
          <EducationBlock foundation={foundation} />
          <ProjectBlock foundation={foundation} />
        </div>
      )}
    </section>
  );
}

function ExperienceBlock({
  foundation,
}: {
  foundation: CareerFoundation;
}) {
  const items = foundation.experiences;
  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');

  async function add() {
    if (!company.trim() || !title.trim()) return;
    if (!(await foundation.addExperience(company, title))) return;
    setCompany('');
    setTitle('');
  }

  return (
    <FoundationCard title="Experience">
      <ul className="space-y-2">
        {items.length === 0 ? (
          <li className="text-sm text-muted-foreground">No experience yet</li>
        ) : (
          items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {item.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.company}
                  {item.isCurrent ? ' · Current' : ''}
                </p>
              </div>
              <IconDelete
                disabled={foundation.busy}
                onClick={() => void foundation.removeExperience(item.id)}
              />
            </li>
          ))
        )}
      </ul>
      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          placeholder="Company"
          className={inputClass}
        />
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Title"
          className={inputClass}
        />
        <AddButton disabled={foundation.busy} onClick={() => void add()} />
      </div>
    </FoundationCard>
  );
}

function SkillBlock({
  foundation,
}: {
  foundation: CareerFoundation;
}) {
  const items = foundation.skills;
  const [name, setName] = useState('');

  async function add() {
    if (!name.trim()) return;
    if (!(await foundation.addSkill(name))) return;
    setName('');
  }

  return (
    <FoundationCard title="Skills">
      <div className="flex flex-wrap gap-2">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No skills yet</p>
        ) : (
          items.map((item) => (
            <Button variant="none"
              key={item.id}
              type="button"
              disabled={foundation.busy}
              onClick={() => void foundation.removeSkill(item.id)}
              className="rounded-lg border border-border bg-muted/30 px-2.5 py-1 text-xs font-medium text-foreground hover:border-red-500/40 hover:text-red-500"
              title="Remove"
            >
              {item.name}
              {item.proficiency ? ` · ${item.proficiency}` : ''} ×
            </Button>
          ))
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              void add();
            }
          }}
          placeholder="Skill name"
          className={inputClass}
        />
        <AddButton disabled={foundation.busy} onClick={() => void add()} />
      </div>
    </FoundationCard>
  );
}

function EducationBlock({
  foundation,
}: {
  foundation: CareerFoundation;
}) {
  const items = foundation.educations;
  const [institution, setInstitution] = useState('');
  const [degree, setDegree] = useState('');

  async function add() {
    if (!institution.trim()) return;
    if (!(await foundation.addEducation(institution, degree))) return;
    setInstitution('');
    setDegree('');
  }

  return (
    <FoundationCard title="Education">
      <ul className="space-y-2">
        {items.length === 0 ? (
          <li className="text-sm text-muted-foreground">No education yet</li>
        ) : (
          items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {item.institution}
                </p>
                <p className="text-xs text-muted-foreground">
                  {[item.degree, item.field].filter(Boolean).join(' · ') || '—'}
                </p>
              </div>
              <IconDelete
                disabled={foundation.busy}
                onClick={() => void foundation.removeEducation(item.id)}
              />
            </li>
          ))
        )}
      </ul>
      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={institution}
          onChange={(event) => setInstitution(event.target.value)}
          placeholder="Institution"
          className={inputClass}
        />
        <input
          value={degree}
          onChange={(event) => setDegree(event.target.value)}
          placeholder="Degree (optional)"
          className={inputClass}
        />
        <AddButton disabled={foundation.busy} onClick={() => void add()} />
      </div>
    </FoundationCard>
  );
}

function ProjectBlock({
  foundation,
}: {
  foundation: CareerFoundation;
}) {
  const items = foundation.projects;
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  async function add() {
    if (!name.trim()) return;
    if (!(await foundation.addProject(name, description))) return;
    setName('');
    setDescription('');
  }

  return (
    <FoundationCard title="Projects">
      <ul className="space-y-2">
        {items.length === 0 ? (
          <li className="text-sm text-muted-foreground">No projects yet</li>
        ) : (
          items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {item.description || '—'}
                </p>
              </div>
              <IconDelete
                disabled={foundation.busy}
                onClick={() => void foundation.removeProject(item.id)}
              />
            </li>
          ))
        )}
      </ul>
      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Project name"
          className={inputClass}
        />
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Short description"
          className={inputClass}
        />
        <AddButton disabled={foundation.busy} onClick={() => void add()} />
      </div>
    </FoundationCard>
  );
}

function FoundationCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="mb-4 text-base font-semibold text-foreground">{title}</h3>
      {children}
    </div>
  );
}

function AddButton({
  disabled,
  onClick,
}: {
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button variant="none"
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center justify-center gap-1 rounded-xl border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60"
    >
      <Plus className="size-4" />
      Add
    </Button>
  );
}

function IconDelete({
  disabled,
  onClick,
}: {
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button variant="none"
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-red-500 disabled:opacity-60"
      aria-label="Delete"
    >
      <Trash2 className="size-4" />
    </Button>
  );
}

const inputClass =
  'w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20';
