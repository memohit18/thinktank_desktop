'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type OnNodeDrag,
  type OnSelectionChangeParams,
  type Viewport,
} from '@xyflow/react';
import { useBoardBackground } from '@/components/design/whiteboard/BoardBackgroundPicker';
import {
  GROUP_DEFAULT_SIZE,
  NOTE_DEFAULT_SIZE,
  dropMissingParents,
  isGroupNode,
  sortParentsFirst,
  toDisplayEdge,
} from '@/lib/design/graphHelpers';
import {
  deleteLocalDraft,
  isLocalDesignId,
  readLocalDraft,
  writeLocalDraft,
} from '@/lib/design/localDrafts';
import type { PaletteSelection } from '@/lib/design/palette';
import type {
  DesignDocument,
  DesignEdge,
  DesignEdgeData,
  DesignKind,
  DesignNode as DesignFlowNode,
} from '@/lib/design/types';
import {
  useCreateDesignMutation,
  useGetDesignByIdQuery,
  useUpdateDesignMutation,
} from '@/lib/services/designApi';
import { getApiErrorMessage } from '@/lib/services/getApiErrorMessage';

/** Leaves room for the toolbar at the bottom of the phone board. */
export const PHONE_FIT = {
  padding: { top: '28px', right: '20px', bottom: '116px', left: '20px' },
  maxZoom: 1,
} as const;

type Snapshot = {
  nodes: DesignFlowNode[];
  edges: DesignEdge[];
  /** To compare by content. Selecting or measuring is not an edit. */
  key: string;
};

const MAX_UNDO_STEPS = 50;

function takeSnapshot(nodes: DesignFlowNode[], edges: DesignEdge[]): Snapshot {
  const plainNodes = nodes.map((node) => ({ ...node, selected: false }));
  const plainEdges = edges.map((edge) => ({ ...edge, selected: false }));
  const key = JSON.stringify([
    plainNodes.map(({ id, position, width, height, parentId, data }) => [
      id,
      position,
      width,
      height,
      parentId,
      data,
    ]),
    plainEdges.map(({ id, source, target, label, data }) => [
      id,
      source,
      target,
      label,
      data,
    ]),
  ]);
  return { nodes: plainNodes, edges: plainEdges, key };
}

/** One whiteboard: its content, autosave and undo. Needs a ReactFlowProvider. */
export function useDesignBoard(
  designId: string,
  /** Phones show the whole board first, not the part last seen on a desktop. */
  { fitOnOpen = false }: { fitOnOpen?: boolean } = {},
) {
  const router = useRouter();
  const isDraft = isLocalDesignId(designId);
  const {
    screenToFlowPosition,
    setViewport,
    fitView,
    getIntersectingNodes,
    getInternalNode,
  } = useReactFlow<DesignFlowNode, DesignEdge>();
  const [boardBackground, setBoardBackground] = useBoardBackground();
  const {
    data: remoteLoaded,
    isLoading: remoteLoading,
    isError,
    error,
  } = useGetDesignByIdQuery(designId, { skip: isDraft });
  const [createDesign, { isLoading: creating }] = useCreateDesignMutation();
  const [updateDesign] = useUpdateDesignMutation();

  const [localDoc, setLocalDoc] = useState<DesignDocument | null>(() =>
    isDraft ? readLocalDraft(designId) : null,
  );
  const loaded = isDraft ? localDoc : remoteLoaded;

  const [nodes, setNodes, onNodesChange] = useNodesState<DesignFlowNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<DesignEdge>([]);
  const [kind, setKind] = useState<DesignKind>('HLD');
  const [name, setName] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<
    'idle' | 'saving' | 'saved' | 'local' | 'failed'
  >(isDraft ? 'local' : 'idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const viewportRef = useRef<Viewport>({ x: 0, y: 0, zoom: 1 });
  const hydratedIdRef = useRef<string | null>(null);
  const hydratedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lastSnapshotRef = useRef<Snapshot | null>(null);
  const [undoSteps, setUndoSteps] = useState<Snapshot[]>([]);

  const missing =
    (!isDraft &&
      isError &&
      typeof error === 'object' &&
      error !== null &&
      'status' in error &&
      (error as { status?: number }).status === 404) ||
    (isDraft && !localDoc);

  useEffect(() => {
    hydratedIdRef.current = null;
    hydratedRef.current = false;
    lastSnapshotRef.current = null;
    setUndoSteps([]);
    if (isLocalDesignId(designId)) {
      setLocalDoc(readLocalDraft(designId));
      setSaveState('local');
    }
  }, [designId]);

  useEffect(() => {
    if (!loaded || loaded.id !== designId) {
      return;
    }
    if (hydratedIdRef.current === designId) {
      return;
    }

    setName(loaded.name);
    setKind(loaded.kind);
    setNodes(
      sortParentsFirst(
        dropMissingParents(loaded.graph.nodes as DesignFlowNode[]),
      ),
    );
    setEdges(loaded.graph.edges as DesignEdge[]);
    lastSnapshotRef.current = takeSnapshot(
      loaded.graph.nodes as DesignFlowNode[],
      loaded.graph.edges as DesignEdge[],
    );
    viewportRef.current = loaded.graph.viewport ?? { x: 0, y: 0, zoom: 1 };
    hydratedIdRef.current = designId;

    requestAnimationFrame(() => {
      if (fitOnOpen) {
        void fitView(PHONE_FIT);
      } else if (loaded.graph.viewport) {
        void setViewport(loaded.graph.viewport);
      } else if (loaded.graph.nodes.length > 0) {
        void fitView({ padding: 0.2 });
      }
      hydratedRef.current = true;
    });
  }, [designId, fitOnOpen, fitView, loaded, setEdges, setNodes, setViewport]);

  const persistLocal = useCallback(
    (next: {
      name: string;
      kind: DesignKind;
      nodes: DesignFlowNode[];
      edges: DesignEdge[];
      viewport: Viewport;
    }) => {
      if (!isDraft) return;
      const existing = readLocalDraft(designId);
      if (!existing) return;
      writeLocalDraft({
        ...existing,
        name: next.name,
        kind: next.kind,
        graph: {
          nodes: next.nodes,
          edges: next.edges,
          viewport: next.viewport,
        },
      });
      setSaveState('local');
    },
    [designId, isDraft],
  );

  useEffect(() => {
    if (!hydratedRef.current) {
      return;
    }

    setSaveState('saving');
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      const snapshot = takeSnapshot(nodes, edges);
      const last = lastSnapshotRef.current;
      if (last && last.key !== snapshot.key) {
        setUndoSteps((steps) => [...steps, last].slice(-MAX_UNDO_STEPS));
      }
      lastSnapshotRef.current = snapshot;

      if (isDraft) {
        persistLocal({
          name,
          kind,
          nodes,
          edges,
          viewport: viewportRef.current,
        });
        return;
      }

      void updateDesign({
        id: designId,
        patch: {
          name,
          kind,
          graph: {
            nodes,
            edges,
            viewport: viewportRef.current,
          },
        },
      })
        .unwrap()
        .then(() => setSaveState('saved'))
        .catch(() => setSaveState('failed'));
    }, 500);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [designId, edges, isDraft, kind, name, nodes, persistLocal, updateDesign]);

  const handleSaveToAccount = useCallback(async () => {
    if (!isDraft) return;
    setSaveError(null);
    try {
      const created = await createDesign({
        name: name.trim() || 'Untitled design',
        kind,
      }).unwrap();

      await updateDesign({
        id: created.id,
        patch: {
          name: name.trim() || 'Untitled design',
          kind,
          graph: {
            nodes,
            edges,
            viewport: viewportRef.current,
          },
        },
      }).unwrap();

      deleteLocalDraft(designId);
      setSaveState('saved');
      router.replace(`/design/board/${created.id}`);
    } catch (err) {
      setSaveError(
        getApiErrorMessage(err, 'Could not save design to your account.'),
      );
      setSaveState('local');
    }
  }, [
    createDesign,
    designId,
    edges,
    isDraft,
    kind,
    name,
    nodes,
    router,
    updateDesign,
  ]);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((current) =>
        addEdge(
          {
            ...connection,
            animated: false,
            label: '',
            style: { strokeWidth: 1.5 },
          },
          current,
        ),
      );
    },
    [setEdges],
  );

  const onSelectionChange = useCallback(
    ({
      nodes: selectedNodes,
      edges: selectedEdges,
    }: OnSelectionChangeParams) => {
      setSelectedNodeId(selectedNodes[0]?.id ?? null);
      setSelectedEdgeId(selectedEdges[0]?.id ?? null);
    },
    [],
  );

  const handleAddComponent = useCallback(
    ({ item, resource }: PaletteSelection) => {
      const position = screenToFlowPosition({
        x: typeof window !== 'undefined' ? window.innerWidth / 2 : 400,
        y: typeof window !== 'undefined' ? window.innerHeight / 2 : 300,
      });

      const isGroup = item.type === 'boundary';
      const isNote = item.type === 'note';
      const size = isGroup
        ? GROUP_DEFAULT_SIZE
        : isNote
          ? NOTE_DEFAULT_SIZE
          : null;
      const { width, height } = size ?? { width: 200, height: 72 };
      const left = position.x - width / 2;
      let top = position.y - height / 2;
      // Go down to the first free spot, so new parts do not cover each other.
      while (
        !isGroup &&
        getIntersectingNodes({ x: left, y: top, width, height }).some(
          (node) => !isGroupNode(node),
        )
      ) {
        top += height + 24;
      }

      const newNode: DesignFlowNode = {
        id: `n-${crypto.randomUUID()}`,
        type: 'design',
        position: { x: left, y: top },
        ...(size ? { width: size.width, height: size.height } : {}),
        data: {
          label: resource.label,
          componentType: item.type,
          resourceId: resource.id,
          description: isNote ? '' : resource.description,
        },
      };

      // Groups go first so they render behind (and before) their children.
      setNodes((current) =>
        isGroup ? [newNode, ...current] : [...current, newNode],
      );
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
    },
    [getIntersectingNodes, screenToFlowPosition, setNodes],
  );

  /**
   * Dropping a component inside a group makes it a child of that group (it
   * then moves with the group); dragging it out detaches it again.
   */
  const handleNodeDragStop: OnNodeDrag<DesignFlowNode> = useCallback(
    (_event, dragged) => {
      if (isGroupNode(dragged)) return;
      const internal = getInternalNode(dragged.id);
      if (!internal) return;
      const absolute = internal.internals.positionAbsolute;

      const target = getIntersectingNodes(dragged)
        .filter((node) => isGroupNode(node) && node.id !== dragged.id)
        .map((node) => ({ node, internal: getInternalNode(node.id) }))
        .filter(
          (
            entry,
          ): entry is {
            node: DesignFlowNode;
            internal: NonNullable<typeof entry.internal>;
          } => Boolean(entry.internal),
        )
        // Smallest group wins when groups are nested.
        .sort(
          (a, b) =>
            (a.internal.measured.width ?? 0) *
              (a.internal.measured.height ?? 0) -
            (b.internal.measured.width ?? 0) *
              (b.internal.measured.height ?? 0),
        )[0];

      if (target && dragged.parentId === target.node.id) return;
      if (!target && !dragged.parentId) return;

      setNodes((current) =>
        sortParentsFirst(
          current.map((node) => {
            if (node.id !== dragged.id) return node;
            if (target) {
              const parentAbs = target.internal.internals.positionAbsolute;
              return {
                ...node,
                parentId: target.node.id,
                position: {
                  x: absolute.x - parentAbs.x,
                  y: absolute.y - parentAbs.y,
                },
              };
            }
            const { parentId: _old, ...rest } = node;
            void _old;
            return { ...rest, position: { ...absolute } } as DesignFlowNode;
          }),
        ),
      );
    },
    [getIntersectingNodes, getInternalNode, setNodes],
  );

  const displayEdges = useMemo(() => edges.map(toDisplayEdge), [edges]);

  const handleChangeEdgeData = (edgeId: string, patch: DesignEdgeData) => {
    setEdges((current) =>
      current.map((edge) =>
        edge.id === edgeId
          ? { ...edge, data: { ...(edge.data ?? {}), ...patch } }
          : edge,
      ),
    );
  };

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId],
  );

  const selectedEdge = useMemo(
    () => edges.find((edge) => edge.id === selectedEdgeId) ?? null,
    [edges, selectedEdgeId],
  );

  const handleChangeEdgeLabel = (edgeId: string, label: string) => {
    setEdges((current) =>
      current.map((edge) => (edge.id === edgeId ? { ...edge, label } : edge)),
    );
  };

  const undo = () => {
    const last = lastSnapshotRef.current;
    // An edit from the last half second is not a step of its own yet.
    const isPending = last && last.key !== takeSnapshot(nodes, edges).key;
    const target = isPending ? last : undoSteps.at(-1);
    if (!target) return;
    if (!isPending) setUndoSteps((steps) => steps.slice(0, -1));
    lastSnapshotRef.current = target;
    setNodes(target.nodes);
    setEdges(target.edges);
  };

  const saveViewport = (viewport: Viewport) => {
    viewportRef.current = viewport;
    if (!hydratedRef.current) {
      return;
    }
    if (isDraft) {
      persistLocal({
        name,
        kind,
        nodes,
        edges,
        viewport,
      });
      return;
    }
    setSaveState('saving');
    void updateDesign({
      id: designId,
      patch: { graph: { viewport } },
    })
      .unwrap()
      .then(() => setSaveState('saved'))
      .catch(() => setSaveState('failed'));
  };

  return {
    isDraft,
    isMissing: missing,
    isLoading: (!isDraft && remoteLoading) || !loaded,
    isError: !isDraft && isError,
    name,
    setName,
    kind,
    setKind,
    nodes,
    /** As stored. `displayEdges` adds the step number and the line style. */
    edges,
    displayEdges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onSelectionChange,
    handleNodeDragStop,
    addComponent: handleAddComponent,
    selectedNode,
    selectedEdge,
    changeEdgeLabel: handleChangeEdgeLabel,
    changeEdgeData: handleChangeEdgeData,
    boardBackground,
    setBoardBackground,
    viewportRef,
    saveViewport,
    undo,
    canUndo: undoSteps.length > 0,
    saveState,
    saveError,
    saveToAccount: handleSaveToAccount,
    isSavingToAccount: creating,
  };
}

export type DesignBoard = ReturnType<typeof useDesignBoard>;
