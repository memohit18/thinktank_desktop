'use client';
import Button from '@/components/ui/Button';

import { memo } from 'react';
import { Handle, Position, useReactFlow, type NodeProps } from '@xyflow/react';
import { X } from 'lucide-react';
import { DesignIconBadge } from '@/components/design/icons/DesignSystemIcon';
import { getPaletteItem, getPaletteResource } from '@/lib/design/palette';
import type { DesignNode } from '@/lib/design/types';

function DesignNodeComponent({ id, data, selected }: NodeProps<DesignNode>) {
  const { deleteElements, updateNodeData } = useReactFlow();
  const palette = getPaletteItem(data.componentType);
  const resource = getPaletteResource(data.componentType, data.resourceId);
  const accent = resource?.accent ?? palette.accent;
  const abbr = resource?.abbr ?? palette.label.slice(0, 2);
  const subtype = resource?.label ?? palette.label;
  const isBoundary = data.componentType === 'boundary';

  const handleDelete = (event: React.MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    void deleteElements({ nodes: [{ id }] });
  };

  const stopNodeDrag = (event: React.SyntheticEvent) => {
    event.stopPropagation();
  };

  return (
    <div
      className={`group relative min-w-[180px] max-w-[240px] rounded-xl border-2 bg-card px-3 py-2.5 shadow-sm ${
        selected ? 'border-accent ring-2 ring-accent/20' : 'border-border'
      } ${isBoundary ? 'border-dashed bg-muted/40' : ''}`}
      style={{ borderColor: selected ? undefined : `${accent}55` }}
    >
      <Button variant="none"
        type="button"
        aria-label="Delete component"
        title="Delete"
        onClick={handleDelete}
        onMouseDown={stopNodeDrag}
        className={`absolute -right-2 -top-2 z-10 flex size-5 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-opacity hover:border-red-500/40 hover:bg-red-500 hover:text-white ${
          selected
            ? 'opacity-100'
            : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
        }`}
      >
        <X className="size-3" strokeWidth={2.5} />
      </Button>

      <Handle
        type="target"
        position={Position.Left}
        className="!size-2.5 !border-2 !border-background !bg-accent"
      />
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5">
          <DesignIconBadge
            resourceId={data.resourceId}
            componentType={data.componentType}
            abbr={abbr}
            accent={accent}
            size="md"
          />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate text-[10px] font-medium text-muted-foreground">
            {palette.label}
            {resource ? ` · ${subtype}` : ''}
          </p>

          {selected ? (
            <>
              <input
                value={data.label}
                aria-label="Label"
                placeholder="Label"
                onChange={(event) =>
                  updateNodeData(id, { label: event.target.value })
                }
                onMouseDown={stopNodeDrag}
                onClick={stopNodeDrag}
                className="nodrag nopan w-full rounded-md border border-border bg-background px-1.5 py-1 text-sm font-semibold text-foreground outline-none focus:border-accent"
              />
              <textarea
                value={data.description ?? ''}
                aria-label="Description"
                placeholder="Description"
                rows={2}
                onChange={(event) =>
                  updateNodeData(id, { description: event.target.value })
                }
                onMouseDown={stopNodeDrag}
                onClick={stopNodeDrag}
                className="nodrag nopan w-full resize-none rounded-md border border-border bg-background px-1.5 py-1 text-[11px] text-muted-foreground outline-none focus:border-accent focus:text-foreground"
              />
            </>
          ) : (
            <>
              <p className="truncate text-sm font-semibold text-foreground">
                {data.label}
              </p>
              {data.description ? (
                <p className="line-clamp-2 text-[11px] text-muted-foreground">
                  {data.description}
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!size-2.5 !border-2 !border-background !bg-accent"
      />
    </div>
  );
}

export default memo(DesignNodeComponent);
