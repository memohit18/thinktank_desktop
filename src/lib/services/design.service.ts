import type {
  CreateDesignDto,
  UpdateDesignDto,
} from '@/lib/design/types';

/** HTTP path helpers for Design APIs (`/api/design` → services). */
export const designService = {
  list() {
    return '/design';
  },
  byId(designId: string) {
    return `/design/${encodeURIComponent(designId)}`;
  },
  create(body: CreateDesignDto) {
    return {
      url: '/design',
      method: 'POST' as const,
      body,
    };
  },
  update(designId: string, body: UpdateDesignDto) {
    return {
      url: `/design/${encodeURIComponent(designId)}`,
      method: 'PATCH' as const,
      body,
    };
  },
  remove(designId: string) {
    return {
      url: `/design/${encodeURIComponent(designId)}`,
      method: 'DELETE' as const,
    };
  },
};
