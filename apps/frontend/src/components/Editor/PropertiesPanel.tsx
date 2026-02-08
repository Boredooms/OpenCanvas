import { useState } from 'react';
import { useReactFlow, useOnSelectionChange, type Node } from 'reactflow';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export function PropertiesPanel() {
    const { setNodes } = useReactFlow();
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const [label, setLabel] = useState('');

    useOnSelectionChange({
        onChange: ({ nodes }) => {
            const node = nodes[0];
            setSelectedNode(node || null);
            setLabel(node?.data?.label || '');
        },
    });

    const handleLabelChange = (val: string) => {
        setLabel(val);
        if (selectedNode) {
            setNodes((nds) =>
                nds.map((n) => {
                    if (n.id === selectedNode.id) {
                        return { ...n, data: { ...n.data, label: val } };
                    }
                    return n;
                })
            );
        }
    };

    if (!selectedNode) {
        return (
            <div className="flex-1 p-4 flex items-center justify-center text-gray-500 text-sm">
                Select a node to edit properties.
            </div>
        );
    }

    return (
        <div className="flex-1 p-4 space-y-6">
            <div className="space-y-2">
                <Label className="text-gray-400">Label</Label>
                <Input
                    value={label}
                    onChange={(e) => handleLabelChange(e.target.value)}
                    className="bg-gray-900 border-gray-800 text-white focus:ring-white/20"
                />
            </div>

            <div className="space-y-2">
                <Label className="text-gray-400">Node ID</Label>
                <div className="text-xs font-mono text-gray-600 bg-gray-900/50 p-2 rounded">
                    {selectedNode.id}
                </div>
            </div>
            <div className="pt-4 border-t border-border">
                <Button
                    variant="destructive"
                    className="w-full"
                    onClick={() => {
                        if (selectedNode) {
                            setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
                            setSelectedNode(null);
                        }
                    }}
                >
                    Delete Node
                </Button>
            </div>
        </div>
    );
}
