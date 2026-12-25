'use client';

import { useEffect, useMemo, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useExclusiveAction } from '@/hooks/useExclusiveAction';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from '@/lib/services/profileApi';
import type { UserProfileDetail } from '@/lib/settings/types';
import { useSettings } from '@/providers/SettingsProvider';

const DEFAULT_COUNTRY_CODE = '+91';

export const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'USA / Canada (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+61', label: 'Australia (+61)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+81', label: 'Japan (+81)' },
  { code: '+49', label: 'Germany (+49)' },
  { code: '+33', label: 'France (+33)' },
  { code: '+86', label: 'China (+86)' },
] as const;

export type CountryCode = (typeof COUNTRY_CODES)[number]['code'];

function splitPhone(phone: string | null | undefined): {
  countryCode: CountryCode;
  nationalNumber: string;
} {
  const trimmed = (phone ?? '').trim();
  if (!trimmed) {
    return { countryCode: DEFAULT_COUNTRY_CODE, nationalNumber: '' };
  }

  const sortedCodes = [...COUNTRY_CODES]
    .map((item) => item.code)
    .sort((a, b) => b.length - a.length);

  const withPlus = trimmed.startsWith('+')
    ? trimmed
    : trimmed.replace(/^00/, '+');

  for (const code of sortedCodes) {
    if (withPlus.startsWith(code)) {
      return {
        countryCode: code,
        nationalNumber: withPlus.slice(code.length).replace(/^[\s-]+/, ''),
      };
    }
  }

  const digits = trimmed.replace(/[\s()-]/g, '');
  if (/^91\d{10}$/.test(digits)) {
    return {
      countryCode: '+91',
      nationalNumber: digits.slice(2),
    };
  }

  return {
    countryCode: DEFAULT_COUNTRY_CODE,
    nationalNumber: trimmed.replace(/^0+/, ''),
  };
}

function composePhone(countryCode: string, nationalNumber: string) {
  const local = nationalNumber.trim().replace(/^0+/, '');
  if (!local) return '';
  return `${countryCode} ${local}`.replace(/\s+/g, ' ').trim();
}

export type ProfileFormState = {
  name: string;
  email: string;
  countryCode: CountryCode;
  nationalNumber: string;
  avatar: string | null;
  avatarImageId: string | null;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

function formPhone(form: Pick<ProfileFormState, 'countryCode' | 'nationalNumber'>) {
  return composePhone(form.countryCode, form.nationalNumber);
}

/** Name, phone number, photo and password. Shared by desktop and phones. */
export function useProfileForm() {
  const { showToast } = useToast();
  const { userProfile, updateUserProfile } = useSettings();
  const { data: apiProfile, isLoading } = useGetProfileQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();
  const { isLocked: isSaveLocked, runExclusive } = useExclusiveAction({
    cooldownMs: 600,
  });
  const saveBusy = isSaving || isSaveLocked;

  const sourceProfile = useMemo<UserProfileDetail>(() => {
    if (apiProfile) {
      return {
        name: apiProfile.name,
        email: apiProfile.email,
        phone: apiProfile.phone ?? '',
        role: apiProfile.role,
        avatar: apiProfile.avatar,
      };
    }

    return userProfile;
  }, [apiProfile, userProfile]);

  const sourcePhoneParts = useMemo(
    () => splitPhone(sourceProfile.phone),
    [sourceProfile.phone],
  );

  const [form, setForm] = useState<ProfileFormState>({
    name: sourceProfile.name,
    email: sourceProfile.email,
    countryCode: sourcePhoneParts.countryCode,
    nationalNumber: sourcePhoneParts.nationalNumber,
    avatar: sourceProfile.avatar,
    avatarImageId: null,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    const parts = splitPhone(sourceProfile.phone);
    setForm((current) => ({
      ...current,
      name: sourceProfile.name,
      email: sourceProfile.email,
      countryCode: parts.countryCode,
      nationalNumber: parts.nationalNumber,
      avatar: sourceProfile.avatar,
      avatarImageId: null,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }));
  }, [sourceProfile]);

  const composedPhone = formPhone(form);
  const profileDirty =
    form.name !== sourceProfile.name ||
    composedPhone !== (sourceProfile.phone || '') ||
    form.avatar !== sourceProfile.avatar;
  const passwordDirty =
    Boolean(form.currentPassword) ||
    Boolean(form.newPassword) ||
    Boolean(form.confirmPassword);
  const isDirty = profileDirty || passwordDirty;

  function resetFormFromSource() {
    const parts = splitPhone(sourceProfile.phone);
    setForm({
      name: sourceProfile.name,
      email: sourceProfile.email,
      countryCode: parts.countryCode,
      nationalNumber: parts.nationalNumber,
      avatar: sourceProfile.avatar,
      avatarImageId: null,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  }

  /** True once the changes are stored. */
  async function save() {
    if (!isDirty || saveBusy) return false;

    const trimmedName = form.name.trim();
    const phone = formPhone(form);

    if (profileDirty && !trimmedName) {
      showToast('Name is required.', 'error');
      return false;
    }

    if (passwordDirty) {
      if (!form.currentPassword || !form.newPassword) {
        showToast('Enter current and new password to change it.', 'error');
        return false;
      }
      if (form.newPassword.length < 8) {
        showToast('New password must be at least 8 characters.', 'error');
        return false;
      }
      if (form.newPassword !== form.confirmPassword) {
        showToast('New password and confirmation do not match.', 'error');
        return false;
      }
    }

    const saved = await runExclusive(async () => {
      try {
        const payload: {
          name?: string;
          phone?: string | null;
          avatar?: string | null;
          currentPassword?: string;
          newPassword?: string;
        } = {};

        if (profileDirty) {
          payload.name = trimmedName;
          payload.phone = phone || null;
          payload.avatar = form.avatar;
        }
        if (passwordDirty) {
          payload.currentPassword = form.currentPassword;
          payload.newPassword = form.newPassword;
        }

        const updated = await updateProfile(payload).unwrap();

        updateUserProfile({
          name: updated.name || trimmedName,
          phone: updated.phone ?? phone,
          avatar: updated.avatar ?? form.avatar,
        });
        showToast(
          passwordDirty && !profileDirty
            ? 'Password updated successfully.'
            : 'Profile updated successfully.',
        );
        setForm((current) => ({
          ...current,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        }));
        return true;
      } catch (error) {
        showToast(
          getApiErrorMessage(error, 'Failed to update profile.'),
          'error',
        );
        return false;
      }
    });
    return saved ?? false;
  }

  return {
    form,
    setForm,
    sourceProfile,
    isLoading,
    isDirty,
    saveBusy,
    reset: resetFormFromSource,
    save,
  };
}
