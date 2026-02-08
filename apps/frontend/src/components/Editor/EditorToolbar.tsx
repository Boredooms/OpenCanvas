import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    MousePointer2,
    Square,
    Circle,
    Diamond,
    Type,
    PenTool,
    StickyNote,
    Image as ImageIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export type EditorTool = 'select' | 'hand' | 'shape' | 'text' | 'sticky' | 'draw' | 'connect';
export type ShapeType = 'rectangle' | 'circle' | 'diamond' | 'triangle' | 'cylinder';

interface EditorToolbarProps {
    activeTool: EditorTool;
    onToolChange: (tool: EditorTool) => void;
}

export function EditorToolbar({ activeTool, onToolChange }: EditorToolbarProps) {
    const [isShapeMenuOpen, setShapeMenuOpen] = useState(false);

    const tools = [
        { id: 'select', icon: MousePointer2, label: 'Select' },
        { id: 'shape', icon: Square, label: 'Shape' }, // Trigger for shape menu
        { id: 'text', icon: Type, label: 'Text' },
        { id: 'sticky', icon: StickyNote, label: 'Sticky' },
        { id: 'draw', icon: PenTool, label: 'Draw' },
    ];

    const shapes = [
        { type: 'rectangle', icon: Square },
        { type: 'circle', icon: Circle },
        { type: 'diamond', icon: Diamond },
        // { type: 'triangle', icon: Triangle }, // Need custom icon or Lucide doesn't have simple Triangle? It does.
        // { type: 'cylinder', icon: Cylinder },
    ];

    // Helper for drag start (HTML5 DnD)
    const onDragStart = (event: React.DragEvent, nodeType: string, shapeType?: string) => {
        event.dataTransfer.setData('application/reactflow/type', nodeType);
        if (shapeType) {
            event.dataTransfer.setData('application/reactflow/shape', shapeType);
        }
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-1 p-2 rounded-2xl bg-zinc-950/60 backdrop-blur-xl border border-white/10 shadow-2xl relative"
        >
            {tools.map((tool) => (
                <div key={tool.id} className="relative group">
                    <Button
                        variant="ghost"
                        size="icon"
                        className={`
                            relative w-10 h-10 rounded-xl transition-all duration-200
                            ${activeTool === tool.id
                                ? 'bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/50'
                                : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
                            }
                        `}
                        onClick={() => {
                            if (tool.id === 'shape') {
                                setShapeMenuOpen(!isShapeMenuOpen);
                            } else {
                                setShapeMenuOpen(false);
                                onToolChange(tool.id as EditorTool);
                            }
                        }}
                    >
                        <tool.icon size={20} className={activeTool === tool.id ? "stroke-[2.5px]" : ""} />
                    </Button>

                    {/* Tooltip */}
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                        {tool.label}
                    </div>
                </div>
            ))}

            {/* Shape Menu Dropdown (or Flying Dock) */}
            {isShapeMenuOpen && (
                <motion.div
                    initial={{ y: 10, opacity: 0, scale: 0.9 }}
                    animate={{ y: -60, opacity: 1, scale: 1 }}
                    exit={{ y: 10, opacity: 0, scale: 0.9 }}
                    className="absolute bottom-full left-[55px] mb-2 p-2 flex gap-2 bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-xl shadow-xl"
                >
                    {shapes.map((shape) => (
                        <div
                            key={shape.type}
                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white cursor-grab active:cursor-grabbing"
                            draggable
                            onDragStart={(e) => onDragStart(e, 'universal', shape.type)}
                            onClick={() => {
                                onToolChange('shape'); // Active tool becomes shape (drag mode not implicit click)
                                setShapeMenuOpen(false);
                            }}
                        >
                            <shape.icon size={20} />
                        </div>
                    ))}

                    {/* Add Sticky Note Draggable here too for convenience? */}
                    <div
                        className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-yellow-500/10 text-yellow-500 cursor-grab"
                        draggable
                        onDragStart={(e) => onDragStart(e, 'sticky')}
                    >
                        <StickyNote size={20} fill="currentColor" fillOpacity={0.2} />
                    </div>
                </motion.div>
            )}

            <div className="w-px h-6 bg-white/10 mx-1" />

            {/* Extra Actions */}
            <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5"
            >
                <ImageIcon size={20} />
            </Button>
        </motion.div>
    );
}
