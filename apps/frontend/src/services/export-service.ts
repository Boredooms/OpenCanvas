import type { Node, Edge } from 'reactflow';
import rough from 'roughjs';

export interface ExportConfig {
    format: 'svg' | 'png';
    scale: number;
    theme: 'light' | 'dark';
}

export class ExportService {
    static async generateSvg(nodes: Node[], edges: Edge[], config: ExportConfig): Promise<string> {
        // 1. Calculate Bounding Box
        if (nodes.length === 0) return '<svg></svg>';

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        nodes.forEach(node => {
            minX = Math.min(minX, node.position.x);
            minY = Math.min(minY, node.position.y);
            maxX = Math.max(maxX, node.position.x + (node.width || 150));
            maxY = Math.max(maxY, node.position.y + (node.height || 80));
        });

        // Add padding
        const padding = 50;
        minX -= padding;
        minY -= padding;
        maxX += padding;
        maxY += padding;
        const width = maxX - minX;
        const height = maxY - minY;

        // 2. Create SVG Element (Virtual)
        const svgNs = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNs, 'svg');
        svg.setAttribute('width', `${width * config.scale}`);
        svg.setAttribute('height', `${height * config.scale}`);
        svg.setAttribute('viewBox', `${minX} ${minY} ${width} ${height}`);
        svg.setAttribute('style', `background-color: ${config.theme === 'dark' ? '#000' : '#fff'}`);

        // 3. Define Styles (Fonts, etc.)
        const style = document.createElementNS(svgNs, 'style');
        style.textContent = `
      text { font-family: 'Inter', sans-serif; }
      .node-label { fill: ${config.theme === 'dark' ? '#fff' : '#000'}; font-size: 14px; font-weight: 500; }
      .edge-path { stroke: ${config.theme === 'dark' ? '#fff' : '#000'}; stroke-width: 2; fill: none; }
    `;
        svg.appendChild(style);

        // 4. Draw Edges (Simple Bezier for MVP)
        edges.forEach(edge => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            const targetNode = nodes.find(n => n.id === edge.target);
            if (!sourceNode || !targetNode) return;

            // Simple straight line or bezier logic would go here
            // For MVP, just a straight line center-to-center
            const sx = sourceNode.position.x + 75; // center
            const sy = sourceNode.position.y + 40;
            const tx = targetNode.position.x + 75;
            const ty = targetNode.position.y + 40;

            const path = document.createElementNS(svgNs, 'path');
            path.setAttribute('d', `M ${sx} ${sy} L ${tx} ${ty}`);
            path.setAttribute('class', 'edge-path');
            svg.appendChild(path);
        });

        // 5. Draw Nodes (Rough.js)
        const rc = rough.svg(svg);
        nodes.forEach(node => {
            const x = node.position.x;
            const y = node.position.y;
            const w = node.width || 150;
            const h = node.height || 80;

            // Draw rough box
            const nodeGroup = document.createElementNS(svgNs, 'g');
            const roughNode = rc.rectangle(x, y, w, h, {
                stroke: config.theme === 'dark' ? '#fff' : '#000',
                strokeWidth: 2,
                roughness: 1.5,
                bowing: 1.5,
            });
            nodeGroup.appendChild(roughNode);

            // Draw Label
            const text = document.createElementNS(svgNs, 'text');
            text.setAttribute('x', `${x + w / 2}`);
            text.setAttribute('y', `${y + h / 2}`);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('dominant-baseline', 'middle');
            text.setAttribute('class', 'node-label');
            text.textContent = node.data.label;
            nodeGroup.appendChild(text);

            svg.appendChild(nodeGroup);
        });

        // 6. Serialize
        const serializer = new XMLSerializer();
        return serializer.serializeToString(svg);
    }

    static downloadBlob(content: string, filename: string, type: 'svg' | 'png') {
        const mimeType = type === 'svg' ? 'image/svg+xml;charset=utf-8' : 'image/png';
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}
