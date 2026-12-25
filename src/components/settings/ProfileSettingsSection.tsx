'use client';
import Button from '@/components/ui/Button';

import { FormEvent, useState } from 'react';
import { Camera, Pencil } from 'lucide-react';
import UserAvatar from '@/components/layout/UserAvatar';
import ProfileAvatarPicker from '@/components/settings/ProfileAvatarPicker';
import {
  COUNTRY_CODES,
  type CountryCode,
  useProfileForm,
} from '@/hooks/useProfileForm';

const inputClassName =
  'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:cursor-not-allowed disabled:opacity-60';

export default function ProfileSettingsSection() {
  const {
    form,
    setForm,
    sourceProfile,
    isLoading,
    isDirty,
    saveBusy,
    reset,
    save,
  } = useProfileForm();
  const [isEditing, setIsEditing] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  function closeEditing() {
    setPickerOpen(false);
    setIsEditing(false);
  }

  function handleCancelEdit() {
    reset();
    closeEditing();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await save()) closeEditing();
  }

  return (
    <section id="settings-profile" className="scroll-mt-6">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="ui-card overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative shrink-0">
              <UserAvatar
                name={form.name || sourceProfile.name}
                email={sourceProfile.email}
                avatar={form.avatar}
                size={64}
              />
              {isEditing ? (
                <Button variant="none"
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  disabled={saveBusy}
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white transition hover:bg-black/55 disabled:opacity-50"
                  aria-label="Change profile photo"
                >
                  <Camera className="size-5" />
                </Button>
              ) : null}
            </div>
            <div>
              <p className="text-base font-semibold text-foreground">
                {form.name || sourceProfile.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {sourceProfile.email}
              </p>
              {isEditing ? (
                <Button variant="none"
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="mt-1 text-xs font-semibold text-accent hover:underline"
                >
                  Change photo
                </Button>
              ) : null}
            </div>
          </div>

          {!isEditing ? (
            <Button variant="none"
              type="button"
              onClick={() => setIsEditing(true)}
              disabled={isLoading}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          ) : null}
        </div>

        <div className="space-y-5 border-t border-border px-5 py-5 sm:px-6">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading profile...</p>
          ) : null}

          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Full name" htmlFor="profile-name">
              {isEditing ? (
                <input
                  id="profile-name"
                  type="text"
                  autoComplete="name"
                  required
                  disabled={saveBusy}
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  className={inputClassName}
                />
              ) : (
                <ReadOnlyValue value={sourceProfile.name} />
              )}
            </Field>

            <Field label="Email address" htmlFor="profile-email">
              <ReadOnlyValue value={sourceProfile.email} />
              {isEditing ? (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Contact your admin to change your email.
                </p>
              ) : null}
            </Field>

            <Field label="Phone number" htmlFor="profile-phone">
              {isEditing ? (
                <div className="flex gap-2">
                  <select
                    id="profile-country-code"
                    aria-label="Country code"
                    disabled={saveBusy}
                    value={form.countryCode}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        countryCode: event.target.value as CountryCode,
                      }))
                    }
                    className="w-[9.5rem] shrink-0 rounded-lg border border-border bg-background px-2.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {COUNTRY_CODES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="profile-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    disabled={saveBusy}
                    value={form.nationalNumber}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        nationalNumber: event.target.value.replace(
                          /[^\d\s-]/g,
                          '',
                        ),
                      }))
                    }
                    placeholder="98765 43210"
                    className={inputClassName}
                  />
                </div>
              ) : (
                <ReadOnlyValue
                  value={sourceProfile.phone || 'Not provided'}
                  muted={!sourceProfile.phone}
                />
              )}
            </Field>
          </div>

          {isEditing ? (
            <div className="space-y-4 rounded-xl border border-border bg-muted/10 p-4">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Change password
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Leave blank to keep your current password.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Current password" htmlFor="profile-current-password">
                  <input
                    id="profile-current-password"
                    type="password"
                    autoComplete="current-password"
                    disabled={saveBusy}
                    value={form.currentPassword}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        currentPassword: event.target.value,
                      }))
                    }
                    className={inputClassName}
                  />
                </Field>
                <Field label="New password" htmlFor="profile-new-password">
                  <input
                    id="profile-new-password"
                    type="password"
                    autoComplete="new-password"
                    disabled={saveBusy}
                    value={form.newPassword}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        newPassword: event.target.value,
                      }))
                    }
                    className={inputClassName}
                  />
                </Field>
                <Field label="Confirm new password" htmlFor="profile-confirm-password">
                  <input
                    id="profile-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    disabled={saveBusy}
                    value={form.confirmPassword}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        confirmPassword: event.target.value,
                      }))
                    }
                    className={inputClassName}
                  />
                </Field>
              </div>
            </div>
          ) : null}
        </div>

        {isEditing ? (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-5 py-4 sm:px-6">
            <Button variant="none"
              type="button"
              onClick={handleCancelEdit}
              disabled={saveBusy}
              className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </Button>
            <Button variant="none"
              type="submit"
              disabled={!isDirty || saveBusy}
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:text-black"
            >
              {saveBusy ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        ) : null}
      </form>

      <ProfileAvatarPicker
        open={pickerOpen}
        selectedImageId={form.avatarImageId}
        selectedAvatarUrl={form.avatar}
        onClose={() => setPickerOpen(false)}
        onSelect={(image, imageUrl) => {
          setForm((current) => ({
            ...current,
            avatar: imageUrl,
            avatarImageId: image.id,
          }));
          setPickerOpen(false);
        }}
      />
    </section>
  );
}

function ReadOnlyValue({
  value,
  muted = false,
}: {
  value: string;
  muted?: boolean;
}) {
  return (
    <p
      className={`rounded-lg border border-border bg-muted/20 px-3 py-2.5 text-sm ${
        muted ? 'text-muted-foreground' : 'text-foreground'
      }`}
    >
      {value}
    </p>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
        htmlFor={htmlFor}
      >
        {label}
      </label>
      {children}
    </div>
  );
}
