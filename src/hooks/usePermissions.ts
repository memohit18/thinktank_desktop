'use client';

import { useCallback, useMemo } from 'react';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';
import {
  applyPermissionEntriesToSettings,
  buildSettingsPermissionEntries,
} from '@/lib/permissions/settingsPermissions';
import type { PermissionEntry, UserPermissionRecord } from '@/lib/permissions/types';
import type { PortalSettings } from '@/lib/settings/types';
import {
  useGetMyPermissionsQuery,
  useSavePermissionsMutation,
} from '@/lib/services/permissionsApi';
import { RTK_QUERY_STABLE_CACHE } from '@/lib/services/rtkQueryDefaults';

/**
 * Desktop mapping for permissions GET/POST:
 * - GET  /api/permissions/me
 * - POST /api/permissions   (upsert workspace layout + theme)
 */
export function usePermissions() {
  const query = useGetMyPermissionsQuery(undefined, RTK_QUERY_STABLE_CACHE);
  const [savePermissions, saveState] = useSavePermissionsMutation();

  const record: UserPermissionRecord | null = query.data ?? null;
  const entries: PermissionEntry[] = record?.permissions ?? [];

  const workspaceSettings = useMemo(() => {
    if (!entries.length) return null;
    return applyPermissionEntriesToSettings(
      {
        colorTheme: 'studio',
        workspace: {
          sidebarMode: 'dynamic',
          contentAlignment: 'full',
        },
        modules: [],
      },
      entries,
    );
  }, [entries]);

  const saveWorkspaceAndTheme = useCallback(
    async (
      settings: Pick<PortalSettings, 'colorTheme' | 'workspace'>,
      existing: PermissionEntry[] = entries,
    ) => {
      const next = buildSettingsPermissionEntries(settings, existing);
      return savePermissions({ permissions: next }).unwrap();
    },
    [entries, savePermissions],
  );

  const savePermissionEntries = useCallback(
    (next: PermissionEntry[]) => savePermissions({ permissions: next }).unwrap(),
    [savePermissions],
  );

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    record,
    entries,
    workspaceSettings,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    isSuccess: query.isSuccess,
    isSaving: saveState.isLoading,
    errorMessage: query.isError
      ? getApiErrorMessage(query.error, 'Could not load permissions')
      : null,
    saveErrorMessage: saveState.isError
      ? getApiErrorMessage(saveState.error, 'Could not save permissions')
      : null,
    refetch,
    saveWorkspaceAndTheme,
    savePermissions: savePermissionEntries,
  };
}
