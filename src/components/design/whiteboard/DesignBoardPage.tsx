'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type OnSelectionChangeParams,
  type Viewport,
} from '@xyflow/react';
import '@xyflow/react/style.css';
import { Loader2 } from 'lucide-react';
import BoardToolbar from '@/components/design/whiteboard/BoardToolbar';
import ComponentPalette, {
  type PaletteSelection,
} from '@/components/design/whiteboard/ComponentPalette';
import DesignNode from '@/components/design/whiteboard/DesignNode';
import PropertiesPanel from '@/components/design/whiteboard/PropertiesPanel';
import { getDesign, updateDesign } from '@/lib/design/storage';
import type {
  DesignDocument,
  DesignEdge,
  DesignKind,
  DesignNode as DesignFlowNode,
} from '@/lib/design/types';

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
  const { screenToFlowPosition, setViewport, fitView } = useReactFlow();
  const [document, setDocument] = useState<DesignDocument | null>(null);
  const [missing, setMissing] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState<DesignFlowNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<DesignEdge>([]);
  const [kind, setKind] = useState<DesignKind>('HLD');
  const [name, setName] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>(
    'idle',
  );
  const viewportRef = useRef<Viewport>({ x: 0, y: 0, zoom: 1 });
  const hydratedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    hydratedRef.current = false;
    const loaded = getDesign(designId);
    if (!loaded) {
      setMissing(true);
      return;
    }

    setDocument(loaded);
    setName(loaded.name);
    setKind(loaded.kind);
    setNodes(loaded.graph.nodes);
    setEdges(loaded.graph.edges);
    viewportRef.current = loaded.graph.viewport ?? { x: 0, y: 0, zoom: 1 };

    requestAnimationFrame(() => {
      if (loaded.graph.viewport) {
        void setViewport(loaded.graph.viewport);
      } else if (loaded.graph.nodes.length > 0) {
        void fitView({ padding: 0.2 });
      }
      hydratedRef.current = true;
    });
  }, [designId, fitView, setEdges, setNodes, setViewport]);

  useEffect(() => {
    if (!hydratedRef.current || missing) {
      return;
    }

    setSaveState('saving');
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      const updated = updateDesign(designId, {
        name,
        kind,
        graph: {
          nodes,
          edges,
          viewport: viewportRef.current,
        },
      });
      if (updated) {
        setDocument(updated);
        setSaveState('saved');
      } else {
        setSaveState('idle');
      }
    }, 400);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [designId, edges, kind, missing, name, nodes]);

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

      const newNode: DesignFlowNode = {
        id: `n-${crypto.randomUUID()}`,
        type: 'design',
        position: {
          x: position.x - 70 + Math.random() * 40,
          y: position.y - 30 + Math.random() * 40,
        },
        data: {
          label: resource.label,
          componentType: item.type,
          resourceId: resource.id,
          description: resource.description,
        },
      };

      setNodes((current) => [...current, newNode]);
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
    },
    [screenToFlowPosition, setNodes],
  );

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
      setNodes((current) =>
        current.filter((node) => node.id !== selectedNodeId),
      );
      setEdges((current) =>
        current.filter(
          (edge) =>
            edge.source !== selectedNodeId && edge.target !== selectedNodeId,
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
          It may have been deleted from this browser.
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

  if (!document) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <BoardToolbar
        name={name}
        saveState={saveState}
        onChangeName={setName}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="flex w-60 shrink-0 flex-col border-r border-border bg-card">
          <ComponentPalette onAdd={handleAddComponent} />
          <PropertiesPanel
            kind={kind}
            selectedNode={selectedNode}
            selectedEdge={selectedEdge}
            onChangeKind={setKind}
            onChangeEdgeLabel={handleChangeEdgeLabel}
            onDeleteSelection={handleDeleteSelection}
          />
        </div>

        <div className="relative min-h-0 min-w-0 flex-1 bg-muted/20">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onSelectionChange={onSelectionChange}
            onMoveEnd={(_, viewport) => {
              viewportRef.current = viewport;
              if (!hydratedRef.current) {
                return;
              }
              updateDesign(designId, { graph: { viewport } });
              setSaveState('saved');
            }}
            deleteKeyCode={['Backspace', 'Delete']}
            proOptions={{ hideAttribution: true }}
            defaultEdgeOptions={{
              type: 'smoothstep',
              style: { strokeWidth: 1.5 },
            }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={18}
              size={1}
              color="var(--border)"
            />
            <Controls showInteractive={false} />
            <MiniMap pannable zoomable className="!bg-card !border-border" />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}
