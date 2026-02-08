import { useEffect, useRef } from 'react';
import anime from 'animejs/lib/anime.es.js';
import { Button } from '@/components/ui/button';

interface HeroProps {
    onStart: () => void;
}

export function Hero({ onStart }: HeroProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        // Cinematic Reveal
        const tl = anime.timeline({
            easing: 'easeOutExpo',
            duration: 1000,
        });

        tl.add({
            targets: titleRef.current,
            opacity: [0, 1],
            translateY: [20, 0],
            delay: 200,
        }).add({
            targets: '.hero-subtitle',
            opacity: [0, 1],
            translateY: [20, 0],
        }, '-=800').add({
            targets: '.hero-cta',
            opacity: [0, 1],
            scale: [0.9, 1],
        }, '-=800');
    }, []);

    return (
        <div ref={containerRef} className="h-screen w-full flex flex-col items-center justify-center bg-background text-foreground overflow-hidden relative">
            <div className="z-10 text-center space-y-6 max-w-2xl px-4">
                <h1 ref={titleRef} className="text-5xl md:text-7xl font-bold tracking-tighter text-white opacity-0">
                    Premium Text <span className="text-gray-500">→</span> Handcrafted Visuals
                </h1>
                <p className="hero-subtitle text-xl text-gray-400 opacity-0">
                    Turn your words into studio-quality, cinematic diagrams instantly.
                    No drag-and-drop. Just type.
                </p>
                <div className="hero-cta opacity-0 pt-4">
                    <Button
                        size="lg"
                        onClick={onStart}
                        className="text-lg px-8 py-6 rounded-full bg-white text-black hover:bg-gray-200 transition-all duration-300"
                    >
                        Start Creating
                    </Button>
                </div>
            </div>

            {/* Background Micro-Preview (Abstract Grid) */}
            <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-gradient-to-tr from-gray-900 to-black border border-gray-800 rounded-xl transform rotate-12 scale-110 blur-sm" />
            </div>
        </div>
    );
}
