'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import {
  Card,
  CARD_TITLE_CLASS,
  Field,
  MultiChips,
  PhoneButton,
  PhonePage,
  RemovableChip,
  Segments,
  SelectField,
  SMALL_CLASS,
  Switch,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import type { useCareerPreferences } from '@/hooks/useCareerPreferences';
import {
  EMPLOYMENT_OPTIONS,
  LOCATION_OPTIONS,
  PREFERRED_ROLE_OPTIONS,
  SALARY_CURRENCY_OPTIONS,
  WORK_AUTH_COUNTRY_OPTIONS,
  WORK_MODE_OPTIONS,
} from '@/lib/career/constants';
import { sentenceCase } from '@/lib/phoneFormat';

type Preferences = ReturnType<typeof useCareerPreferences>;
type CompanyList = 'preferredCompanies' | 'blockedCompanies';

const COUNTRY_NAMES = new Intl.DisplayNames('en', { type: 'region' });

function countryName(code: string) {
  try {
    return COUNTRY_NAMES.of(code) ?? code;
  } catch {
    return code;
  }
}

/** The app's choices, plus saved ones that are no longer among them. */
const options = (
  choices: readonly string[],
  saved: string[],
  label: (value: string) => string = (value) => value,
) =>
  [...new Set([...choices, ...saved])].map((value) => ({
    value,
    label: label(value),
  }));

const toNumber = (value: string) => (value === '' ? null : Number(value));

/** Career, Preferences tab. The desktop version is CareerPreferencesPage. */
export default function PhonePreferences({ data }: { data: Preferences }) {
  const { preferences } = data;
  const [isAdding, setIsAdding] = useState(false);

  const removeCompany = (list: CompanyList, company: string) => {
    const next = {
      preferredCompanies: preferences.preferredCompanies,
      blockedCompanies: preferences.blockedCompanies,
      [list]: preferences[list].filter((item) => item !== company),
    };
    data.setCompanies(next.preferredCompanies, next.blockedCompanies);
  };

  return (
    <PhonePage>
      <ChoiceCard title="Roles">
        <MultiChips
          label="Roles"
          options={options(PREFERRED_ROLE_OPTIONS, preferences.preferredRoles)}
          values={preferences.preferredRoles}
          onToggle={data.toggleRole}
        />
      </ChoiceCard>

      <ChoiceCard title="Locations">
        <MultiChips
          label="Locations"
          options={options(LOCATION_OPTIONS, preferences.preferredLocations)}
          values={preferences.preferredLocations}
          onToggle={data.toggleLocation}
        />
      </ChoiceCard>

      <ChoiceCard title="Salary">
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="From (LPA)"
            type="number"
            value={String(preferences.minSalary ?? '')}
            onChange={(value) =>
              data.setSalary(toNumber(value), preferences.maxSalary)
            }
          />
          <Field
            label="To (LPA)"
            type="number"
            value={String(preferences.maxSalary ?? '')}
            onChange={(value) =>
              data.setSalary(preferences.minSalary, toNumber(value))
            }
          />
        </div>
        <SelectField
          label="Currency"
          value={preferences.salaryCurrency}
          options={options(SALARY_CURRENCY_OPTIONS, [
            preferences.salaryCurrency,
          ])}
          onChange={data.setSalaryCurrency}
        />
      </ChoiceCard>

      <ChoiceCard title="Work type">
        <MultiChips
          label="Employment"
          options={EMPLOYMENT_OPTIONS.map(({ value, label }) => ({
            value,
            label: sentenceCase(label),
          }))}
          values={preferences.employmentTypes}
          onToggle={data.toggleEmployment}
        />
        <hr className="border-border" />
        <MultiChips
          label="Where you work"
          options={WORK_MODE_OPTIONS.map(({ value, label }) => ({
            value,
            label: value === 'onsite' ? 'On site' : label,
          }))}
          values={preferences.workModes}
          onToggle={data.toggleWorkMode}
        />
        <Switch
          label="Show remote jobs only"
          checked={preferences.remoteOnly}
          onChange={data.setRemoteOnly}
        />
      </ChoiceCard>

      <ChoiceCard title="Countries you can work in">
        <MultiChips
          label="Countries you can work in"
          options={options(
            WORK_AUTH_COUNTRY_OPTIONS,
            preferences.workAuthorizationCountries,
            countryName,
          )}
          values={preferences.workAuthorizationCountries}
          onToggle={data.toggleWorkAuthCountry}
        />
      </ChoiceCard>

      <ChoiceCard title="Companies">
        {(
          [
            ['preferredCompanies', 'Preferred'],
            ['blockedCompanies', 'Blocked'],
          ] as const
        ).map(([list, label]) => (
          <div key={list}>
            <p className={`mb-2 text-muted-foreground ${SMALL_CLASS}`}>
              {label}
              {preferences[list].length ? '' : ', none yet'}
            </p>
            <div className="flex flex-wrap gap-2">
              {preferences[list].map((company) => (
                <RemovableChip
                  key={company}
                  label={company}
                  onRemove={() => removeCompany(list, company)}
                />
              ))}
            </div>
          </div>
        ))}
        <PhoneButton
          tone="soft"
          icon={Plus}
          debounce={false}
          onClick={() => setIsAdding(true)}
        >
          Add a company
        </PhoneButton>
      </ChoiceCard>

      <Card>
        <Switch
          label="Auto apply"
          hint="You still approve each application."
          checked={preferences.autoApply}
          onChange={data.setAutoApply}
        />
      </Card>

      <PhoneButton disabled={data.isSaving} onClick={() => data.save()}>
        {data.isSaving ? 'Saving' : 'Save preferences'}
      </PhoneButton>

      {isAdding ? (
        <AddCompany
          onClose={() => setIsAdding(false)}
          onAdd={(list, company) => {
            // A company is either wanted or not, never both.
            const without = (names: string[]) =>
              names.filter((name) => name !== company);
            const preferred = without(preferences.preferredCompanies);
            const blocked = without(preferences.blockedCompanies);
            (list === 'preferredCompanies' ? preferred : blocked).push(company);
            data.setCompanies(preferred, blocked);
            setIsAdding(false);
          }}
        />
      ) : null}
    </PhonePage>
  );
}

function ChoiceCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className={CARD_TITLE_CLASS}>{title}</h2>
      {children}
    </Card>
  );
}

function AddCompany({
  onAdd,
  onClose,
}: {
  onAdd: (list: CompanyList, company: string) => void;
  onClose: () => void;
}) {
  const [list, setList] = useState<CompanyList>('preferredCompanies');
  const [name, setName] = useState('');
  return (
    <PhoneSheet
      title="Add a company"
      onClose={onClose}
      footer={
        <PhoneButton
          disabled={!name.trim()}
          onClick={() => onAdd(list, name.trim())}
        >
          Add
        </PhoneButton>
      }
    >
      <Segments
        label="List"
        options={[
          { value: 'preferredCompanies', label: 'Preferred' },
          { value: 'blockedCompanies', label: 'Blocked' },
        ]}
        value={list}
        onChange={setList}
      />
      <Field label="Company name" value={name} onChange={setName} />
    </PhoneSheet>
  );
}
