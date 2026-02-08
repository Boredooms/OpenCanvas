import { useRef, useEffect } from 'react';
import rough from 'roughjs/bin/rough';
import * as LucideIcons from 'lucide-react';

interface HandDrawnIconProps {
    iconName: string;
    className?: string;
    size?: number;
}

export function HandDrawnIcon({ iconName, className, size = 24 }: HandDrawnIconProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    // @ts-ignore
    const IconComponent = LucideIcons[iconName];

    useEffect(() => {
        if (svgRef.current) {
            const rc = rough.svg(svgRef.current);
            // Clear previous
            while (svgRef.current.firstChild) {
                svgRef.current.removeChild(svgRef.current.firstChild);
            }

            // Draw rough circle background
            const center = (size + 16) / 2;
            const radius = size + 8; // diameter actually

            const options = {
                roughness: 2,
                stroke: 'rgba(255,255,255,0.2)',
                strokeWidth: 1,
                fill: 'rgba(255,255,255,0.05)',
                fillStyle: 'hachure'
            };

            const node = rc.circle(center, center, radius, options);
            svgRef.current.appendChild(node);
        }
    }, [iconName, size]);

    if (!IconComponent) return null;

    const containerSize = size + 16;

    return (
        <div
            className={`relative inline-flex items-center justify-center ${className}`}
            style={{ width: containerSize, height: containerSize }}
        >
            <svg
                ref={svgRef}
                width={containerSize}
                height={containerSize}
                className="absolute inset-0 pointer-events-none"
            />
            <IconComponent size={size} className="relative z-10 stroke-[1.5]" />
        </div>
    );
}
