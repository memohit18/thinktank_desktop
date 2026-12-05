'use client';
import Button from '@/components/ui/Button';

import { edgeLineStyle } from '@/lib/design/graphHelpers';
import type {
  DesignEdge,
  DesignEdgeData,
  DesignEdgeLineStyle,
  DesignKind,
  DesignNode,
} from '@/lib/design/types';

const LINE_STYLES: Array<{ value: DesignEdgeLineStyle; label: string }> = [
  { value: 'solid', label: 'Solid' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'animated', label: 'Animated' },
];

type PropertiesPanelProps = {
  kind: DesignKind;
  selectedNode: DesignNode | null;
  selectedEdge: DesignEdge | null;
  onChangeKind: (kind: DesignKind) => void;
  onChangeEdgeLabel: (edgeId: string, label: string) => void;
  onChangeEdgeData: (edgeId: string, patch: DesignEdgeData) => void;
  onDeleteSelection: () => void;
};

export default function PropertiesPanel({
  kind,
  selectedNode,
  selectedEdge,
  onChangeKind,
  onChangeEdgeLabel,
  onChangeEdgeData,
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

            <p className="pt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Line style
            </p>
            <div className="grid grid-cols-3 gap-1">
              {LINE_STYLES.map(({ value, label }) => {
                const active = edgeLineStyle(selectedEdge) === value;
                return (
                  <Button
                    key={value}
                    variant="none"
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChangeEdgeData(selectedEdge.id, { lineStyle: value })
                    }
                    className={`rounded-md border px-1.5 py-1 text-[11px] font-medium ${
                      active
                        ? 'border-accent bg-accent text-accent-foreground'
                        : 'border-border bg-background text-muted-foreground hover:border-accent/50'
                    }`}
                  >
                    {label}
                  </Button>
                );
              })}
            </div>

            <label className="block pt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Step number
              <input
                type="number"
                min={1}
                max={99}
                value={selectedEdge.data?.step ?? ''}
                onChange={(event) => {
                  const raw = event.target.value;
                  const step = raw ? Math.max(1, Math.min(99, Number(raw))) : undefined;
                  onChangeEdgeData(selectedEdge.id, { step });
                }}
                placeholder="Order in the flow (optional)"
                className="mt-1 w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-foreground outline-none focus:border-accent"
              />
            </label>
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
