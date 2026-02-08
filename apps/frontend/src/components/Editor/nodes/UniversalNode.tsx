import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { motion } from 'framer-motion';
import { IconMap } from '../iconMap';

export const UniversalNode = memo(({ data, selected }: NodeProps) => {
    // data.shape = 'rectangle' | 'circle' | 'diamond' | 'triangle' | 'cylinder'
    const shape = data.shape || 'rectangle';
    const label = data.label || 'Node';
    const style = data.style || 'default';

    // Different styles based on shape and custom style
    const getShapeStyles = () => {
        const base = "relative flex items-center justify-center backdrop-blur-xl transition-all duration-300";
        const border = selected
            ? "border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.3)] z-10"
            : "border-white/10 hover:border-white/20 shadow-xl";
        const bg = "bg-zinc-900/80";

        // Special UI Component Styles
        if (style === 'card') {
            return `${base} ${border} bg-zinc-950/90 w-[200px] min-h-[120px] rounded-xl flex-col !items-start !justify-start p-0 overflow-hidden`;
        }
        if (style === 'window') {
            return `${base} ${border} bg-zinc-950/95 w-[300px] min-h-[200px] rounded-lg flex-col !items-start !justify-start p-0 overflow-hidden shadow-2xl`;
        }
        if (style === 'button') {
            return `${base} ${selected ? 'ring-2 ring-indigo-500' : 'border-white/20'} bg-indigo-600 w-[120px] h-[40px] rounded-md shadow-lg hover:bg-indigo-500 active:scale-95 cursor-pointer`;
        }
        if (style === 'input') {
            return `${base} ${border} bg-zinc-900 w-[200px] h-[40px] rounded-md !justify-start px-3 text-zinc-400 border-zinc-700`;
        }
        if (shape === 'icon') {
            return `${base} ${selected ? 'text-indigo-400' : 'text-zinc-300'} bg-transparent w-auto h-auto p-2 rounded-xl hover:bg-white/5 border-transparent hover:border-white/10`;
        }

        switch (shape) {
            case 'circle':
                return `${base} ${border} ${bg} w-[100px] h-[100px] rounded-full aspect-square text-center p-4`;
            case 'diamond':
                return `${base} ${border} ${bg} w-[100px] h-[100px] rotate-45 rounded-xl aspect-square`;
            case 'triangle':
                return `${base} ${border} ${bg} w-[100px] h-[100px] [clip-path:polygon(50%_0%,_0%_100%,_100%_100%)]`;
            case 'cylinder':
                return `${base} ${border} ${bg} w-[100px] h-[120px] rounded-b-xl rounded-t-[50%]`;
            case 'rectangle':
            default:
                return `${base} ${border} ${bg} w-[150px] min-h-[60px] rounded-xl px-4 py-3`;
        }
    };

    const renderContent = () => {
        if (style === 'card') {
            return (
                <div className="w-full h-full flex flex-col">
                    <div className="h-32 w-full bg-zinc-800/50 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-zinc-700/50" />
                    </div>
                    <div className="p-4 flex flex-col gap-2">
                        <div className="h-4 w-3/4 bg-zinc-800 rounded-md" />
                        <div className="h-3 w-1/2 bg-zinc-800/60 rounded-md" />
                    </div>
                </div>
            );
        }
        if (style === 'window') {
            return (
                <div className="w-full h-full flex flex-col">
                    <div className="h-8 w-full bg-zinc-900 border-b border-white/5 flex items-center px-3 gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-500/80" />
                        <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                        <div className="w-3 h-3 rounded-full bg-green-500/80" />
                    </div>
                    <div className="p-4 flex flex-col gap-3">
                        <span className="text-sm font-medium text-zinc-400">{label}</span>
                        <div className="h-2 w-full bg-zinc-800/50 rounded-full" />
                        <div className="h-2 w-5/6 bg-zinc-800/50 rounded-full" />
                        <div className="h-2 w-4/6 bg-zinc-800/50 rounded-full" />
                    </div>
                </div>
            );
        }
        if (style === 'button') {
            return <span className="text-sm font-semibold text-white pointer-events-none">{label}</span>;
        }
        if (style === 'input') {
            return <span className="text-sm text-zinc-500 pointer-events-none">{label} (Input)</span>;
        }
        if (shape === 'icon') {
            const Icon = IconMap[label] || IconMap['HelpCircle'] || null; // Fallback

            if (Icon) {
                return (
                    <div className="flex flex-col items-center justify-center p-2">
                        <Icon size={32} className={selected ? 'text-indigo-400' : 'text-zinc-300'} />
                        <span className="text-[10px] text-zinc-500 mt-1">{label}</span>
                    </div>
                );
            }

            return (
                <div className="flex flex-col items-center">
                    {/* Fallback Placeholder */}
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center mb-1">
                        <span className="text-sm font-bold">?</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">{label}</span>
                </div>
            );
        }

        return (
            <div className={shape === 'diamond' ? '-rotate-45 flex items-center justify-center w-full h-full' : 'w-full h-full flex items-center justify-center'}>
                <span className={`
                    text-xs font-medium text-center leading-snug
                    ${selected ? 'text-white' : 'text-zinc-300'}
                `}>
                    {label}
                </span>
            </div>
        );
    };

    return (
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={getShapeStyles()}
        >
            {renderContent()}

            {/* Glossy Overlay (Rect/Circle only for now and not special UI) */}
            {style === 'default' && (shape === 'rectangle' || shape === 'circle') && (
                <div className={`absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none ${shape === 'circle' ? 'rounded-full' : 'rounded-xl'}`} />
            )}

            {/* Standard Handles */}
            <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-zinc-500 !border-none opacity-0 hover:opacity-100 transition-opacity" />
            <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-zinc-500 !border-none opacity-0 hover:opacity-100 transition-opacity" />
            <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-zinc-500 !border-none opacity-0 hover:opacity-100 transition-opacity" />
            <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-zinc-500 !border-none opacity-0 hover:opacity-100 transition-opacity" />
        </motion.div>
    );
});
