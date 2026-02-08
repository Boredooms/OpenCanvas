import ELK from 'elkjs/lib/elk.bundled.js';
import type { Node, Edge } from 'reactflow';

const elk = new ELK();

export const getLayoutedElements = async (nodes: Node[], edges: Edge[], type: string = 'layered') => {
    let elkOptions: any = {
        'elk.algorithm': 'layered',
        'elk.direction': 'DOWN',
        'elk.spacing.nodeNode': '80',
        'elk.layered.spacing.nodeNodeBetweenLayers': '100',
        'elk.edgeRouting': 'ORTHOGONAL',
        'elk.layered.mergeEdges': 'true',
    };

    if (type === 'radial') {
        elkOptions = {
            'elk.algorithm': 'radial',
            'elk.spacing.nodeNode': '50',
            // Generic radial options
        };
    } else if (type === 'linear') {
        elkOptions = {
            'elk.algorithm': 'layered',
            'elk.direction': 'RIGHT', // Horizontal flow
            'elk.spacing.nodeNode': '60',
            'elk.layered.spacing.nodeNodeBetweenLayers': '60',
        };
    } else if (type === 'grid') {
        elkOptions = {
            'elk.algorithm': 'box',
            'elk.direction': 'RIGHT',
            'elk.spacing.nodeNode': '40',
        };
    } else if (type === 'funnel' || type === 'pyramid') {
        // Vertical stack, centered
        elkOptions = {
            'elk.algorithm': 'layered',
            'elk.direction': 'DOWN',
            'elk.spacing.nodeNode': '10', // tight packing
            'elk.alignment': 'CENTER',
        };
    }

    const graph = {
        id: 'root',
        layoutOptions: elkOptions,
        children: nodes.map((node) => ({
            id: node.id,
            width: node.width || 150,
            height: node.height || 50,
        })),
        edges: edges.map((edge) => ({
            id: edge.id,
            sources: [edge.source],
            targets: [edge.target],
        })),
    };

    try {
        const layoutedGraph = await elk.layout(graph);

        const layoutedNodes = nodes.map((node) => {
            const layoutedNode = layoutedGraph.children?.find((n) => n.id === node.id);
            if (layoutedNode) {
                return {
                    ...node,
                    position: {
                        x: layoutedNode.x || 0,
                        y: layoutedNode.y || 0,
                    },
                };
            }
            return node;
        });

        return { nodes: layoutedNodes, edges };
    } catch (e) {
        console.error('Elk layout failed:', e);
        return { nodes, edges };
    }
};
