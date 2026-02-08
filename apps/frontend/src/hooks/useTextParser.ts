import { useState, useCallback } from 'react';
// import winkNLP from 'wink-nlp';
// import model from 'wink-eng-lite-web-model';

// Defines the structure of our graph
export interface GraphData {
    nodes: { id: string; label: string; type?: string }[];
    edges: { id: string; source: string; target: string }[];
    layoutType?: string;
}

// const nlp = winkNLP(model);

export function useTextParser() {
    const [isParsing, setIsParsing] = useState(false);

    const parseText = useCallback(async (text: string): Promise<GraphData> => {
        setIsParsing(true);
        let nodes: { id: string; label: string }[] = [];
        let edges: { id: string; source: string; target: string }[] = [];

        try {
            // 1. Try window.ai (Gemini Nano)
            // @ts-ignore
            if (window.ai && window.ai.createTextSession) {
                try {
                    // @ts-ignore
                    const session = await window.ai.createTextSession();
                    const prompt = `
                    Analyze this text: "${text}".
                    Identify the best visual archetype from: "cycle", "timeline", "process", "funnel", "pyramid", "venn", "quadrant", "comparison".
                    Return a JSON object with:
                    - "archetype": string
                    - "nodes": array of { id, label, icon? }
                    - "edges": array of { source, target, label? }
                    - "title": string (suggested title)
                    
                    Example response:
                    { "archetype": "cycle", "nodes": [{"id":"1", "label":"Plan", "icon":"Lightbulb"}, {"id":"2", "label":"Code", "icon":"Code"}], "edges": [{"source":"1", "target":"2"}] }
                    
                    Return ONLY raw JSON.`;

                    const result = await session.prompt(prompt);
                    const jsonStr = result.replace(/```json|```/g, '').trim();
                    const json = JSON.parse(jsonStr);

                    if (json.nodes && json.nodes.length > 0) {
                        // Map archetype to layoutType
                        let layoutType = 'layered';
                        if (['cycle', 'venn', 'quadrant'].includes(json.archetype)) layoutType = 'radial'; // or specific
                        if (['timeline', 'process'].includes(json.archetype)) layoutType = 'linear';
                        if (json.archetype === 'funnel') layoutType = 'funnel'; // Special layout
                        if (json.archetype === 'pyramid') layoutType = 'pyramid'; // Special layout

                        // Map specific types to nodes
                        const mappedNodes = json.nodes.map((n: any, i: number) => ({
                            ...n,
                            id: n.id || `node-${i}`,
                            type: `handcrafted-${json.archetype}`,
                            index: i,
                            total: json.nodes.length
                        }));

                        nodes = mappedNodes;
                        edges = json.edges || [];
                        const finalLayout = layoutType; // local var

                        session.destroy();
                        setIsParsing(false);
                        return { nodes, edges, layoutType: finalLayout };
                    }
                    session.destroy();
                } catch (aiError) {
                    console.warn("AI Generation failed, falling back to heuristic", aiError);
                }
            }



            // 2. Fallback to Backend API (Robust)
            try {
                const response = await fetch('http://localhost:3000/parse', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text }),
                });

                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const data = await response.json();
                if (data.nodes && data.edges) {
                    nodes = data.nodes;
                    edges = data.edges;
                    const layoutType = data.layoutType;
                    setIsParsing(false);
                    return { nodes, edges, layoutType };
                }
            } catch (apiError) {
                console.warn("Backend API failed, falling back to local heuristic", apiError);

                // 3. Local Fallback (if backend fails)
                const steps = text.split(/->|then|next/).map(s => s.trim());
                steps.forEach((step, i) => {
                    const id = `node-${i}`;
                    nodes.push({ id, label: step });
                    if (i > 0) {
                        edges.push({ id: `e-${i - 1}-${i}`, source: `node-${i - 1}`, target: id });
                    }
                });
            }

        } catch (e) {
            console.error("Parsing failed", e);
        }

        setIsParsing(false);
        return { nodes, edges };
    }, []);

    return { parseText, isParsing };
}
