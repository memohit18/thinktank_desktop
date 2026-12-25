'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { getImageUrlFromLibrary } from '@/components/images/ImageLibraryPicker';
import UserAvatar from '@/components/layout/UserAvatar';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import {
  BackHeader,
  Field,
  PhoneButton,
  SelectField,
  SMALL_CLASS,
  TextButton,
  TITLE_CLASS,
} from '@/components/phone/kit';
import PhotoPickerSheet from '@/components/settings/phone/PhotoPickerSheet';
import {
  COUNTRY_CODES,
  type CountryCode,
  type ProfileFormState,
  useProfileForm,
} from '@/hooks/useProfileForm';

const PASSWORDS = [
  {
    name: 'currentPassword',
    label: 'Current password',
    autoComplete: 'current-password',
  },
  { name: 'newPassword', label: 'New password', autoComplete: 'new-password' },
  {
    name: 'confirmPassword',
    label: 'Confirm new password',
    autoComplete: 'new-password',
  },
] as const;

/** Settings, Your profile. The desktop version is ProfileSettingsSection. */
export default function PhoneYourProfile() {
  const router = useRouter();
  const { form, setForm, sourceProfile, isLoading, isDirty, saveBusy, save } =
    useProfileForm();
  const [isPicking, setIsPicking] = useState(false);
  const disabled = isLoading || saveBusy;
  const patch = (change: Partial<ProfileFormState>) =>
    setForm((current) => ({ ...current, ...change }));

  return (
    <PhoneFullScreen
      header={
        <BackHeader
          href="/settings"
          backLabel="Back to settings"
          title="Your profile"
        />
      }
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={async (event) => {
          event.preventDefault();
          if (await save()) router.push('/settings');
        }}
      >
        <div className="flex flex-col items-center gap-2.5">
          <UserAvatar
            name={form.name || sourceProfile.name}
            email={sourceProfile.email}
            avatar={form.avatar}
            size={88}
          />
          <TextButton
            debounce={false}
            disabled={disabled}
            onClick={() => setIsPicking(true)}
          >
            Change photo
          </TextButton>
        </div>

        <Field
          on="page"
          label="Full name"
          autoComplete="name"
          disabled={disabled}
          value={form.name}
          onChange={(name) => patch({ name })}
        />

        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] font-semibold leading-[18px]">
            Email address
          </p>
          <p className="flex min-h-[50px] items-center justify-between gap-3 rounded-[15px] border border-border bg-card px-[15px] text-base sm:text-sm">
            <span className="min-w-0 truncate">{sourceProfile.email}</span>
            <Lock
              className="size-[18px] shrink-0 text-muted-foreground"
              aria-hidden
            />
          </p>
          <p className={`text-muted-foreground ${SMALL_CLASS}`}>
            Contact your admin to change your email.
          </p>
        </div>

        <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
          <SelectField
            on="page"
            label="Code"
            shown={form.countryCode}
            disabled={disabled}
            value={form.countryCode}
            onChange={(code) => patch({ countryCode: code as CountryCode })}
            options={COUNTRY_CODES.map(({ code, label }) => ({
              value: code,
              label,
            }))}
          />
          <Field
            on="page"
            type="tel"
            label="Phone number"
            placeholder="98765 43210"
            autoComplete="tel-national"
            disabled={disabled}
            value={form.nationalNumber}
            onChange={(value) =>
              patch({ nationalNumber: value.replace(/[^\d\s-]/g, '') })
            }
          />
        </div>

        <div className="mt-1">
          <h2 className={TITLE_CLASS}>Change password</h2>
          <p className={`mt-1 text-muted-foreground ${SMALL_CLASS}`}>
            Leave these empty to keep your current password.
          </p>
        </div>
        {PASSWORDS.map(({ name, label, autoComplete }) => (
          <Field
            key={name}
            on="page"
            type="password"
            label={label}
            autoComplete={autoComplete}
            disabled={disabled}
            value={form[name]}
            onChange={(value) => patch({ [name]: value })}
          />
        ))}

        <PhoneButton type="submit" disabled={!isDirty || disabled}>
          {saveBusy ? 'Saving' : 'Save changes'}
        </PhoneButton>
      </form>

      {isPicking ? (
        <PhotoPickerSheet
          current={form.avatar}
          onClose={() => setIsPicking(false)}
          onPick={(image) => {
            patch({
              avatar: getImageUrlFromLibrary(image),
              avatarImageId: image.id,
            });
            setIsPicking(false);
          }}
        />
      ) : null}
    </PhoneFullScreen>
  );
}
