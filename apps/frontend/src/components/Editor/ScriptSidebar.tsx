import { useState, useEffect } from 'react';
import { useReactFlow } from 'reactflow';
import { useTextParser } from '@/hooks/useTextParser';
import { getLayoutedElements } from '@/services/layout-service';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Sparkles } from 'lucide-react';
import { PuterService } from '@/lib/puter.service';
import { AuthModal } from '@/components/Auth/AuthModal';

interface ScriptSidebarProps {
    onThemeChange?: (theme: string) => void;
}

export function ScriptSidebar({ onThemeChange }: ScriptSidebarProps) {
    const [input, setInput] = useState('');
    const { parseText, isParsing } = useTextParser();
    const { setNodes, setEdges } = useReactFlow();
    const [error, setError] = useState<string | null>(null);

    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userName, setUserName] = useState<string | null>(null);

    useEffect(() => {
        checkUserStatus();
    }, []);

    const checkUserStatus = async () => {
        try {
            const user = await PuterService.getUser();
            if (user) {
                setUserName(user.username);
                // Strict check: must be non-temp and confirmed (or just non-temp heavily inferred)
                // Puter 'is_temp' is key.
                if (!user.is_temp) {
                    setIsAuthenticated(true);
                } else {
                    setIsAuthenticated(false);
                    // Don't auto-show login on load, just set state
                }
            }
        } catch (e) {
            console.error('Failed to get user status:', e);
            setIsAuthenticated(false);
        }
    };

    const handleGenerate = async () => {
        if (!input.trim()) return;
        setError(null);

        if (!isAuthenticated) {
            setIsAuthModalOpen(true);
            return;
        }

        try {
            // 1. Try Frontend Puter.js (Cloud AI)
            let aiResult = await PuterService.generateGraph(input);
            let nodes: any[] = [], edges: any[] = [], layoutType = 'LR';

            if (aiResult) {
                // Map AI result to internal format
                const archetype = aiResult.archetype || 'process';
                layoutType = ['timeline', 'cycle', 'funnel', 'pyramid'].includes(archetype) ? 'TB' : 'LR';

                // Update Theme
                if (aiResult.theme && onThemeChange) {
                    onThemeChange(aiResult.theme);
                }

                nodes = (aiResult.nodes || []).map((n: any, i: number) => ({
                    id: n.id || `node-${i}`,
                    label: n.label,
                    type: `handcrafted-${archetype === 'process' ? 'node' : archetype}`,
                    data: {
                        label: n.label || 'Node',
                        description: n.description,
                        icon: n.icon,
                        ...n.data
                    },
                }));

                edges = (aiResult.edges || []).map((e: any, i: number) => ({
                    id: `edge-${i}`,
                    source: e.source,
                    target: e.target,
                }));
            } else {
                // If AI returns null, it might be an auth issue or just failure.
                // We'll show the fallback, but also a hint.
                console.warn('AI generation failed or returned null.');

                // 2. Fallback to Backend (WinkNLP / Regex)
                const result = await parseText(input);
                nodes = result.nodes;
                edges = result.edges;
                layoutType = result.layoutType || 'LR';
            }

            if (nodes.length > 0) {
                const rfNodes = nodes.map((n: any, i: number) => ({
                    id: n.id,
                    type: n.type || 'handcrafted-node',
                    position: { x: 250, y: i * 150 + 50 },
                    data: { label: n.label || 'Node', ...n.data },
                }));

                const rfEdges = edges.map((e: any) => ({
                    id: e.id,
                    source: e.source,
                    target: e.target,
                    animated: true,
                    style: { stroke: '#fff' },
                }));

                // Calculate Layout
                const layouted = await getLayoutedElements(rfNodes, rfEdges, layoutType);
                setNodes(layouted.nodes);
                setEdges(layouted.edges);
            }
        } catch (err) {
            setError('Failed to generate graph. Please try again.');
            console.error(err);
        }
    };

    const handleSaveToCloud = async () => {
        if (!input) return;
        setIsSaving(true);
        try {
            const name = `graph-${Date.now()}`;
            // We need to pass the graph data. For now, let's save the input prompt and structure
            // In a real app, we'd pass the nodes/edges from ReactFlow instance state
            await PuterService.saveGraphToCloud(name, { prompt: input, date: new Date().toISOString() });
            alert('Saved to Puter Cloud!');
        } catch (e) {
            console.error('Save failed', e);
            alert('Failed to save to cloud.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSignOut = async () => {
        await PuterService.signOut();
        setUserName(null);
        setIsAuthenticated(false);
    }

    return (
        <div className="w-80 bg-zinc-900 border-r border-zinc-800 p-4 flex flex-col gap-4 relative">
            <div className="flex justify-between items-center">
                <h2 className="text-sm font-semibold text-zinc-400">Studio Input</h2>
                {isAuthenticated && userName && (
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-500">@{userName}</span>
                        <button onClick={handleSignOut} className="text-[10px] text-zinc-400 hover:text-white underline">
                            Sign Out
                        </button>
                    </div>
                )}
            </div>

            <Textarea
                placeholder="Describe your infographic... (e.g. 'Timeline of the Space Race')"
                className="h-[400px] bg-zinc-950 border-zinc-800 resize-none focus:ring-indigo-500/20 text-zinc-100"
                value={input}
                onChange={(e: any) => setInput(e.target.value)}
            />

            {error && <div className="text-red-400 text-xs px-2">{error}</div>}

            <div className="space-y-2">
                <Button
                    onClick={handleGenerate}
                    disabled={isParsing || !input.trim()}
                    className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white border-0 hover:opacity-90 transition-all shadow-lg hover:shadow-indigo-500/25 font-medium"
                >
                    {isParsing ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Thinking...</>
                    ) : (
                        <><Sparkles className="mr-2 h-4 w-4 fill-white/20" /> Generate with AI</>
                    )}
                </Button>

                {isAuthenticated && (
                    <Button
                        variant="outline"
                        onClick={handleSaveToCloud}
                        disabled={isSaving}
                        className="w-full border-zinc-800 hover:bg-zinc-800 text-zinc-400 text-xs h-8"
                    >
                        {isSaving ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                        Save to Cloud
                    </Button>
                )}
            </div>

            {!isAuthenticated && (
                <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 border border-white/5">
                    <div className="text-center space-y-3">
                        <p className="text-xs text-zinc-400">
                            Unlock unlimited AI generation and cloud storage.
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsAuthModalOpen(true)}
                            className="w-full border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10 hover:text-indigo-200"
                        >
                            Connect Puter Account
                        </Button>
                    </div>
                </div>
            )}

            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
                onLoginSuccess={() => {
                    checkUserStatus();
                    setIsAuthModalOpen(false);
                }}
            />
        </div>
    );
}
