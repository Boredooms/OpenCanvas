import { useState } from 'react';
import { ReactFlowProvider } from 'reactflow';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Canvas } from './Canvas';
import { ExportControls } from './ExportControls';
import { ScriptSidebar } from './ScriptSidebar';
import { AssetLibrary } from './AssetLibrary';
import { PropertiesPanel } from './PropertiesPanel';
import { EditorToolbar, type EditorTool } from './EditorToolbar';

export function EditorLayout() {
    const [theme, setTheme] = useState('indigo');
    const [activeTool, setActiveTool] = useState<EditorTool>('select');
    const [isLeftPanelOpen, setLeftPanelOpen] = useState(true);
    const [isRightPanelOpen, setRightPanelOpen] = useState(true);
    const [activeTab, setActiveTab] = useState<'ai' | 'library'>('library');

    const onDragStart = (event: React.DragEvent, nodeType: string, shapeType?: string, style?: string, label?: string) => {
        event.dataTransfer.setData('application/reactflow/type', nodeType);
        if (shapeType) {
            event.dataTransfer.setData('application/reactflow/shape', shapeType);
        }
        if (style) {
            event.dataTransfer.setData('application/reactflow/style', style);
        }
        if (label) {
            event.dataTransfer.setData('application/reactflow/label', label);
        }
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <ReactFlowProvider>
            <div className="h-screen w-full bg-black text-white overflow-hidden relative selection:bg-indigo-500/30">

                {/* Full Screen Canvas */}
                <div className="absolute inset-0 z-0">
                    <Canvas theme={theme} activeTool={activeTool} />
                </div>

                {/* Floating Left Panel: AI Studio */}
                {/* Floating Left Panel: Library & AI */}
                <motion.div
                    initial={false}
                    animate={{ x: isLeftPanelOpen ? 0 : -340 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                    className="absolute top-4 left-4 bottom-4 w-80 z-40 flex flex-col pointer-events-none"
                >
                    <div className="flex-1 bg-zinc-950/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden pointer-events-auto flex flex-col">

                        {/* Header with Tabs */}
                        <div className="p-3 border-b border-white/10 flex justify-between items-center bg-white/5">
                            <div className="flex gap-1 p-1 bg-black/40 rounded-lg">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setActiveTab('library')}
                                    className={`h-7 px-3 text-xs rounded-md transition-all ${activeTab === 'library' ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'}`}
                                >
                                    Library
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setActiveTab('ai')}
                                    className={`h-7 px-3 text-xs rounded-md transition-all ${activeTab === 'ai' ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'}`}
                                >
                                    AI Studio
                                </Button>
                            </div>
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-500 hover:text-white" onClick={() => setLeftPanelOpen(false)}>
                                <Minus size={14} />
                            </Button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-hidden relative">
                            {activeTab === 'ai' ? (
                                <div className="h-full overflow-y-auto custom-scrollbar">
                                    <ScriptSidebar onThemeChange={setTheme} />
                                </div>
                            ) : (
                                <AssetLibrary onDragStart={onDragStart} />
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Floating Toggle for Left Panel (When closed) */}
                <AnimatePresence>
                    {!isLeftPanelOpen && (
                        <motion.button
                            initial={{ x: -50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -50, opacity: 0 }}
                            onClick={() => setLeftPanelOpen(true)}
                            className="absolute top-6 left-6 z-50 p-3 bg-zinc-900/60 backdrop-blur-xl border border-white/10 rounded-xl shadow-lg hover:bg-white/10 transition-colors"
                        >
                            <span className="font-bold text-lg">✨</span>
                        </motion.button>
                    )}
                </AnimatePresence>

                {/* Floating Bottom Toolbar */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 z-50 pointer-events-none">
                    <div className="pointer-events-auto">
                        <EditorToolbar activeTool={activeTool} onToolChange={setActiveTool} />
                    </div>
                </div>

                {/* Floating Right Panel: Properties */}
                <motion.div
                    initial={false}
                    animate={{ x: isRightPanelOpen ? 0 : 340 }}
                    className="absolute top-4 right-4 z-40 w-72 pointer-events-none"
                >
                    <div className="bg-zinc-950/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden pointer-events-auto">
                        <div className="p-3 border-b border-white/10 flex justify-between items-center bg-white/5">
                            <h2 className="font-semibold tracking-tight text-sm text-zinc-200">Properties</h2>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setRightPanelOpen(!isRightPanelOpen)}>
                                <Minus size={14} />
                            </Button>
                        </div>
                        <PropertiesPanel />
                    </div>
                </motion.div>

                {/* Export Controls (Bottom Right) */}
                <div className="absolute bottom-6 right-6 pointer-events-auto z-50">
                    <ExportControls />
                </div>
            </div>
        </ReactFlowProvider>
    );
}
