/**
 * Compatibility facade over the local design repository.
 * Prefer `designApi` / `localDesignRepository` for new code.
 */
import { localDesignRepository } from '@/lib/design/localRepository';
import type {
  CreateDesignInput,
  DesignDocument,
  DesignKind,
  DesignListItem,
  UpdateDesignInput,
} from '@/lib/design/types';

export function listDesigns(): DesignListItem[] {
  return localDesignRepository.list();
}

export function getDesign(id: string): DesignDocument | null {
  return localDesignRepository.getById(id);
}

export function createDesign(input?: CreateDesignInput): DesignDocument {
  return localDesignRepository.create(input);
}

export function updateDesign(
  id: string,
  patch: UpdateDesignInput & {
    nodes?: DesignDocument['graph']['nodes'];
    edges?: DesignDocument['graph']['edges'];
    viewport?: DesignDocument['graph']['viewport'];
    kind?: DesignKind;
    name?: string;
  },
): DesignDocument | null {
  const { nodes, edges, viewport, name, kind, graph, ...rest } = patch as UpdateDesignInput & {
    nodes?: DesignDocument['graph']['nodes'];
    edges?: DesignDocument['graph']['edges'];
    viewport?: DesignDocument['graph']['viewport'];
  };

  void rest;

  return localDesignRepository.update(id, {
    name,
    kind,
    graph: graph ?? {
      ...(nodes ? { nodes } : {}),
      ...(edges ? { edges } : {}),
      ...(viewport ? { viewport } : {}),
    },
  });
}

export function deleteDesign(id: string): boolean {
  return localDesignRepository.remove(id);
}

export function formatDesignTimestamp(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
