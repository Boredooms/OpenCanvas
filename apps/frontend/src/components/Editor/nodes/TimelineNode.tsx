import { memo, useState } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { HandDrawnIcon } from '@/components/ui/HandDrawnIcon';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export const TimelineNode = memo(({ data, selected }: NodeProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    // Extract date and label
    let date = '';
    let label = data.label;
    if (data.label.includes(':')) {
        const parts = data.label.split(':');
        date = parts[0].trim();
        label = parts.slice(1).join(':').trim();
    }

    const toggleExpand = () => setIsExpanded(!isExpanded);

    return (
        <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, type: "spring", bounce: 0.3 }}
            className="flex flex-col items-center relative group z-10"
        >
            {/* Visual Guide Line (Vertical) */}
            <div className="absolute -top-10 -bottom-10 w-0.5 bg-gradient-to-b from-transparent via-indigo-500/20 to-transparent -z-10 group-hover:via-indigo-500/40 transition-colors duration-500" />

            {/* Date Badge (Floating) */}
            {date && (
                <motion.div
                    whileHover={{ scale: 1.1 }}
                    className={`
                        mb-3 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase backdrop-blur-md border
                        transition-all duration-300 shadow-lg cursor-default
                        ${selected
                            ? 'bg-indigo-500 text-white border-indigo-400 shadow-indigo-500/30'
                            : 'bg-zinc-900/80 text-zinc-500 border-zinc-800 hover:border-zinc-700'
                        }
                    `}>
                    {date}
                </motion.div>
            )}

            {/* Interactive Card */}
            <motion.div
                layout
                onClick={toggleExpand}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                    relative w-[220px] rounded-xl flex flex-col items-center text-center cursor-pointer overflow-hidden
                    backdrop-blur-xl transition-all duration-300
                    ${selected
                        ? 'bg-zinc-900/90 border-indigo-500/50 shadow-[0_0_40px_rgba(99,102,241,0.25)]'
                        : 'bg-zinc-900/60 border-white/10 hover:border-white/20 hover:bg-zinc-900/80 shadow-xl'
                    }
                    ${isExpanded ? 'border-indigo-500/30 ring-1 ring-indigo-500/20' : 'border'}
                `}
            >
                {/* Header Section */}
                <div className="p-4 flex flex-col items-center gap-3 w-full relative z-10">
                    {data.icon && (
                        <div className={`
                            p-3 rounded-2xl border shadow-inner transition-colors duration-300
                            ${selected
                                ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300'
                                : 'bg-zinc-950/50 border-white/5 text-zinc-400 group-hover:text-zinc-200'
                            }
                        `}>
                            <HandDrawnIcon iconName={data.icon} size={22} />
                        </div>
                    )}

                    <span className={`
                        text-sm font-medium leading-snug px-2
                        ${selected ? 'text-white' : 'text-zinc-200'}
                    `}>
                        {label}
                    </span>

                    {data.description && (
                        <motion.div
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            className="text-zinc-600 mt-1"
                        >
                            <ChevronDown size={14} />
                        </motion.div>
                    )}
                </div>

                {/* Expandable Description */}
                <AnimatePresence>
                    {isExpanded && data.description && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="w-full bg-black/20 border-t border-white/5"
                        >
                            <div className="p-4 pt-2 text-xs text-zinc-400 leading-relaxed text-left">
                                {data.description}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Glossy Overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-transparent pointer-events-none" />
            </motion.div>

            {/* Connectors */}
            <Handle
                type="target"
                position={Position.Top}
                className={`!w-3 !h-3 !-top-1.5 !bg-zinc-900 !border-[3px] transition-all duration-300 z-20
                    ${selected ? '!border-indigo-500 scale-125' : '!border-zinc-700'}
                `}
            />
            <Handle
                type="source"
                position={Position.Bottom}
                className={`!w-3 !h-3 !-bottom-1.5 !bg-zinc-900 !border-[3px] transition-all duration-300 z-20
                    ${selected ? '!border-indigo-500 scale-125' : '!border-zinc-700'}
                `}
            />
        </motion.div>
    );
});
