import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCw,
  Search,
  Filter,
  Eye,
  FileCode2,
  Layers,
  Sparkles,
  ArrowUpRight,
  Info,
  Sliders,
} from 'lucide-react';
import { GeneratedFile } from '../types/project';
import {
  extractDependencies,
  GraphNode,
  GraphLink,
  CATEGORY_COLORS,
} from '../utils/dependencyGraph';

interface ArchitectureGraphProps {
  files: GeneratedFile[];
  selectedFilePath?: string;
  onSelectFile: (path: string) => void;
  className?: string;
}

export const ArchitectureGraph: React.FC<ArchitectureGraphProps> = ({
  files,
  selectedFilePath,
  onSelectFile,
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [layoutCharge, setLayoutCharge] = useState<number>(-240);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Compute graph data
  const graphData = useMemo(() => {
    return extractDependencies(files);
  }, [files]);

  // Filter nodes according to category & search
  const visibleData = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const matchingNodeIds = new Set<string>();

    graphData.nodes.forEach((n) => {
      const matchesCat = activeCategoryFilter === 'all' || n.category === activeCategoryFilter;
      const matchesSearch = !q || n.path.toLowerCase().includes(q) || n.name.toLowerCase().includes(q);
      if (matchesCat && matchesSearch) {
        matchingNodeIds.add(n.id);
      }
    });

    const filteredNodes = graphData.nodes.filter((n) => matchingNodeIds.has(n.id));
    const filteredLinks = graphData.links.filter((l) => {
      const s = typeof l.source === 'object' ? (l.source as any).id : l.source;
      const t = typeof l.target === 'object' ? (l.target as any).id : l.target;
      return matchingNodeIds.has(s) && matchingNodeIds.has(t);
    });

    return { nodes: filteredNodes, links: filteredLinks };
  }, [graphData, activeCategoryFilter, searchQuery]);

  // Render / Update D3 Force Simulation
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 550;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Defs for sleek glowing gradients and arrow markers
    const defs = svg.append('defs');

    // Arrow marker for dependency direction
    defs
      .append('marker')
      .attr('id', 'graph-arrow')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L8,0L0,4')
      .attr('fill', '#64748b')
      .attr('opacity', 0.6);

    defs
      .append('marker')
      .attr('id', 'graph-arrow-active')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)
      .attr('refY', 0)
      .attr('markerWidth', 7)
      .attr('markerHeight', 7)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L8,0L0,4')
      .attr('fill', '#38bdf8')
      .attr('opacity', 0.9);

    // Subtle drop shadow filter for glass nodes
    const filter = defs.append('filter').attr('id', 'node-glow').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    filter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Root Group with Zoom Support
    const g = svg.append('g').attr('class', 'graph-root');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
        setZoomLevel(event.transform.k);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Simulation Setup
    // Deep clone data to allow d3 mutation
    const nodes: GraphNode[] = visibleData.nodes.map((d) => ({ ...d }));
    const links: GraphLink[] = visibleData.links.map((d) => ({ ...d }));

    const simulation = d3
      .forceSimulation<GraphNode>(nodes)
      .force(
        'link',
        d3
          .forceLink<GraphNode, GraphLink>(links)
          .id((d) => d.id)
          .distance((d) => (d.type === 'import' ? 70 : 100))
          .strength(0.6)
      )
      .force('charge', d3.forceManyBody().strength(layoutCharge))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => Math.sqrt(d.lineCount || 10) * 1.6 + 18));

    // Links Rendering
    const linkGroup = g.append('g').attr('class', 'links');
    const link = linkGroup
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', (d) => (d.type === 'import' ? 'rgba(148, 163, 184, 0.25)' : 'rgba(71, 85, 105, 0.18)'))
      .attr('stroke-width', (d) => (d.type === 'import' ? 1.5 : 1))
      .attr('stroke-dasharray', (d) => (d.type === 'folder_sibling' ? '3,3' : 'none'))
      .attr('marker-end', (d) => (d.type === 'import' ? 'url(#graph-arrow)' : ''));

    // Nodes Rendering
    const nodeGroup = g.append('g').attr('class', 'nodes');
    const node = nodeGroup
      .selectAll<SVGGElement, GraphNode>('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node-item')
      .style('cursor', 'pointer')
      .call(
        d3
          .drag<SVGGElement, GraphNode>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    // Node outer glass halo
    node
      .append('circle')
      .attr('r', (d) => Math.min(Math.max(Math.sqrt(d.lineCount || 10) * 1.5 + 8, 12), 26))
      .attr('fill', (d) => {
        const c = CATEGORY_COLORS[d.category] || CATEGORY_COLORS.other;
        return c.glow;
      })
      .attr('opacity', (d) => (d.path === selectedFilePath ? 0.9 : 0.25))
      .attr('class', 'node-halo transition-all duration-300');

    // Node core glass circle
    node
      .append('circle')
      .attr('r', (d) => Math.min(Math.max(Math.sqrt(d.lineCount || 10) * 1.2 + 5, 8), 18))
      .attr('fill', (d) => {
        const c = CATEGORY_COLORS[d.category] || CATEGORY_COLORS.other;
        return c.fill;
      })
      .attr('stroke', (d) => {
        if (d.path === selectedFilePath) return '#ffffff';
        const c = CATEGORY_COLORS[d.category] || CATEGORY_COLORS.other;
        return c.stroke;
      })
      .attr('stroke-width', (d) => (d.path === selectedFilePath ? 2.5 : 1.5))
      .attr('filter', (d) => (d.path === selectedFilePath ? 'url(#node-glow)' : 'none'))
      .attr('class', 'node-circle transition-all duration-200');

    // Node label
    if (showLabels) {
      node
        .append('text')
        .text((d) => d.name)
        .attr('x', 0)
        .attr('y', (d) => Math.min(Math.max(Math.sqrt(d.lineCount || 10) * 1.2 + 5, 8), 18) + 12)
        .attr('text-anchor', 'middle')
        .attr('fill', (d) => (d.path === selectedFilePath ? '#ffffff' : '#cbd5e1'))
        .attr('font-size', '10px')
        .attr('font-family', 'monospace')
        .attr('font-weight', (d) => (d.path === selectedFilePath ? '700' : '500'))
        .attr('pointer-events', 'none')
        .attr('class', 'node-label')
        .style('text-shadow', '0 2px 4px rgba(0,0,0,0.9)');
    }

    // Interactions: Hover & Click
    node
      .on('mouseenter', (event, d) => {
        setHoveredNode(d);

        // Highlight connected links
        link
          .attr('stroke', (l: any) => {
            const sId = l.source.id || l.source;
            const tId = l.target.id || l.target;
            if (sId === d.id || tId === d.id) {
              return '#38bdf8';
            }
            return 'rgba(148, 163, 184, 0.1)';
          })
          .attr('stroke-width', (l: any) => {
            const sId = l.source.id || l.source;
            const tId = l.target.id || l.target;
            return sId === d.id || tId === d.id ? 2.5 : 1;
          })
          .attr('marker-end', (l: any) => {
            const sId = l.source.id || l.source;
            const tId = l.target.id || l.target;
            return sId === d.id || tId === d.id ? 'url(#graph-arrow-active)' : 'url(#graph-arrow)';
          });
      })
      .on('mouseleave', () => {
        setHoveredNode(null);

        // Reset links
        link
          .attr('stroke', (d) => (d.type === 'import' ? 'rgba(148, 163, 184, 0.25)' : 'rgba(71, 85, 105, 0.18)'))
          .attr('stroke-width', (d) => (d.type === 'import' ? 1.5 : 1))
          .attr('marker-end', (d) => (d.type === 'import' ? 'url(#graph-arrow)' : ''));
      })
      .on('click', (event, d) => {
        event.stopPropagation();
        onSelectFile(d.path);
      });

    // Tick update
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [visibleData, selectedFilePath, layoutCharge, showLabels, onSelectFile]);

  // Zoom control handlers
  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 1.3);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 0.7);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(350).call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[620px] rounded-2xl border border-white/10 bg-slate-950/70 backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] overflow-hidden flex flex-col ${className}`}
    >
      {/* Top Glass Control Toolbar */}
      <div className="p-3 border-b border-white/10 bg-slate-900/60 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 z-10">
        {/* Title & Stats */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/30 border border-cyan-400/30 text-cyan-300">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-100 tracking-tight">Dependency Network Visualizer</span>
              <span className="text-[10px] rounded-full bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.2 text-cyan-400 font-mono">
                {visibleData.nodes.length} nodes · {visibleData.links.length} edges
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Interactive D3 force-directed view of imports, modules, and architecture couplings
            </p>
          </div>
        </div>

        {/* Search & Category Filter Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search node..."
              className="h-7 rounded-lg border border-white/10 bg-slate-950/60 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 backdrop-blur-md"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1.5 text-xs text-slate-500 hover:text-slate-200"
              >
                ✕
              </button>
            )}
          </div>

          {/* Category Filter Dropdown */}
          <div className="flex items-center gap-1 bg-slate-950/60 border border-white/10 p-0.5 rounded-lg text-xs">
            <button
              onClick={() => setActiveCategoryFilter('all')}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-all ${
                activeCategoryFilter === 'all'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All
            </button>
            {['component', 'route', 'service', 'database', 'config'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategoryFilter(activeCategoryFilter === cat ? 'all' : cat)}
                className={`px-2 py-1 rounded-md text-[11px] font-medium capitalize transition-all ${
                  activeCategoryFilter === cat
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Toggle Labels */}
          <button
            onClick={() => setShowLabels(!showLabels)}
            className={`h-7 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-all ${
              showLabels
                ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                : 'border-white/10 bg-slate-950/60 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle File Name Labels"
          >
            <Eye className="h-3 w-3" />
            <span className="hidden sm:inline">Labels</span>
          </button>
        </div>
      </div>

      {/* Main SVG Visualization Canvas */}
      <div className="relative flex-1 bg-[radial-gradient(ellipse_at_center,_rgba(15,23,42,0.6)_0%,_rgba(2,6,23,0.95)_100%)]">
        {/* Subtle grid pattern for sleek engineering aesthetic */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.15) 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        <svg ref={svgRef} className="w-full h-full select-none" />

        {/* Floating Zoom / Reset HUD (Bottom Right) */}
        <div className="absolute bottom-4 right-4 flex items-center gap-1.5 p-1 rounded-xl border border-white/10 bg-slate-900/80 backdrop-blur-xl shadow-xl z-20">
          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={handleResetZoom}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="Reset View"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <div className="h-4 w-px bg-white/10 mx-0.5" />
          <span className="px-1.5 font-mono text-[10px] text-slate-400">
            {Math.round(zoomLevel * 100)}%
          </span>
        </div>

        {/* Legend Panel (Bottom Left) */}
        <div className="absolute bottom-4 left-4 p-2.5 rounded-xl border border-white/10 bg-slate-900/80 backdrop-blur-xl shadow-xl z-20 hidden md:block max-w-xs">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 mb-1.5">
            <Filter className="h-3 w-3 text-cyan-400" />
            <span>Architecture Layer Legend</span>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
            {Object.entries(CATEGORY_COLORS).map(([cat, colors]) => (
              <div key={cat} className="flex items-center gap-1.5 text-slate-400 capitalize">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: colors.fill, border: `1px solid ${colors.stroke}` }}
                />
                <span className="truncate">{cat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hover / Selection Detail Glass Card (Top Left) */}
        {hoveredNode && (
          <div className="absolute top-4 left-4 p-3.5 rounded-xl border border-cyan-500/30 bg-slate-900/90 backdrop-blur-2xl shadow-2xl z-20 max-w-sm pointer-events-none animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-mono text-xs font-bold text-white truncate">{hoveredNode.name}</span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full capitalize font-medium"
                style={{
                  backgroundColor: `${CATEGORY_COLORS[hoveredNode.category]?.fill}20`,
                  color: CATEGORY_COLORS[hoveredNode.category]?.text,
                  border: `1px solid ${CATEGORY_COLORS[hoveredNode.category]?.stroke}40`,
                }}
              >
                {hoveredNode.category}
              </span>
            </div>

            <p className="font-mono text-[10px] text-slate-400 truncate mb-2">{hoveredNode.path}</p>

            <div className="flex items-center gap-3 pt-2 border-t border-white/10 text-[10px] text-slate-300 font-mono">
              <div>
                <span className="text-slate-500">Lines: </span>
                <span className="font-bold text-slate-200">{hoveredNode.lineCount}</span>
              </div>
              <div>
                <span className="text-slate-500">Imports: </span>
                <span className="font-bold text-cyan-400">{hoveredNode.outDegree}</span>
              </div>
              <div>
                <span className="text-slate-500">Depended on by: </span>
                <span className="font-bold text-indigo-400">{hoveredNode.inDegree}</span>
              </div>
            </div>
            <div className="mt-2 text-[9px] text-cyan-300/80 flex items-center gap-1">
              <span>Click node to inspect code in editor</span>
              <ArrowUpRight className="h-2.5 w-2.5" />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Ticker */}
      <div className="px-4 py-2 border-t border-white/10 bg-slate-900/60 backdrop-blur-xl flex items-center justify-between text-[11px] text-slate-400 z-10">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          <span>
            {selectedFilePath ? (
              <>
                Active focus: <span className="font-mono text-slate-200">{selectedFilePath}</span>
              </>
            ) : (
              'Drag nodes to explore layout • Scroll to zoom • Click node to open file'
            )}
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-3 font-mono text-[10px]">
          <span>Charge: {layoutCharge}</span>
          <span>•</span>
          <span>Simulation: Active</span>
        </div>
      </div>
    </div>
  );
};
