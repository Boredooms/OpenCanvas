import { Injectable, Logger } from '@nestjs/common';
import winkNLP from 'wink-nlp';
import model from 'wink-eng-lite-web-model';

@Injectable()
export class ParseService {
    private readonly logger = new Logger(ParseService.name);
    private nlp = winkNLP(model);

    constructor() { }

    async parse(text: string) {
        this.logger.log(`Parsing text: "${text.substring(0, 50)}..."`);

        // Fallback to heuristic parsing immediately
        // AI is now handled on the Frontend (Puter.js User-Pays)

        const doc = this.nlp.readDoc(text);
        let nodes: { id: string; label: string; type?: string; icon?: string }[] = [];
        let edges: { id: string; source: string; target: string }[] = [];

        // 1. Detect Archetype
        const archetype = this.detectArchetype(text);
        const layoutType = this.mapArchetypeToLayout(archetype);

        // 2. Extract Entities for Icons
        const entities = this.extractEntities(doc);

        // 3. Extraction Strategy based on Archetype
        if (archetype === 'cycle') {
            // "Plan -> Code -> Test -> Plan"
            const steps = this.extractSteps(text);
            steps.forEach((step, i) => {
                const id = `node-${i}`;
                nodes.push({
                    id,
                    label: step,
                    type: 'handcrafted-cycle',
                    icon: this.getIconForLabel(step, entities)
                });

                const nextTarget = (i === steps.length - 1) ? 'node-0' : `node-${i + 1}`;
                edges.push({ id: `edge-${i}`, source: id, target: nextTarget });
            });

        } else if (archetype === 'timeline') {
            // "2021: Start -> 2022: Growth"
            const items = text.split(/(?:->|-->|\n)/).map(s => s.trim()).filter(s => s.length > 0);
            items.forEach((item, i) => {
                const id = `node-${i}`;
                nodes.push({
                    id,
                    label: item,
                    type: 'handcrafted-timeline', // Special node for timeline?
                    icon: this.getIconForLabel(item, entities)
                });
                if (i > 0) {
                    edges.push({ id: `edge-${i}`, source: `node-${i - 1}`, target: id });
                }
            });

        } else if (archetype === 'comparison') {
            // "A vs B"
            const [left, right] = text.split(/\s+vs\.?\s+/i);
            nodes.push({ id: 'left', label: left?.trim() || 'Option A', type: 'handcrafted-card', icon: this.getIconForLabel(left, entities) });
            nodes.push({ id: 'right', label: right?.trim() || 'Option B', type: 'handcrafted-card', icon: this.getIconForLabel(right, entities) });
            // No edges, just comparison layout

        } else if (archetype === 'hierarchy' || archetype === 'hub') {
            // "Marketing: SEO, Ads"
            const { center, children } = this.extractHub(text);
            nodes.push({ id: 'center', label: center, type: 'handcrafted-center', icon: this.getIconForLabel(center, entities) });
            children.forEach((child, i) => {
                const id = `child-${i}`;
                nodes.push({ id, label: child, type: 'handcrafted-node', icon: this.getIconForLabel(child, entities) });
                edges.push({ id: `edge-${i}`, source: 'center', target: id });
            });

        } else if (archetype === 'funnel') {
            // "Leads -> Prospects -> Sales" or natural language
            const steps = this.extractSteps(text);
            const total = steps.length;
            steps.forEach((step, i) => {
                const id = `node-${i}`;
                nodes.push({
                    id,
                    label: step,
                    type: 'handcrafted-funnel',
                    icon: this.getIconForLabel(step, entities),
                    // @ts-ignore
                    index: i,
                    total: total
                });
            });

        } else if (archetype === 'pyramid') {
            // "Base -> Mid -> Top"
            const steps = this.extractSteps(text);
            const total = steps.length;
            steps.forEach((step, i) => {
                const id = `node-${i}`;
                nodes.push({
                    id,
                    label: step,
                    type: 'handcrafted-pyramid',
                    icon: this.getIconForLabel(step, entities),
                    // @ts-ignore
                    index: i,
                    total: total
                });
            });

        } else {
            // Default Process
            const steps = this.extractSteps(text);
            steps.forEach((step, i) => {
                const id = `node-${i}`;
                nodes.push({
                    id,
                    label: step,
                    icon: this.getIconForLabel(step, entities)
                });
                if (i > 0) {
                    edges.push({
                        id: `edge-${i - 1}-${i}`,
                        source: `node-${i - 1}`,
                        target: id,
                    });
                }
            });
        }

        return { nodes, edges, layoutType, archetype };
    }

    private detectArchetype(text: string): 'process' | 'timeline' | 'cycle' | 'comparison' | 'hierarchy' | 'hub' | 'funnel' | 'pyramid' {
        const lower = text.toLowerCase();
        if (lower.includes('vs') || lower.includes('versus') || lower.includes('compare')) return 'comparison';
        if (/\b(?:19|20)\d{2}\b/.test(text)) return 'timeline'; // Simple year detection
        if (text.includes(':') && text.includes(',')) return 'hub'; // "Topic: A, B, C"
        if (lower.includes('cycle') || lower.includes('loop') || lower.includes('repeat')) return 'cycle';
        if (lower.includes('funnel') || lower.includes('filter') || lower.includes('convert')) return 'funnel';
        if (lower.includes('pyramid') || lower.includes('hierarchy') || lower.includes('level')) return 'pyramid';
        return 'process';
    }

    private mapArchetypeToLayout(archetype: string): string {
        switch (archetype) {
            case 'cycle': return 'radial';
            case 'hub': return 'radial';
            case 'timeline': return 'linear';
            case 'comparison': return 'grid';
            case 'funnel': return 'funnel'; // backend passes this through
            case 'pyramid': return 'pyramid'; // backend passes this through
            default: return 'layered';
        }
    }

    private extractSteps(text: string) {
        // Enhanced splitting for natural language
        if (text.includes('->') || text.includes('-->') || text.includes('=>')) {
            return text.split(/(?:->|-->|→|=>|\n)/).map(s => s.trim()).filter(s => s.length > 0);
        }

        // Try splitting by commas if it looks like a list "A, B, then C"
        if (text.includes(',')) {
            return text.split(/,|then|and finally|moving to|starting from/).map(s => s.trim()).filter(s => s.length > 3); // filter tiny noise
        }

        return text.split(/\n/).map(s => s.trim()).filter(s => s.length > 0);
    }

    private extractEntities(doc: any): string[] {
        // Extract nouns as potential icon keys
        return doc.tokens().filter((t: any) => t.out('os').includes('NN')).out('array');
    }

    private getIconForLabel(label: string, entities: string[]) {
        if (!label) return undefined;
        const lower = label.toLowerCase();
        // Simple heuristic map (would be a real DB or AI in prod)
        if (lower.includes('user') || lower.includes('client')) return 'User';
        if (lower.includes('db') || lower.includes('data')) return 'Database';
        if (lower.includes('mail') || lower.includes('message')) return 'Mail';
        if (lower.includes('cloud') || lower.includes('server')) return 'Cloud';
        if (lower.includes('code') || lower.includes('dev')) return 'Code';
        if (lower.includes('test') || lower.includes('check')) return 'CheckCircle';
        if (lower.includes('plan') || lower.includes('idea')) return 'Lightbulb';
        if (lower.includes('money') || lower.includes('cost')) return 'DollarSign';
        if (lower.includes('time') || lower.includes('date')) return 'Clock';
        return undefined;
    }

    private processAiResult(json: any) {
        const archetype = json.archetype || 'process';
        const layoutType = this.mapArchetypeToLayout(archetype);

        const nodes = (json.nodes || []).map((n: any, i: number) => ({
            id: n.id || `node-${i}`,
            label: n.label,
            icon: n.icon, // format?
            type: `handcrafted-${archetype}`,
            index: i,
            total: json.nodes.length
        }));

        const edges = (json.edges || []).map((e: any, i: number) => ({
            id: `edge-${i}`,
            source: e.source,
            target: e.target
        }));

        return { nodes, edges, layoutType, archetype };
    }

    private extractHub(text: string) {
        const [center, rest] = text.split(':');
        const children = rest.split(',').map(s => s.trim()).filter(s => s.length > 0);
        return { center: center.trim(), children };
    }
}
