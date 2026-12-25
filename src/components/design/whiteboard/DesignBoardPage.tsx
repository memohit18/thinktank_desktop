'use client';

import Link from 'next/link';
import { Controls, MiniMap, ReactFlow, ReactFlowProvider } from '@xyflow/react';
import '@xyflow/react/style.css';
import { Loader2 } from 'lucide-react';
import PhoneBoard from '@/components/design/phone/PhoneBoard';
import BoardBackgroundPicker, {
  BOARD_CANVAS_COLOR,
  BoardBackground,
} from '@/components/design/whiteboard/BoardBackgroundPicker';
import BoardSidebar from '@/components/design/whiteboard/BoardSidebar';
import BoardToolbar from '@/components/design/whiteboard/BoardToolbar';
import ComponentPalette from '@/components/design/whiteboard/ComponentPalette';
import DesignNode from '@/components/design/whiteboard/DesignNode';
import PropertiesPanel from '@/components/design/whiteboard/PropertiesPanel';
import { useDesignBoard } from '@/hooks/useDesignBoard';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';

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
  const isPhone = useIsMobileNav();
  const board = useDesignBoard(designId, { fitOnOpen: isPhone });

  if (isPhone) return <PhoneBoard board={board} />;

  const { kind, name, selectedNode, selectedEdge, isDraft, saveError } = board;

  if (board.isMissing) {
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

  if (board.isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (board.isError) {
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
        saveState={board.saveState}
        isDraft={isDraft}
        onChangeName={board.setName}
        onSaveToAccount={() => void board.saveToAccount()}
        isSavingToAccount={board.isSavingToAccount}
      />

      {saveError ? (
        <p className="border-b border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600">
          {saveError}
        </p>
      ) : null}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <BoardSidebar>
          <ComponentPalette onAdd={board.addComponent} />
          <PropertiesPanel
            kind={kind}
            selectedNode={selectedNode}
            selectedEdge={selectedEdge}
            onChangeKind={board.setKind}
            onChangeEdgeLabel={board.changeEdgeLabel}
            onChangeEdgeData={board.changeEdgeData}
          />
        </BoardSidebar>

        <div
          className="relative min-h-0 min-w-0 flex-1"
          style={{ backgroundColor: BOARD_CANVAS_COLOR }}
        >
          <ReactFlow
            nodes={board.nodes}
            edges={board.displayEdges}
            nodeTypes={nodeTypes}
            // Default is 0.5; large boards need room to zoom out to fit.
            minZoom={0.15}
            onNodesChange={board.onNodesChange}
            onNodeDragStop={board.handleNodeDragStop}
            onEdgesChange={board.onEdgesChange}
            onConnect={board.onConnect}
            onSelectionChange={board.onSelectionChange}
            defaultViewport={board.viewportRef.current}
            onMoveEnd={(_, viewport) => board.saveViewport(viewport)}
            deleteKeyCode={['Backspace', 'Delete']}
            proOptions={{ hideAttribution: true }}
            defaultEdgeOptions={{
              type: 'smoothstep',
              style: { strokeWidth: 1.5 },
            }}
          >
            <BoardBackground pref={board.boardBackground} />
            <BoardBackgroundPicker
              pref={board.boardBackground}
              onChange={board.setBoardBackground}
            />
            <Controls showInteractive={false} />
            <MiniMap pannable zoomable className="!bg-card !border-border" />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}
