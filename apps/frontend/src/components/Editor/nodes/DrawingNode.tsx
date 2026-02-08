import { memo } from 'react';
import { type NodeProps } from 'reactflow';
import { getStroke } from 'perfect-freehand';

// Helper to convert stroke points to SVG path
function getSvgPathFromStroke(stroke: any[]) {
    if (!stroke.length) return '';

    const d = stroke.reduce(
        (acc, [x0, y0], i, arr) => {
            const [x1, y1] = arr[(i + 1) % arr.length];
            acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
            return acc;
        },
        ['M', ...stroke[0], 'Q']
    );

    d.push('Z');
    return d.join(' ');
}

export const DrawingNode = memo(({ data, selected }: NodeProps) => {
    const { points = [], color = '#fff', size = 8 } = data;

    if (!points || points.length === 0) return null;

    // Generate the stroke polygon
    const stroke = getStroke(points, {
        size: size,
        thinning: 0.5,
        smoothing: 0.5,
        streamline: 0.5,
    });

    const pathData = getSvgPathFromStroke(stroke);

    // Calculate bounds to set SVG size (optional optimization, but strict sizing helps)
    // For now, we assume the node position handles the offset, and the path is relative 
    // OR we render it tailored to the bounding box. 
    // React Flow nodes typically render content relative to 0,0 of the node. 
    // If points are absolute flow coordinates, we need to normalize them.
    // simpler approach for MVP: Render SVG overlay on canvas OR normalize points relative to top-left.

    // For this implementation: We expect points to be relative to the node's position (0,0 inside the node).

    return (
        <div className={`relative pointer-events-none ${selected ? 'opacity-80' : 'opacity-100'}`}>
            <svg
                style={{ overflow: 'visible' }}
                width="1"
                height="1"
            >
                <path
                    d={pathData}
                    fill={color}
                    stroke="none"
                />
            </svg>
        </div>
    );
});
