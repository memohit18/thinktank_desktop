'use client';

import { useMemo, useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import { Trash2 } from 'lucide-react';
import { KIND_LABEL } from '@/components/design/phone/designParts';
import { DesignIconBadge } from '@/components/design/icons/DesignSystemIcon';
import {
  PATTERNS,
  SHADES,
} from '@/components/design/whiteboard/BoardBackgroundPicker';
import { LINE_STYLES } from '@/components/design/whiteboard/PropertiesPanel';
import {
  Chips,
  Field,
  PhoneButton,
  SearchField,
  Segments,
  SMALL_CLASS,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import Button from '@/components/ui/Button';
import type { DesignBoard } from '@/hooks/useDesignBoard';
import { edgeLineStyle } from '@/lib/design/graphHelpers';
import {
  DESIGN_PALETTE,
  PALETTE_CATEGORIES,
  getPaletteItem,
  type PaletteCategory,
  type PaletteSelection,
} from '@/lib/design/palette';
import type { DesignEdge, DesignKind, DesignNode } from '@/lib/design/types';

const CATEGORY_LABEL: Partial<Record<PaletteCategory, string>> = {
  LLD: 'Low level',
};

const CATEGORIES = PALETTE_CATEGORIES.map((value) => ({
  value,
  label: CATEGORY_LABEL[value] ?? value,
}));

const ALL_COMPONENTS: PaletteSelection[] = DESIGN_PALETTE.flatMap((item) =>
  item.resources.map((resource) => ({ item, resource })),
);

export function AddComponentSheet({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (selection: PaletteSelection) => void;
}) {
  const [category, setCategory] = useState<PaletteCategory>('Core');
  const [query, setQuery] = useState('');

  const search = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      ALL_COMPONENTS.filter(({ item, resource }) =>
        search
          ? `${resource.label} ${resource.description} ${item.label}`
              .toLowerCase()
              .includes(search)
          : item.category === category,
      ),
    [category, search],
  );

  return (
    <PhoneSheet title="Add a component" onClose={onClose}>
      <SearchField
        placeholder="Search components"
        value={query}
        onChange={setQuery}
      />
      {/* A search looks through every category. */}
      {search ? null : (
        <div className="shrink-0">
          <Chips
            label="Category"
            scroll
            options={CATEGORIES}
            value={category}
            onChange={setCategory}
          />
        </div>
      )}
      {shown.length ? (
        <ul aria-label="Components" className="grid grid-cols-2 gap-2">
          {shown.map(({ item, resource }) => (
            <li key={`${item.type}-${resource.id}`} className="flex min-w-0">
              <Button
                variant="none"
                onClick={() => onAdd({ item, resource })}
                className="flex min-w-0 flex-1 flex-col items-start rounded-[1.125rem] bg-background p-3.5 text-left"
              >
                <DesignIconBadge
                  resourceId={resource.id}
                  componentType={item.type}
                  abbr={resource.abbr}
                  accent={resource.accent ?? item.accent}
                />
                <span className="mt-2 text-sm font-semibold leading-5">
                  {resource.label}
                </span>
                <span className="mt-0.5 text-xs leading-4 text-muted-foreground">
                  {item.label}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="py-4 text-sm text-muted-foreground">
          No component matches “{query}”.
        </p>
      )}
    </PhoneSheet>
  );
}

export function ComponentSheet({
  node,
  onClose,
  onDelete,
}: {
  node: DesignNode;
  onClose: () => void;
  onDelete: () => void;
}) {
  const { updateNodeData } = useReactFlow<DesignNode, DesignEdge>();
  const { label, description, componentType } = node.data;
  return (
    <PhoneSheet
      title={label || getPaletteItem(componentType).label}
      onClose={onClose}
      footer={
        <EditFooter noun="component" onClose={onClose} onDelete={onDelete} />
      }
    >
      <Field
        label="Name"
        value={label}
        onChange={(value) => updateNodeData(node.id, { label: value })}
      />
      <Field
        label="Description"
        rows={componentType === 'note' ? 5 : 2}
        value={description ?? ''}
        onChange={(value) => updateNodeData(node.id, { description: value })}
      />
    </PhoneSheet>
  );
}

export function ConnectionSheet({
  edge,
  board,
  onClose,
  onDelete,
}: {
  edge: DesignEdge;
  board: DesignBoard;
  onClose: () => void;
  onDelete: () => void;
}) {
  return (
    <PhoneSheet
      title="Connection"
      onClose={onClose}
      footer={
        <EditFooter noun="connection" onClose={onClose} onDelete={onDelete} />
      }
    >
      <Field
        label="Label"
        placeholder="HTTPS"
        value={String(edge.label ?? '')}
        onChange={(value) => board.changeEdgeLabel(edge.id, value)}
      />
      <Group title="Line style">
        <Segments
          label="Line style"
          options={LINE_STYLES}
          value={edgeLineStyle(edge)}
          onChange={(lineStyle) => board.changeEdgeData(edge.id, { lineStyle })}
        />
      </Group>
      <Field
        label="Step number (optional)"
        type="number"
        value={edge.data?.step ? String(edge.data.step) : ''}
        onChange={(value) => {
          const step = Math.round(Number(value));
          board.changeEdgeData(edge.id, {
            step: step > 0 ? Math.min(step, 99) : undefined,
          });
        }}
      />
    </PhoneSheet>
  );
}

const toOption = <T extends string>({
  id,
  label,
}: {
  id: T;
  label: string;
}) => ({
  value: id,
  label,
});

const KINDS = (Object.keys(KIND_LABEL) as DesignKind[]).map((value) => ({
  value,
  label: KIND_LABEL[value],
}));

export function CanvasSheet({
  board,
  onClose,
}: {
  board: DesignBoard;
  onClose: () => void;
}) {
  const { boardBackground, setBoardBackground } = board;
  return (
    <PhoneSheet
      title="Canvas"
      onClose={onClose}
      footer={
        <PhoneButton tone="ink" onClick={onClose}>
          Done
        </PhoneButton>
      }
    >
      <Group title="Pattern">
        <Segments
          label="Pattern"
          options={PATTERNS.map(toOption)}
          value={boardBackground.pattern}
          onChange={(pattern) => setBoardBackground({ pattern })}
        />
      </Group>
      {boardBackground.pattern === 'plain' ? null : (
        <Group title="Shade">
          <Segments
            label="Shade"
            options={SHADES.map(toOption)}
            value={boardBackground.shade}
            onChange={(shade) => setBoardBackground({ shade })}
          />
        </Group>
      )}
      <Group title="Diagram type">
        <Segments
          label="Diagram type"
          options={KINDS}
          value={board.kind}
          onChange={board.setKind}
        />
      </Group>
    </PhoneSheet>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className={`font-semibold ${SMALL_CLASS}`}>{title}</h3>
      {children}
    </div>
  );
}

/** Undo brings a deleted part back, so it does not ask again. */
function EditFooter({
  noun,
  onClose,
  onDelete,
}: {
  noun: string;
  onClose: () => void;
  onDelete: () => void;
}) {
  return (
    <>
      <PhoneButton tone="danger" icon={Trash2} onClick={onDelete}>
        Delete {noun}
      </PhoneButton>
      <PhoneButton tone="ink" onClick={onClose}>
        Done
      </PhoneButton>
    </>
  );
}
