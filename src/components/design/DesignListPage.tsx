'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { formatDesignTimestamp } from '@/lib/design/storage';
import {
  useCreateDesignMutation,
  useDeleteDesignMutation,
  useGetDesignsQuery,
} from '@/lib/services/designApi';

export default function DesignListPage() {
  const router = useRouter();
  const { data: items = [], isLoading, isFetching } = useGetDesignsQuery();
  const [createDesign, { isLoading: creating }] = useCreateDesignMutation();
  const [deleteDesign] = useDeleteDesignMutation();

  const handleCreate = async () => {
    const doc = await createDesign({
      name: 'Untitled design',
      kind: 'HLD',
    }).unwrap();
    router.push(`/design/board/${doc.id}`);
  };

  const handleDelete = async (id: string, name: string) => {
    const confirmed = window.confirm(`Delete “${name}”? This cannot be undone.`);
    if (!confirmed) {
      return;
    }
    await deleteDesign(id);
  };

  const ready = !isLoading;

  return (
    <main className="min-h-0 flex-1 overflow-y-auto p-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Design
            </p>
            <h1 className="mt-2 text-2xl font-bold text-foreground">
              Architecture designs
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Sketch HLD and LLD flows on a whiteboard. Work is saved locally
              for now; the same structure is ready for a backend.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCreate()}
            disabled={creating}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {creating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Plus className="size-4" />
            )}
            Create design
          </button>
        </header>

        {!ready ? (
          <div className="flex min-h-[240px] items-center justify-center">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : items.length === 0 ? (
          <section className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 px-6 text-center">
            <p className="text-base font-semibold text-foreground">
              No designs yet
            </p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Create your first whiteboard to map services, data stores, and
              request flow.
            </p>
            <button
              type="button"
              onClick={() => void handleCreate()}
              disabled={creating}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              <Plus className="size-4" />
              Create design
            </button>
          </section>
        ) : (
          <ul className={`grid gap-3 sm:grid-cols-2 ${isFetching ? 'opacity-90' : ''}`}>
            {items.map((item) => (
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
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Updated {formatDesignTimestamp(item.updatedAt)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.nodeCount} components · {item.edgeCount}{' '}
                        connections
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleDelete(item.id, item.name)}
                      aria-label={`Delete ${item.name}`}
                      className="rounded-lg p-2 text-muted-foreground opacity-70 transition-opacity hover:bg-muted hover:text-red-500 group-hover:opacity-100"
                    >
                      <Trash2 className="size-4" />
                    </button>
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
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
