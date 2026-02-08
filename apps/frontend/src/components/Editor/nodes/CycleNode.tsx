import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { HandDrawnIcon } from '@/components/ui/HandDrawnIcon';
import { motion } from 'framer-motion';

export const CycleNode = memo(({ data, selected }: NodeProps) => {
    return (
        <motion.div
            initial={{ scale: 0, opacity: 0, rotate: -90 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className={`
                relative w-[120px] h-[120px] rounded-full flex items-center justify-center
                backdrop-blur-xl bg-gradient-to-br from-zinc-800/80 to-zinc-950/80
                border transition-all duration-300
                ${selected
                    ? 'border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.3)]'
                    : 'border-white/10 hover:border-white/20 shadow-xl'
                }
            `}
        >
            {/* Spinning Highlight Ring */}
            <div className="absolute inset-0 rounded-full border border-white/5 animate-[spin_10s_linear_infinite]" />

            {/* Inner Glass */}
            <div className="absolute inset-2 rounded-full bg-black/20" />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center gap-2 text-center p-2">
                {data.icon && (
                    <div className={`
                        p-2 rounded-full bg-zinc-950/50 border border-white/5
                        ${selected ? 'text-indigo-400' : 'text-zinc-400'}
                    `}>
                        <HandDrawnIcon iconName={data.icon} size={20} />
                    </div>
                )}
                <span className={`
                    text-[10px] uppercase tracking-widest font-bold leading-tight max-w-[90px]
                    ${selected ? 'text-white' : 'text-zinc-300'}
                `}>
                    {data.label}
                </span>
            </div>

            {/* Handles (Use varied positions for cycle, but standard Left/Right works for now if layout handles it) */}
            <Handle type="target" position={Position.Left} className="opacity-0" />
            <Handle type="source" position={Position.Right} className="opacity-0" />
        </motion.div>
    );
});
