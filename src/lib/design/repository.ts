import type {
  CreateDesignInput,
  DesignDocument,
  DesignListItem,
  UpdateDesignInput,
} from '@/lib/design/types';

/**
 * Persistence contract for designs.
 * Local adapter today; swap for an HTTP implementation when the API is ready.
 */
export type DesignRepository = {
  list(): DesignListItem[];
  getById(id: string): DesignDocument | null;
  create(input?: CreateDesignInput): DesignDocument;
  update(id: string, input: UpdateDesignInput): DesignDocument | null;
  remove(id: string): boolean;
};
