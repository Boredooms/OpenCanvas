import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { HandDrawnIcon } from '@/components/ui/HandDrawnIcon';
import { motion } from 'framer-motion';

export const FunnelNode = memo(({ data, selected }: NodeProps) => {
    // Funnel Geometry
    const index = data.index || 0;
    const total = data.total || 3;

    // We render a rectangular glass card, but visually give it a funnel hint via border/shape
    // OR we use clip-path. Let's use a nice wide card that gets narrower.
    // Actually, simple stacked cards look better than rough shapes.
    // Let's make them look like "Filter Plates".

    const widthPercentage = 100 - (index * (60 / total)); // Gets narrower

    return (
        <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: index * 0.1 }}
            style={{ width: `${Math.max(40, widthPercentage)}%` }} // Visual narrowing
            className="flex flex-col items-center w-full relative group"
        >
            <div className={`
                relative w-[200px] h-[50px] flex items-center justify-between px-4 rounded-lg
                backdrop-blur-xl bg-gradient-to-r from-zinc-800/90 to-zinc-900/90
                border transition-all duration-300 mx-auto
                ${selected
                    ? 'border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.2)]'
                    : 'border-white/10 hover:border-white/20 shadow-lg'
                }
            `}>
                <div className="flex items-center gap-3">
                    {data.icon && <HandDrawnIcon iconName={data.icon} size={16} className="text-zinc-500 group-hover:text-zinc-300" />}
                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">{data.label}</span>
                </div>

                {/* Number/Step Indicator */}
                <div className="text-[10px] font-mono text-zinc-600">0{index + 1}</div>
            </div>

            {/* Connecting Pipe */}
            {index < total - 1 && (
                <div className="h-4 w-0.5 bg-white/10 my-0.5" />
            )}

            <Handle type="target" position={Position.Top} className="opacity-0" />
            <Handle type="source" position={Position.Bottom} className="opacity-0" />
        </motion.div>
    );
});
