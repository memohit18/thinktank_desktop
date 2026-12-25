'use client';

import { memo } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { END } from '@/components/design/phone/designParts';
import { DesignIconBadge } from '@/components/design/icons/DesignSystemIcon';
import { GROUP_MIN_SIZE } from '@/components/design/whiteboard/DesignNode';
import { getPaletteItem, getPaletteResource } from '@/lib/design/palette';
import type { DesignNode } from '@/lib/design/types';

/** Edited in a sheet, not in place like the desktop's DesignNode. */
function PhoneDesignNode({ data, selected }: NodeProps<DesignNode>) {
  const palette = getPaletteItem(data.componentType);
  const resource = getPaletteResource(data.componentType, data.resourceId);
  const subtype = resource?.label ?? palette.label;

  if (data.componentType === 'note') {
    return (
      <div
        className={`h-full min-h-[90px] w-full min-w-[200px] rounded-2xl bg-pastel-peach px-3.5 py-3 text-foreground ${
          selected ? 'ring-[3px] ring-foreground' : ''
        }`}
      >
        <Resizer isVisible={selected} minWidth={200} minHeight={90} />
        <p className="text-sm font-semibold leading-5">{data.label}</p>
        {data.description ? (
          <p className="mt-1 whitespace-pre-line text-xs leading-4">
            {data.description}
          </p>
        ) : null}
      </div>
    );
  }

  const isGroup = data.componentType === 'boundary';
  const text = (
    <div className="flex items-center gap-2.5">
      <DesignIconBadge
        resourceId={data.resourceId}
        componentType={data.componentType}
        abbr={resource?.abbr ?? palette.label.slice(0, 2)}
        accent={resource?.accent ?? palette.accent}
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold leading-5">
          {data.label || subtype}
        </p>
        <p className="truncate text-xs leading-4 text-muted-foreground">
          {data.description || subtype}
        </p>
      </div>
    </div>
  );

  return (
    <div
      className={
        isGroup
          ? `h-full w-full rounded-3xl border-dashed border-foreground/60 bg-card/40 p-3 text-foreground ${
              selected ? 'border-[3px]' : 'border-2'
            }`
          : `min-w-[180px] max-w-[240px] rounded-[1.125rem] bg-card px-3 py-3 text-foreground ring-foreground ${
              selected ? 'ring-[3px]' : 'ring-1'
            }`
      }
      style={
        isGroup
          ? {
              minWidth: GROUP_MIN_SIZE.width,
              minHeight: GROUP_MIN_SIZE.height,
            }
          : undefined
      }
    >
      {isGroup ? (
        <Resizer
          isVisible={selected}
          minWidth={GROUP_MIN_SIZE.width}
          minHeight={GROUP_MIN_SIZE.height}
        />
      ) : null}
      {text}
      <End type="target" position={Position.Left} />
      <End type="source" position={Position.Right} />
      <End type="target" position={Position.Top} id={END.top} />
      <End type="source" position={Position.Bottom} id={END.bottom} />
    </div>
  );
}

/** Where a line ends. Too small for a finger, so "Connect" makes the lines. */
function End(props: {
  type: 'source' | 'target';
  position: Position;
  id?: string;
}) {
  return (
    <Handle
      {...props}
      isConnectable={false}
      className="!pointer-events-none !opacity-0"
    />
  );
}

function Resizer(props: {
  isVisible: boolean;
  minWidth: number;
  minHeight: number;
}) {
  return (
    <NodeResizer
      {...props}
      lineClassName="!border-foreground"
      handleClassName="!size-4 !rounded-full !border-2 !border-foreground !bg-card"
    />
  );
}

export default memo(PhoneDesignNode);
