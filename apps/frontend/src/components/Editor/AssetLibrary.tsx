import { useState, useMemo } from 'react';
import {
    Search,
    Box,
} from 'lucide-react';
import { IconMap } from './iconMap';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AssetLibraryProps {
    onDragStart: (event: React.DragEvent, type: string, shape?: string, style?: string, label?: string) => void;
}

export function AssetLibrary({ onDragStart }: AssetLibraryProps) {
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState<'shapes' | 'ui' | 'icons' | 'typography'>('shapes');

    const categories = [
        { id: 'shapes', label: 'Shapes', icon: IconMap.Box },
        { id: 'ui', label: 'Components', icon: IconMap.Layout },
        { id: 'icons', label: 'Icons', icon: IconMap.Smile },
        // { id: 'typography', label: 'Type', icon: Type },
    ];

    // Curated list of common icons for the library from the map
    const iconList = [
        'ArrowRight', 'CheckCircle2', 'AlertCircle', 'User', 'Settings', 'Mail', 'Bell', 'Home', 'Star', 'Heart',
        'Cloud', 'Camera', 'Video', 'Mic', 'Music', 'FileText', 'Folder', 'Trash2', 'List', 'Menu', 'MoreHorizontal'
    ];

    const libraryItems = useMemo(() => ({
        shapes: [
            { type: 'rectangle', label: 'Rectangle', icon: <div className="w-8 h-6 border-2 border-current rounded-sm" /> },
            { type: 'circle', label: 'Circle', icon: <div className="w-8 h-8 border-2 border-current rounded-full" /> },
            { type: 'diamond', label: 'Diamond', icon: <div className="w-6 h-6 border-2 border-current rotate-45" /> },
            { type: 'triangle', label: 'Triangle', icon: <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[18px] border-b-current" /> },
            { type: 'cylinder', label: 'Cylinder', icon: <div className="w-6 h-8 border-2 border-current rounded-b-xl rounded-t-[50%]" /> }, // simplified visual
        ],
        ui: [
            { type: 'card', label: 'Card', icon: IconMap.CreditCard, shape: 'rectangle', style: 'card' },
            { type: 'modal', label: 'Window', icon: IconMap.Columns, shape: 'rectangle', style: 'window' },
            { type: 'button', label: 'Button', icon: IconMap.MousePointer2, shape: 'rectangle', style: 'button' },
            { type: 'input', label: 'Input', icon: IconMap.Type, shape: 'rectangle', style: 'input' },
            { type: 'image', label: 'Image', icon: IconMap.Image, shape: 'rectangle', style: 'image-placeholder' },
        ],
        icons: iconList.map(name => {
            const Icon = IconMap[name];
            return {
                type: 'icon',
                label: name,
                icon: Icon,
                shape: 'icon', // Explicitly set shape to icon
                style: 'default',
                // We don't need nodeType usually if we handle 'universal'
            };
        })
    }), []);

    const filteredItems = useMemo(() => {
        const items = libraryItems[activeCategory as keyof typeof libraryItems] || [];
        if (!search) return items;
        return items.filter(item => item.label.toLowerCase().includes(search.toLowerCase()));
    }, [activeCategory, search, libraryItems]);

    return (
        <div className="flex flex-col h-full bg-transparent">
            {/* Search */}
            <div className="p-4 pb-2">
                <div className="relative group">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                    <Input
                        placeholder={`Search ${activeCategory}...`}
                        className="pl-9 bg-zinc-900/50 border-white/10 text-zinc-200 focus:ring-indigo-500/50 placeholder:text-zinc-600 transition-all focus:bg-zinc-900/80"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Category Tabs */}
            <div className="px-4 flex gap-2 overflow-x-auto custom-scrollbar pb-2 no-scrollbar">
                {categories.map((cat) => (
                    <Button
                        key={cat.id}
                        variant="ghost"
                        size="sm"
                        onClick={() => setActiveCategory(cat.id as any)}
                        className={`
                            rounded-full px-3 text-xs font-medium border whitespace-nowrap
                            ${activeCategory === cat.id
                                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                                : 'text-zinc-500 border-transparent hover:bg-white/5 hover:text-zinc-300'
                            }
                        `}
                    >
                        <cat.icon size={14} className="mr-1.5" />
                        {cat.label}
                    </Button>
                ))}
            </div>

            {/* Assets Grid */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {filteredItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-zinc-600">
                        <Box size={32} className="mb-2 opacity-50" />
                        <span className="text-xs">No assets found</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-3 gap-2">
                        {filteredItems.map((item, i) => (
                            <div
                                key={i}
                                draggable
                                onDragStart={(e) => onDragStart(e, (item as any).nodeType || 'universal', (item as any).shape || item.type, (item as any).style, item.label)}
                                className="
                                    group flex flex-col items-center justify-center gap-2 aspect-square p-2
                                    bg-zinc-900/40 border border-white/5 rounded-xl
                                    hover:bg-zinc-800/80 hover:border-indigo-500/30 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.2)]
                                    transition-all duration-300 cursor-grab active:cursor-grabbing
                                    relative overflow-hidden
                                "
                                title={item.label}
                            >
                                {/* Hover Gradient Effect */}
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className="text-zinc-400 group-hover:text-indigo-300 group-hover:scale-110 transition-all duration-300 z-10">
                                    {typeof item.icon === 'function' ? <item.icon size={24} strokeWidth={1.5} /> : item.icon}
                                </div>
                                <span className="text-[10px] font-medium text-zinc-500 group-hover:text-zinc-300 truncate w-full text-center z-10">
                                    {item.label}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
