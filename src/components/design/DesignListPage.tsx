'use client';

import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import DesignApiErrorState from '@/components/design/DesignApiErrorState';
import PhoneDesigns from '@/components/design/phone/PhoneDesigns';
import Button from '@/components/ui/Button';
import OnceLoader from '@/components/ui/OnceLoader';
import { useDesignList } from '@/hooks/useDesignList';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { formatDesignTimestamp } from '@/lib/design/format';
import { isLocalDesignId } from '@/lib/design/localDrafts';

export default function DesignListPage() {
  const isPhone = useIsMobileNav();
  const list = useDesignList();

  if (isPhone) return <PhoneDesigns list={list} />;

  const { items, isLoading, isFetching, create, actionError } = list;

  const handleDelete = (id: string, name: string) => {
    const confirmed = window.confirm(
      `Delete “${name}”? This cannot be undone.`,
    );
    if (confirmed) void list.remove(id);
  };

  return (
    <main className="min-h-0 flex-1 overflow-y-auto py-2 sm:p-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 sm:gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Design
            </p>
            <h1 className="mt-2 text-2xl font-bold text-foreground">
              Architecture designs
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              New boards stay local until you save them. After the first save,
              changes sync to your account automatically.
            </p>
          </div>

          <Button variant="none"
            type="button"
            onClick={create}
            disabled={isLoading && !list.hasLoaded}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Plus className="size-4" />
            Create design
          </Button>
        </header>

        {actionError ? (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
            {actionError}
          </p>
        ) : null}

        <OnceLoader
          cacheKey="design-list"
          isLoading={isLoading}
          hasContent={list.hasLoaded}
          label="Loading designs…"
          className="min-h-[240px]"
        >
        {list.isError ? (
          <DesignApiErrorState
            title="Could not load designs"
            message="The Design API did not respond. Check that the service is running, then retry."
            isRetrying={isFetching}
            onRetry={() => void list.refetch()}
          />
        ) : items.length === 0 ? (
          <section className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 px-6 text-center">
            <p className="text-base font-semibold text-foreground">
              No designs yet
            </p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Create your first whiteboard to map services, data stores, and
              request flow.
            </p>
            <Button variant="none"
              type="button"
              onClick={create}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              <Plus className="size-4" />
              Create design
            </Button>
          </section>
        ) : (
          <ul
            className={`grid gap-3 sm:grid-cols-2 ${isFetching ? 'opacity-90' : ''}`}
          >
            {items.map((item) => {
              const draft = isLocalDesignId(item.id);
              return (
                <li key={item.id}>
                  <article className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-accent/40">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-base font-semibold text-foreground">
                            {item.name}
                          </h2>
                          <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            {item.kind}
                          </span>
                          {draft ? (
                            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                              Draft
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          Updated {formatDesignTimestamp(item.updatedAt)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.nodeCount} components · {item.edgeCount}{' '}
                          connections
                          {draft ? ' · local only' : ''}
                        </p>
                      </div>

                      <Button variant="none"
                        type="button"
                        onClick={() => handleDelete(item.id, item.name)}
                        disabled={list.isDeleting}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-lg p-2 text-muted-foreground opacity-70 transition-opacity hover:bg-muted hover:text-red-500 group-hover:opacity-100 disabled:opacity-40"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>

                    <div className="mt-4 flex flex-1 items-end">
                      <Link
                        href={`/design/board/${item.id}`}
                        className="inline-flex rounded-lg bg-foreground px-3 py-2 text-sm font-medium text-background hover:opacity-90"
                      >
                        Open whiteboard
                      </Link>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
        </OnceLoader>
      </div>
    </main>
  );
}
