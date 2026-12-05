'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type OnNodeDrag,
  type OnSelectionChangeParams,
  type Viewport,
} from '@xyflow/react';
import '@xyflow/react/style.css';
import { Loader2 } from 'lucide-react';
import BoardBackgroundPicker, {
  BOARD_CANVAS_COLOR,
  BoardBackground,
  useBoardBackground,
} from '@/components/design/whiteboard/BoardBackgroundPicker';
import BoardToolbar from '@/components/design/whiteboard/BoardToolbar';
import ComponentPalette, {
  type PaletteSelection,
} from '@/components/design/whiteboard/ComponentPalette';
import DesignNode from '@/components/design/whiteboard/DesignNode';
import PropertiesPanel from '@/components/design/whiteboard/PropertiesPanel';
import {
  GROUP_DEFAULT_SIZE,
  NOTE_DEFAULT_SIZE,
  dropMissingParents,
  isGroupNode,
  sortParentsFirst,
  toDisplayEdge,
  withDescendants,
} from '@/lib/design/graphHelpers';
import {
  deleteLocalDraft,
  isLocalDesignId,
  readLocalDraft,
  writeLocalDraft,
} from '@/lib/design/localDrafts';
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

const nodeTypes = { design: DesignNode };

type DesignBoardPageProps = {
  designId: string;
};

export default function DesignBoardPage({ designId }: DesignBoardPageProps) {
  return (
    <ReactFlowProvider>
      <DesignBoardInner designId={designId} />
    </ReactFlowProvider>
  );
}

function DesignBoardInner({ designId }: DesignBoardPageProps) {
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
    'idle' | 'saving' | 'saved' | 'local'
  >(isDraft ? 'local' : 'idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const viewportRef = useRef<Viewport>({ x: 0, y: 0, zoom: 1 });
  const hydratedIdRef = useRef<string | null>(null);
  const hydratedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      sortParentsFirst(dropMissingParents(loaded.graph.nodes as DesignFlowNode[])),
    );
    setEdges(loaded.graph.edges as DesignEdge[]);
    viewportRef.current = loaded.graph.viewport ?? { x: 0, y: 0, zoom: 1 };
    hydratedIdRef.current = designId;

    requestAnimationFrame(() => {
      if (loaded.graph.viewport) {
        void setViewport(loaded.graph.viewport);
      } else if (loaded.graph.nodes.length > 0) {
        void fitView({ padding: 0.2 });
      }
      hydratedRef.current = true;
    });
  }, [designId, fitView, loaded, setEdges, setNodes, setViewport]);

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
        .catch(() => setSaveState('idle'));
    }, 500);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [
    designId,
    edges,
    isDraft,
    kind,
    name,
    nodes,
    persistLocal,
    updateDesign,
  ]);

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
    ({ nodes: selectedNodes, edges: selectedEdges }: OnSelectionChangeParams) => {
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
      const newNode: DesignFlowNode = {
        id: `n-${crypto.randomUUID()}`,
        type: 'design',
        position: {
          x: position.x - (size ? size.width / 2 : 70) + Math.random() * 40,
          y: position.y - (size ? size.height / 2 : 30) + Math.random() * 40,
        },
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
    [screenToFlowPosition, setNodes],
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
          (entry): entry is { node: DesignFlowNode; internal: NonNullable<typeof entry.internal> } =>
            Boolean(entry.internal),
        )
        // Smallest group wins when groups are nested.
        .sort(
          (a, b) =>
            (a.internal.measured.width ?? 0) * (a.internal.measured.height ?? 0) -
            (b.internal.measured.width ?? 0) * (b.internal.measured.height ?? 0),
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

  const handleDeleteSelection = () => {
    if (selectedNodeId) {
      // Deleting a group also deletes what is inside it.
      const removed = withDescendants(nodes, selectedNodeId);
      setNodes((current) => current.filter((node) => !removed.has(node.id)));
      setEdges((current) =>
        current.filter(
          (edge) => !removed.has(edge.source) && !removed.has(edge.target),
        ),
      );
      setSelectedNodeId(null);
      return;
    }

    if (selectedEdgeId) {
      setEdges((current) =>
        current.filter((edge) => edge.id !== selectedEdgeId),
      );
      setSelectedEdgeId(null);
    }
  };

  if (missing) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="text-base font-semibold text-foreground">
          Design not found
        </p>
        <p className="text-sm text-muted-foreground">
          It may have been deleted, or you may not have access.
        </p>
        <Link
          href="/design"
          className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground"
        >
          Back to designs
        </Link>
      </div>
    );
  }

  if ((!isDraft && remoteLoading) || !loaded) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isDraft && isError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="text-base font-semibold text-foreground">
          Could not load design
        </p>
        <Link
          href="/design"
          className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground"
        >
          Back to designs
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <BoardToolbar
        name={name}
        saveState={saveState}
        isDraft={isDraft}
        onChangeName={setName}
        onSaveToAccount={() => void handleSaveToAccount()}
        isSavingToAccount={creating}
      />

      {saveError ? (
        <p className="border-b border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600">
          {saveError}
        </p>
      ) : null}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="flex w-60 shrink-0 flex-col border-r border-border bg-card">
          <ComponentPalette onAdd={handleAddComponent} />
          <PropertiesPanel
            kind={kind}
            selectedNode={selectedNode}
            selectedEdge={selectedEdge}
            onChangeKind={setKind}
            onChangeEdgeLabel={handleChangeEdgeLabel}
            onChangeEdgeData={handleChangeEdgeData}
            onDeleteSelection={handleDeleteSelection}
          />
        </div>

        <div
          className="relative min-h-0 min-w-0 flex-1"
          style={{ backgroundColor: BOARD_CANVAS_COLOR }}
        >
          <ReactFlow
            nodes={nodes}
            edges={displayEdges}
            nodeTypes={nodeTypes}
            // Default is 0.5; large boards need room to zoom out to fit.
            minZoom={0.15}
            onNodesChange={onNodesChange}
            onNodeDragStop={handleNodeDragStop}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onSelectionChange={onSelectionChange}
            onMoveEnd={(_, viewport) => {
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
                .catch(() => setSaveState('idle'));
            }}
            deleteKeyCode={['Backspace', 'Delete']}
            proOptions={{ hideAttribution: true }}
            defaultEdgeOptions={{
              type: 'smoothstep',
              style: { strokeWidth: 1.5 },
            }}
          >
            <BoardBackground pref={boardBackground} />
            <BoardBackgroundPicker
              pref={boardBackground}
              onChange={setBoardBackground}
            />
            <Controls showInteractive={false} />
            <MiniMap pannable zoomable className="!bg-card !border-border" />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}
