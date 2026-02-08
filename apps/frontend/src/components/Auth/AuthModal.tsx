import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { PuterService } from '@/lib/puter.service';
import { Loader2, Cloud, CheckCircle2, Lock, X } from 'lucide-react';
import { useState } from 'react';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLoginSuccess: () => void;
}

export function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success'>('idle');

    const handleLogin = async () => {
        setIsLoading(true);
        try {
            await PuterService.signIn();
            const user = await PuterService.getUser();
            if (user && !user.is_temp) {
                setStatus('success');
                setTimeout(() => {
                    onLoginSuccess();
                    onClose();
                }, 1500);
            }
        } catch (e) {
            console.error('Login failed:', e);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative w-full max-w-md p-6 overflow-hidden bg-zinc-950/80 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col items-center text-center space-y-6">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 flex items-center justify-center border border-white/5 shadow-inner">
                                <Cloud className="w-8 h-8 text-indigo-400" />
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-2xl font-bold text-white tracking-tight">
                                    Unlock Cloud Intelligence
                                </h2>
                                <p className="text-zinc-400 text-sm max-w-[280px] mx-auto leading-relaxed">
                                    Sign in with Puter.js to access unlimited AI generations for your infographics.
                                </p>
                            </div>

                            <div className="grid gap-3 w-full">
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5">
                                    <div className="p-2 rounded-md bg-indigo-500/20 text-indigo-300">
                                        <Cloud className="w-4 h-4" />
                                    </div>
                                    <div className="text-left">
                                        <div className="text-sm font-medium text-white">Cloud GPU Powered</div>
                                        <div className="text-xs text-zinc-500">Run generic inference instantly</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5">
                                    <div className="p-2 rounded-md bg-emerald-500/20 text-emerald-300">
                                        <Lock className="w-4 h-4" />
                                    </div>
                                    <div className="text-left">
                                        <div className="text-sm font-medium text-white">Secure Storage</div>
                                        <div className="text-xs text-zinc-500">Save your graphs to the cloud</div>
                                    </div>
                                </div>
                            </div>

                            <Button
                                onClick={handleLogin}
                                disabled={isLoading || status === 'success'}
                                className="w-full h-12 text-base font-medium bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-90 transition-all shadow-lg hover:shadow-indigo-500/25"
                            >
                                {isLoading ? (
                                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Connecting...</>
                                ) : status === 'success' ? (
                                    <><CheckCircle2 className="mr-2 h-5 w-5" /> Connected!</>
                                ) : (
                                    'Connect Puter Account'
                                )}
                            </Button>

                            <p className="text-[10px] text-zinc-600">
                                Powered by Puter.js • Zero Config • Free Tier
                            </p>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
