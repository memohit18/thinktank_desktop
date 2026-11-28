/**
 * Session-only registry of pages that have finished their first render.
 * Cleared automatically on hard/browser refresh (in-memory only).
 */
const renderedPages = new Set<string>();
const keepAliveMounted = new Set<string>();

export function markPageRendered(key: string) {
  renderedPages.add(key);
}

export function hasPageRendered(key: string) {
  return renderedPages.has(key);
}

export function markKeepAliveMounted(key: string) {
  keepAliveMounted.add(key);
}

export function getKeepAliveMounted(): string[] {
  return Array.from(keepAliveMounted);
}

export function hasKeepAliveMounted(key: string) {
  return keepAliveMounted.has(key);
}
