import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { HandDrawnIcon } from '@/components/ui/HandDrawnIcon';
import { motion } from 'framer-motion';

export const HandcraftedNode = memo(({ data, selected }: NodeProps) => {
    return (
        <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
            className={`
                relative w-[180px] min-h-[60px] group flex items-center p-3 rounded-xl
                backdrop-blur-xl bg-gradient-to-br from-zinc-800/80 to-zinc-900/80
                border transition-all duration-300
                ${selected
                    ? 'border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.3)]'
                    : 'border-white/10 hover:border-white/20 shadow-lg'
                }
            `}
        >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

            {/* Content */}
            <div className="relative z-10 flex items-center gap-3 w-full">
                {data.icon && (
                    <div className={`
                        p-2 rounded-lg bg-zinc-950/50 border border-white/5 shadow-inner
                        ${selected ? 'text-indigo-400' : 'text-zinc-400'}
                    `}>
                        <HandDrawnIcon iconName={data.icon} size={18} />
                    </div>
                )}
                <span className={`
                    text-xs font-medium leading-tight truncate flex-1
                    ${selected ? 'text-white' : 'text-zinc-300'}
                `}>
                    {data.label}
                </span>
            </div>

            <Handle
                type="target"
                position={Position.Top}
                className={`!w-2 !h-2 transition-colors ${selected ? '!bg-indigo-500' : '!bg-zinc-600'}`}
            />
            <Handle
                type="source"
                position={Position.Bottom}
                className={`!w-2 !h-2 transition-colors ${selected ? '!bg-indigo-500' : '!bg-zinc-600'}`}
            />
        </motion.div>
    );
});
