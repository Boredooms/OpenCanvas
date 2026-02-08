import { Button } from '@/components/ui/button';
import { ExportService } from '@/services/export-service';
import { useReactFlow } from 'reactflow';

export function ExportControls() {
    const { getNodes, getEdges } = useReactFlow();

    const handleExport = async (format: 'svg' | 'png') => {
        const nodes = getNodes();
        const edges = getEdges();

        const svgString = await ExportService.generateSvg(nodes, edges, {
            format,
            scale: 2,
            theme: 'dark' // Force dark for "Premium" look
        });

        ExportService.downloadBlob(svgString, `diagram.${format}`, format);
    };

    return (
        <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleExport('svg')}>
                Export SVG
            </Button>
            {/* PNG export would involve converting SVG to Canvas first, simplified for MVP */}
            <Button variant="outline" size="sm" onClick={() => handleExport('svg')} disabled>
                Export PNG
            </Button>
        </div>
    );
}
