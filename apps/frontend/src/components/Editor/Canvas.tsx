import { useCallback, useRef, useState, useEffect } from 'react';
import ReactFlow, {
    Background,
    Controls,
    useNodesState,
    useEdgesState,
    addEdge,
    type Connection,
    type Edge,
    type Node,
    BackgroundVariant,
    useReactFlow
} from 'reactflow';
import 'reactflow/dist/style.css';
import { HandcraftedNode } from './HandcraftedNode';
import { CycleNode } from './nodes/CycleNode';
import { TimelineNode } from './nodes/TimelineNode';
import { FunnelNode } from './nodes/FunnelNode';
import { PyramidNode } from './nodes/PyramidNode';
import { UniversalNode } from './nodes/UniversalNode';
import { DrawingNode } from './nodes/DrawingNode';

const nodeTypes = {
    'handcrafted': HandcraftedNode,
    'handcrafted-node': HandcraftedNode,
    'handcrafted-cycle': CycleNode,
    'handcrafted-timeline': TimelineNode,
    'handcrafted-funnel': FunnelNode,
    'handcrafted-pyramid': PyramidNode,
    'handcrafted-center': HandcraftedNode,
    'handcrafted-card': HandcraftedNode,
    'universal': UniversalNode,
    'drawing': DrawingNode,
};

const initialNodes: Node[] = [
    { id: '1', position: { x: 250, y: 5 }, data: { label: 'Start Workflow' }, type: 'handcrafted' },
    { id: '2', position: { x: 250, y: 100 }, data: { label: 'Process Step' }, type: 'handcrafted' },
];

const initialEdges: Edge[] = [
    { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#fff' } }
];

export function Canvas({ theme = 'indigo', activeTool = 'select' }: { theme?: string, activeTool?: string }) {
    const reactFlowWrapper = useRef<HTMLDivElement>(null);
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const { screenToFlowPosition } = useReactFlow();

    // Drawing State
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentDrawingId, setCurrentDrawingId] = useState<string | null>(null);

    const onConnect = useCallback((params: Connection) => setEdges((eds: Edge[]) => addEdge(params, eds)), [setEdges]);

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const type = event.dataTransfer.getData('application/reactflow/type');
            const shape = event.dataTransfer.getData('application/reactflow/shape');
            const style = event.dataTransfer.getData('application/reactflow/style');
            const label = event.dataTransfer.getData('application/reactflow/label');

            // For icons (which might be passed as shape or separate data, let's assume we might pass json or just handle 'icon' type if we set it)
            // Actually, in AssetLibrary we just pass 'universal' type and 'icon' shape/type usually, let's see.
            // AssetLibrary sends: type='universal', shape=item.type (e.g. 'icon'), style=undefined usually for icons, but let's check.
            // For icons, AssetLibrary sends: nodeType='universal' (default), shape='icon', style=undefined.
            // Wait, we need to pass the Icon Name for icons.
            // Let's assume we stick to the basic data transfer for now. 
            // If the user drags an ICON, we need to know WHICH icon.
            // I'll update AssetLibrary to pass the icon name in 'style' or a new field 'iconName'.
            // But standard HTML5 DnD is string based. 
            // In Canvas.tsx, let's just grab 'style' and pass it.

            if (typeof type === 'undefined' || !type) return;

            const position = screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            const newNode: Node = {
                id: `node_${Date.now()}`,
                type,
                position,
                data: {
                    label: label || `${shape || 'Node'}`,
                    shape: shape || 'rectangle',
                    style: style || 'default', // Pass the style (card, button, etc.)
                    // We need a way to pass icon name if it's an icon. 
                    // Let's implicitly assume if shape === 'icon', the label might be the icon name or we need to pass it.
                    // Let's modify AssetLibrary to pass icon name in 'style' for now or just rely on label being the icon name?
                    // Actually, let's just pass it in data if we could, but we can't easily with standard DnD without JSON.
                    // Let's rely on the 'style' field to carry the extra info if needed, or generic 'universal'.
                },
            };

            setNodes((nds: Node[]) => nds.concat(newNode));
        },
        [screenToFlowPosition, setNodes],
    );

    // --- Drawing Handlers ---
    const onPointerDown = useCallback((e: React.PointerEvent) => {
        if (activeTool !== 'draw') return;

        // Prevent default to stop scrolling/selecting logic of React Flow
        // e.preventDefault(); // React Flow might capture this, we need to be careful.

        const id = `drawing_${Date.now()}`;
        const point = screenToFlowPosition({ x: e.clientX, y: e.clientY });

        const newNode: Node = {
            id,
            type: 'drawing',
            position: { x: point.x, y: point.y }, // Node origin is the first point
            data: {
                points: [[0, 0, e.pressure]], // Points are relative to node origin
                color: '#fff',
                size: 8
            },
            style: { zIndex: 1000, pointerEvents: 'none' }, // Ensure it doesn't block events while drawing
            draggable: false, // Don't drag while drawing
        };

        setNodes((nds: Node[]) => nds.concat(newNode));
        setCurrentDrawingId(id);
        setIsDrawing(true);
    }, [activeTool, screenToFlowPosition, setNodes]);

    // --- Keyboard Shortcuts ---
    const { getNodes, addNodes } = useReactFlow();

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            // Duplicate: Ctrl + D
            if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
                event.preventDefault();
                const selectedNodes = getNodes().filter(n => n.selected);

                if (selectedNodes.length > 0) {
                    const newNodes = selectedNodes.map(node => {
                        const id = `duplicate_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                        return {
                            ...node,
                            id,
                            position: {
                                x: node.position.x + 50,
                                y: node.position.y + 50
                            },
                            selected: true // Select the new duplicate
                        };
                    });

                    // Deselect originals
                    setNodes((nds: Node[]) => nds.map((n: Node) => ({ ...n, selected: false })));
                    addNodes(newNodes);
                }
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [getNodes, addNodes, setNodes]);

    const onPointerMove = useCallback((e: React.PointerEvent) => {
        if (!isDrawing || !currentDrawingId || activeTool !== 'draw') return;

        const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });

        setNodes((nds: Node[]) => nds.map((node: Node) => {
            if (node.id === currentDrawingId) {
                // Determine relative coordinates
                const relX = position.x - node.position.x;
                const relY = position.y - node.position.y;

                return {
                    ...node,
                    data: {
                        ...node.data,
                        points: [...node.data.points, [relX, relY, e.pressure]]
                    }
                };
            }
            return node;
        }));
    }, [isDrawing, currentDrawingId, activeTool, screenToFlowPosition, setNodes]);

    const onPointerUp = useCallback(() => {
        setIsDrawing(false);
        setCurrentDrawingId(null);
    }, []);


    // Theme Mapping
    const themeConfig: Record<string, { color: string, variant: BackgroundVariant, bgColor: string }> = {
        'indigo': { color: '#333', variant: BackgroundVariant.Dots, bgColor: '#000' },
        'emerald': { color: '#064e3b', variant: BackgroundVariant.Cross, bgColor: '#022c22' },
        'amber': { color: '#451a03', variant: BackgroundVariant.Lines, bgColor: '#1c1917' },
        'rose': { color: '#4c0519', variant: BackgroundVariant.Dots, bgColor: '#0f172a' },
        'cyber': { color: '#0ea5e9', variant: BackgroundVariant.Lines, bgColor: '#020617' },
        'corporate': { color: '#e2e8f0', variant: BackgroundVariant.Dots, bgColor: '#f8fafc' },
    };

    const currentTheme = themeConfig[theme] || themeConfig['indigo'];

    return (
        <div
            className="w-full h-full transition-colors duration-700 relative"
            style={{
                backgroundColor: currentTheme.bgColor,
                cursor: activeTool === 'draw' ? 'crosshair' : 'default'
            }}
            ref={reactFlowWrapper}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
        >
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                onDragOver={onDragOver}
                onDrop={onDrop}
                fitView
                proOptions={{ hideAttribution: true }}
                panOnDrag={activeTool !== 'draw'} // Disable panning while drawing
                selectionOnDrag={activeTool !== 'draw'} // Disable selection box while drawing
                deleteKeyCode={["Backspace", "Delete"]} // Ensure standard delete keys work
                multiSelectionKeyCode={["Control", "Meta"]}
                selectionKeyCode={["Shift"]}
            >
                <Background
                    variant={currentTheme.variant}
                    gap={25}
                    size={1}
                    color={currentTheme.color}
                />
                <Controls className="!bg-zinc-900/50 !backdrop-blur-md !border-white/10 !fill-zinc-400 [&>button]:!border-white/10 [&>button:hover]:!bg-white/10 [&>button:hover]:!fill-white !rounded-xl !shadow-xl overflow-hidden" />
            </ReactFlow>
        </div>
    );
}
