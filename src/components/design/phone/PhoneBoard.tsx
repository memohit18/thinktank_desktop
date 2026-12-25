'use client';

import { useMemo, useState } from 'react';
import { ReactFlow, useReactFlow } from '@xyflow/react';
import {
  Box,
  Grid3x3,
  Maximize,
  Plus,
  SlidersHorizontal,
  Spline,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import {
  AddComponentSheet,
  CanvasSheet,
  ComponentSheet,
  ConnectionSheet,
} from '@/components/design/phone/BoardSheets';
import { routeEdges } from '@/components/design/phone/designParts';
import PhoneDesignNode from '@/components/design/phone/PhoneDesignNode';
import { BoardBackground } from '@/components/design/whiteboard/BoardBackgroundPicker';
import {
  BackHeader,
  EmptyCard,
  LoadingCards,
  PhoneButton,
  PhoneLink,
  RoundButton,
  SMALL_CLASS,
  TITLE_CLASS,
} from '@/components/phone/kit';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { PHONE_FIT, type DesignBoard } from '@/hooks/useDesignBoard';
import type { DesignEdge, DesignNode } from '@/lib/design/types';

const NODE_TYPES = { design: PhoneDesignNode };

const SAVE_TEXT: Record<DesignBoard['saveState'], string> = {
  idle: 'Saved',
  saved: 'Saved',
  saving: 'Saving',
  local: 'Saved on this phone only',
  failed: 'Not saved, check your connection',
};

/** A whiteboard on a phone. The desktop version is DesignBoardPage. */
export default function PhoneBoard({ board }: { board: DesignBoard }) {
  if (board.isMissing || board.isError) {
    return (
      <div className="flex flex-1 flex-col gap-5 px-5 pt-2">
        <BackHeader href="/design" backLabel="Back to designs" />
        <EmptyCard
          icon={Box}
          tone="peach"
          title={
            board.isMissing ? 'Design not found' : 'This design did not load'
          }
          message={
            board.isMissing
              ? 'It may have been deleted, or it belongs to another account.'
              : 'Check your connection and open it again.'
          }
        >
          <PhoneLink href="/design">Back to designs</PhoneLink>
        </EmptyCard>
      </div>
    );
  }
  if (board.isLoading) {
    return (
      <div className="flex-1 px-5 pt-5">
        <LoadingCards label="Loading whiteboard" />
      </div>
    );
  }
  return <OpenBoard board={board} />;
}

function OpenBoard({ board }: { board: DesignBoard }) {
  const { showToast } = useToast();
  const { fitView, deleteElements } = useReactFlow<DesignNode, DesignEdge>();
  const [sheet, setSheet] = useState<'add' | 'edit' | 'canvas' | null>(null);
  /** Connecting takes two taps: from which component, then to which. */
  const [connecting, setConnecting] = useState<{ from?: DesignNode } | null>(
    null,
  );
  const { nodes, displayEdges, selectedNode, selectedEdge } = board;
  const edges = useMemo(
    () => routeEdges(displayEdges, nodes),
    [displayEdges, nodes],
  );
  const close = () => setSheet(null);
  const showAll = () => void fitView({ ...PHONE_FIT, duration: 300 });

  const pickForConnection = (node: DesignNode) => {
    if (!connecting) return;
    if (node.data.componentType === 'note') {
      showToast('Notes cannot be connected.', 'error');
      return;
    }
    const { from } = connecting;
    if (!from) {
      setConnecting({ from: node });
      return;
    }
    if (from.id === node.id) return;
    board.onConnect({
      source: from.id,
      target: node.id,
      sourceHandle: null,
      targetHandle: null,
    });
    setConnecting(null);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="px-5 pb-3 pt-2">
        <BackHeader
          href="/design"
          backLabel="Back to designs"
          title={
            <span className="block min-w-0">
              <input
                aria-label="Design name"
                value={board.name}
                placeholder="Untitled design"
                onChange={(event) => board.setName(event.target.value)}
                className={`block w-full truncate bg-transparent outline-none focus-visible:underline ${TITLE_CLASS}`}
              />
              <span
                role="status"
                className={`block truncate font-normal tracking-normal text-muted-foreground ${SMALL_CLASS}`}
              >
                {SAVE_TEXT[board.saveState]}
              </span>
            </span>
          }
        >
          <RoundButton
            icon={Undo2}
            label="Undo"
            tone="card"
            debounce={false}
            disabled={!board.canUndo}
            onClick={board.undo}
          />
          {board.isDraft ? (
            <PhoneButton
              tone="ink"
              size="sm"
              className="!min-h-11"
              disabled={board.isSavingToAccount}
              onClick={() => void board.saveToAccount()}
            >
              {board.isSavingToAccount ? 'Saving' : 'Save'}
            </PhoneButton>
          ) : null}
        </BackHeader>
      </div>
      {board.saveError ? (
        <p
          role="alert"
          className="bg-difficulty-hard-bg px-5 py-2.5 text-[13px] leading-[18px] text-difficulty-hard-text"
        >
          {board.saveError}
        </p>
      ) : null}

      <div className="relative min-h-0 flex-1 bg-muted [--xy-connectionline-stroke:var(--foreground)] [--xy-edge-label-background-color:var(--muted)] [--xy-edge-label-color:var(--foreground)] [--xy-edge-stroke-selected:var(--foreground)] [--xy-edge-stroke:var(--foreground)]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          minZoom={0.15}
          fitView
          fitViewOptions={PHONE_FIT}
          onNodesChange={board.onNodesChange}
          onEdgesChange={board.onEdgesChange}
          onNodeDragStop={board.handleNodeDragStop}
          onSelectionChange={board.onSelectionChange}
          onNodeClick={(_, node) => pickForConnection(node)}
          deleteKeyCode={null}
          proOptions={{ hideAttribution: true }}
          defaultEdgeOptions={{
            type: 'smoothstep',
            // Wide enough for a finger.
            interactionWidth: 36,
          }}
        >
          <BoardBackground
            pref={board.boardBackground}
            canvasColor="var(--muted)"
          />
        </ReactFlow>

        {connecting ? (
          <div className="absolute inset-x-5 top-4 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-card py-2 pl-4 pr-2 shadow-sm">
            <p role="status" className="text-sm font-semibold leading-5">
              {connecting.from
                ? `From ${connecting.from.data.label}. Tap where it goes.`
                : 'Tap the component where it starts.'}
            </p>
            <PhoneButton
              tone="soft"
              size="sm"
              onClick={() => setConnecting(null)}
            >
              Cancel
            </PhoneButton>
          </div>
        ) : nodes.length === 0 ? (
          <div className="pointer-events-none absolute inset-x-5 top-1/4 text-center">
            <p className={TITLE_CLASS}>Nothing here yet</p>
            <p className={`mt-1 text-muted-foreground ${SMALL_CLASS}`}>
              Tap Add to place your first component.
            </p>
          </div>
        ) : null}

        <div
          role="toolbar"
          aria-label="Whiteboard"
          className="absolute inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] mx-auto flex h-[4.25rem] max-w-md items-center rounded-[1.875rem] bg-sidebar-bg p-[7px] shadow-[0_12px_28px_rgba(26,28,34,0.28)] dark:ring-1 dark:ring-sidebar-border"
        >
          <Tool
            icon={Plus}
            label="Add"
            isActive={!connecting}
            onClick={() => {
              setConnecting(null);
              setSheet('add');
            }}
          />
          <Tool
            icon={Spline}
            label="Connect"
            isActive={connecting !== null}
            disabled={nodes.length < 2}
            onClick={() => setConnecting(connecting ? null : {})}
          />
          <Tool
            icon={SlidersHorizontal}
            label="Edit"
            disabled={!selectedNode && !selectedEdge}
            onClick={() => setSheet('edit')}
          />
          <Tool
            icon={Grid3x3}
            label="Canvas"
            onClick={() => setSheet('canvas')}
          />
          <Tool
            icon={Maximize}
            label="Fit"
            disabled={nodes.length === 0}
            onClick={showAll}
          />
        </div>
      </div>

      {sheet === 'add' ? (
        <AddComponentSheet
          onClose={close}
          onAdd={(selection) => {
            board.addComponent(selection);
            close();
            // The new component needs a moment to get its size.
            window.setTimeout(showAll, 100);
          }}
        />
      ) : null}
      {sheet === 'edit' && selectedNode ? (
        <ComponentSheet
          node={selectedNode}
          onClose={close}
          onDelete={() => {
            close();
            void deleteElements({ nodes: [{ id: selectedNode.id }] });
          }}
        />
      ) : null}
      {sheet === 'edit' && !selectedNode && selectedEdge ? (
        <ConnectionSheet
          edge={selectedEdge}
          board={board}
          onClose={close}
          onDelete={() => {
            close();
            void deleteElements({ edges: [{ id: selectedEdge.id }] });
          }}
        />
      ) : null}
      {sheet === 'canvas' ? (
        <CanvasSheet board={board} onClose={close} />
      ) : null}
    </div>
  );
}

function Tool({
  icon: Icon,
  label,
  isActive = false,
  ...rest
}: {
  icon: LucideIcon;
  label: string;
  isActive?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="none"
      debounce={false}
      className={`flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-[1.4375rem] text-[11px] font-semibold leading-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40 ${
        isActive
          ? 'bg-sidebar-active-bg text-sidebar-active-fg'
          : 'text-sidebar-text'
      }`}
      {...rest}
    >
      <Icon className="size-[21px]" aria-hidden />
      {label}
    </Button>
  );
}
