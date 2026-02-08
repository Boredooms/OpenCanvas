// We need to declare the global 'puter' object if it's loaded via script, 
// OR import it if we installed the package.
// Since we installed @heyputer/puter.js, we can import it.
// However, the docs show `puter.ai.chat`.
// As per docs/examples, sometimes it's exported as default or named.
// Let's try handling both scenarios dynamically.
import puterLib from '@heyputer/puter.js';
const puter = puterLib as any;

export interface AIResult {
    archetype: string;
    theme?: string;
    nodes: any[];
    edges: any[];
}

export const PuterService = {
    /**
     * Generates a graph from text using Puter.js (Cloud AI).
     * 
     * @param text User prompt
     * @returns Parsed graph data or null
     */
    async generateGraph(text: string): Promise<AIResult | null> {
        return this.retryWithBackoff(async () => {
            console.log('Sending request to Puter.js (Frontend)...');

            const puterInstance = puter.default || puter;

            if (!puterInstance.ai) {
                console.error("Puter.ai is unavailable on instance:", puterInstance);
                // Last ditch: check window.puter
                // @ts-ignore
                if (window.puter && window.puter.ai) {
                    console.log('Falling back to window.puter');
                    // @ts-ignore
                    return await this.generateGraphWithInstance(window.puter, text);
                }
                return null;
            }

            return await this.generateGraphWithInstance(puterInstance, text);
        });
    },

    async retryWithBackoff<T>(fn: () => Promise<T | null>, retries = 3, delay = 1000): Promise<T | null> {
        try {
            return await fn();
        } catch (error: any) {
            if (retries > 0 && (error?.status === 429 || error?.code === 'rate_limit_exceeded')) {
                console.warn(`Rate limit hit. Retrying in ${delay}ms... (${retries} left)`);
                await new Promise(res => setTimeout(res, delay));
                return this.retryWithBackoff(fn, retries - 1, delay * 2);
            }
            console.error('Puter.js AI generation failed after retries:', JSON.stringify(error, null, 2));
            return null;
        }
    },

    async generateGraphWithInstance(puterInstance: any, text: string): Promise<AIResult | null> {
        // List of models to try, prioritizing User's request for Qwen Coder
        const models = [
            'qwen-2.5-coder-32b-instruct',
            'qwen-2.5-72b-instruct',
            'gpt-4o-mini'
        ];

        let lastError;

        for (const model of models) {
            try {
                console.log(`Attempting generation with model: ${model}`);
                const systemPrompt = `
You are an expert Information Designer and Visual Architect.
Your goal is to transform the user's text into a STRUCTURALLY RICH and VISUALLY STUNNING infographic.

### 1. ANALYZE THE CONTENT
- Understand the core message, temporal flow, or hierarchical structure.
- Detect the optimal 'archetype' (Process, Timeline, Cycle, Funnel, Pyramid, Comparison).
- **Pro Tip**: If the text describes a history or sequence, use 'timeline'. If it describes parts of a whole, use 'mindmap' or 'pyramid'.

### 2. DESIGN THE VISUALS
- **Icons**: Select specific, relevant 'lucide-react' icon names for EVERY node (e.g., 'rocket', 'brain', 'shield-check').
- **Labels**: Keep labels concise (2-5 words). Use 'description' for details.
- **Theme**: Suggest a visual theme (e.g., 'modern', 'nature', 'cyber', 'corporate').

### 3. OUTPUT FORMAT
Return strictly valid JSON. No markdown formatting.

{
  "archetype": "string", // 'process', 'timeline', 'cycle', 'funnel', 'pyramid', 'mindmap'
  "theme": "string", // 'indigo' (default), 'emerald', 'amber', 'rose', 'blue'
  "nodes": [
    { 
      "id": "string", 
      "label": "string", 
      "icon": "string", // precise lucide name
      "description": "string" // 1-2 sentence detailed explanation
    }
  ],
  "edges": [
    { "source": "node-id", "target": "node-id", "label": "optional" }
  ]
}
`;

                const response = await puterInstance.ai.chat(
                    [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: `Create a comprehensive infographic for: "${text}"` }
                    ],
                    { model, stream: false }
                );

                let content = '';
                if (typeof response === 'string') {
                    content = response;
                } else if (response?.message?.content) {
                    content = response.message.content;
                } else {
                    content = response.toString();
                }

                // Clean JSON
                const jsonStr = content.replace(/```json/g, '').replace(/```/g, '').trim();
                return JSON.parse(jsonStr);

            } catch (e: any) {
                console.warn(`Model ${model} failed:`, e);
                lastError = e;
                // If it's a rate limit, we might want to wait, but the retryWithBackoff wrapper handles that.
                // If it's a 404/400 (invalid model), we just continue to next model.
                if (e?.status === 429) throw e; // Let wrapper handle rate limit
            }
        }

        console.error('All models failed.');
        throw lastError;
    },
    async signIn(): Promise<void> {
        const puterInstance = puter.default || puter;
        await puterInstance.auth.signIn();
    },

    async getUser(): Promise<any> {
        const puterInstance = puter.default || puter;
        return await puterInstance.auth.getUser();
    },

    async signOut(): Promise<void> {
        const puterInstance = puter.default || puter;
        await puterInstance.auth.signOut();
    },

    async saveGraphToCloud(name: string, data: any): Promise<void> {
        const puterInstance = puter.default || puter;
        // Ensure directory exists
        const dir = 'my-infographics';
        try {
            await puterInstance.fs.mkdir(dir);
        } catch (e) { /* ignore if exists */ }

        await puterInstance.fs.write(`${dir}/${name}.json`, JSON.stringify(data, null, 2));
    }
};
