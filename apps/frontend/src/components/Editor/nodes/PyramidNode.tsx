import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { HandDrawnIcon } from '@/components/ui/HandDrawnIcon';
import { motion } from 'framer-motion';

export const PyramidNode = memo(({ data, selected }: NodeProps) => {
    // Pyramid Geometry: Top is narrow, bottom is wide.
    const index = data.index || 0;
    const total = data.total || 3;

    // Inverted logic of funnel: gets wider
    const widthPercentage = 40 + (index * (60 / total));

    return (
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.1 }}
            className="flex flex-col items-center w-full relative group my-0.5"
        >
            <div className={`
                relative h-[55px] flex items-center justify-center rounded-lg
                backdrop-blur-xl bg-gradient-to-b from-zinc-800/90 to-zinc-900/90
                border transition-all duration-300
                ${selected
                    ? 'border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.2)] z-10'
                    : 'border-white/10 hover:border-white/20 shadow-lg'
                }
            `}
                style={{ width: `${Math.min(100, widthPercentage)}%`, maxWidth: '220px', minWidth: '100px' }}
            >
                {/* Glass Reflection */}
                <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                <div className="flex items-center gap-2">
                    {data.icon && <HandDrawnIcon iconName={data.icon} size={16} className="text-indigo-400" />}
                    <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">{data.label}</span>
                </div>
            </div>

            <Handle type="target" position={Position.Top} className="opacity-0" />
            <Handle type="source" position={Position.Bottom} className="opacity-0" />
        </motion.div>
    );
});
