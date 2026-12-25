'use client';

import { useRouter } from 'next/navigation';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import {
  BackHeader,
  Field,
  PhoneButton,
  SectionTitle,
} from '@/components/phone/kit';
import type { CareerProfileFormValues } from '@/lib/career/types';

type FieldName = Exclude<keyof CareerProfileFormValues, 'isActive'>;

type FieldConfig = {
  name: FieldName;
  label: string;
  type?: 'number';
  placeholder?: string;
  /** Shares its row with the next field that has it. */
  half?: boolean;
};

const SECTIONS: { title: string; fields: FieldConfig[] }[] = [
  {
    title: 'Work',
    fields: [
      { name: 'currentCompany', label: 'Current company' },
      { name: 'currentRole', label: 'Current role' },
      {
        name: 'totalExperience',
        label: 'Experience (years)',
        type: 'number',
        half: true,
      },
      { name: 'noticePeriod', label: 'Notice (days)', type: 'number', half: true },
      { name: 'currentCtc', label: 'Salary (LPA)', type: 'number' },
      {
        name: 'expectedMinCtc',
        label: 'Expected from (LPA)',
        type: 'number',
        half: true,
      },
      {
        name: 'expectedMaxCtc',
        label: 'Expected to (LPA)',
        type: 'number',
        half: true,
      },
    ],
  },
  {
    title: 'Contact',
    fields: [
      { name: 'phone', label: 'Phone', placeholder: '+91 98765 43210' },
      { name: 'city', label: 'City', placeholder: 'New Delhi', half: true },
      { name: 'country', label: 'Country', placeholder: 'IN', half: true },
      { name: 'timezone', label: 'Time zone', placeholder: 'Asia/Kolkata' },
    ],
  },
  {
    title: 'Links',
    fields: [
      {
        name: 'githubUrl',
        label: 'GitHub',
        placeholder: 'https://github.com/username',
      },
      {
        name: 'linkedinUrl',
        label: 'LinkedIn',
        placeholder: 'https://linkedin.com/in/username',
      },
      {
        name: 'portfolioUrl',
        label: 'Portfolio (optional)',
        placeholder: 'https://yoursite.com',
      },
    ],
  },
];

/** Career profile form, full screen. The desktop one is CareerProfileForm. */
export default function PhoneEditProfile({
  form,
  isNew,
  isSaving,
  onSubmit,
}: {
  form: UseFormReturn<CareerProfileFormValues>;
  isNew: boolean;
  isSaving: boolean;
  /** Resolves to true when the profile was saved. */
  onSubmit: () => Promise<boolean>;
}) {
  const router = useRouter();
  const values = useWatch({ control: form.control });
  const { errors, isSubmitted } = form.formState;

  const bind = (name: FieldName) => ({
    value: String(values[name] ?? ''),
    error: errors[name]?.message,
    onChange: (value: string) =>
      form.setValue(name, value, {
        shouldDirty: true,
        shouldValidate: isSubmitted,
      }),
  });

  return (
    <PhoneFullScreen
      header={
        <BackHeader
          href="/career/profile"
          backLabel="Back to profile"
          title={isNew ? 'Your career profile' : 'Edit profile'}
        />
      }
    >
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={async (event) => {
          event.preventDefault();
          if (await onSubmit()) {
            router.replace('/career/profile');
            return;
          }
          document
            .querySelector('[data-phone-fullscreen] [role="alert"]')
            ?.scrollIntoView({ block: 'center' });
        }}
      >
        {SECTIONS.map(({ title, fields }) => (
          <section key={title} className="flex flex-col gap-3">
            <SectionTitle title={title} />
            <div className="grid grid-cols-2 items-start gap-3">
              {fields.map(({ name, half, ...field }) => (
                <div key={name} className={half ? '' : 'col-span-2'}>
                  <Field on="page" {...field} {...bind(name)} />
                </div>
              ))}
            </div>
          </section>
        ))}
        <Field
          on="page"
          label="Summary"
          rows={4}
          placeholder="Your experience and strengths in a few lines"
          {...bind('summary')}
        />
        <PhoneButton type="submit" disabled={isSaving}>
          {isSaving ? 'Saving' : 'Save profile'}
        </PhoneButton>
      </form>
    </PhoneFullScreen>
  );
}
