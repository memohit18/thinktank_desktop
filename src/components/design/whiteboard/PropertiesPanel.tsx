'use client';
import Button from '@/components/ui/Button';

import type { DesignEdge, DesignKind, DesignNode } from '@/lib/design/types';

type PropertiesPanelProps = {
  kind: DesignKind;
  selectedNode: DesignNode | null;
  selectedEdge: DesignEdge | null;
  onChangeKind: (kind: DesignKind) => void;
  onChangeEdgeLabel: (edgeId: string, label: string) => void;
  onDeleteSelection: () => void;
};

export default function PropertiesPanel({
  kind,
  selectedNode,
  selectedEdge,
  onChangeKind,
  onChangeEdgeLabel,
  onDeleteSelection,
}: PropertiesPanelProps) {
  const hasSelection = Boolean(selectedNode || selectedEdge);

  return (
    <aside className="flex shrink-0 flex-col border-t border-border bg-card">
      <div className="border-b border-border px-3 py-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Properties
        </p>
      </div>

      <div className="space-y-4 p-3">
        <section className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Diagram type
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {(['HLD', 'LLD'] as const).map((value) => (
              <Button variant="none"
                key={value}
                type="button"
                onClick={() => onChangeKind(value)}
                className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                  kind === value
                    ? 'bg-accent text-accent-foreground'
                    : 'border border-border bg-background text-muted-foreground hover:bg-muted'
                }`}
              >
                {value}
              </Button>
            ))}
          </div>
        </section>

        {selectedEdge ? (
          <section className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Connection label
            </p>
            <input
              value={String(selectedEdge.label ?? '')}
              onChange={(event) =>
                onChangeEdgeLabel(selectedEdge.id, event.target.value)
              }
              placeholder="e.g. HTTPS, async"
              className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
          </section>
        ) : null}

        {hasSelection ? (
          <Button variant="none"
            type="button"
            onClick={onDeleteSelection}
            className="w-full rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-500/15"
          >
            Delete selection
          </Button>
        ) : null}
      </div>
    </aside>
  );
}
