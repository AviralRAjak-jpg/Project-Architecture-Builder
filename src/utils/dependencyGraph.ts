import { GeneratedFile } from '../types/project';

export interface GraphNode {
  id: string; // e.g., "src/components/Header.tsx"
  name: string; // e.g., "Header.tsx"
  path: string;
  folder: string; // e.g., "src/components" or "root"
  extension: string;
  category: 'component' | 'route' | 'config' | 'style' | 'database' | 'service' | 'test' | 'other';
  lineCount: number;
  sizeBytes: number;
  inDegree: number;
  outDegree: number;
  // D3 simulation fields
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  type: 'import' | 'relative' | 'config_ref' | 'folder_sibling';
  strength?: number;
}

export interface DependencyGraphData {
  nodes: GraphNode[];
  links: GraphLink[];
  categories: {
    category: string;
    count: number;
    color: string;
  }[];
}

// Category palette for nodes in modern glass aesthetics
export const CATEGORY_COLORS: Record<string, { fill: string; stroke: string; glow: string; text: string }> = {
  component: { fill: '#38bdf8', stroke: '#0284c7', glow: 'rgba(56, 189, 248, 0.4)', text: '#bae6fd' }, // Cyan
  route: { fill: '#a855f7', stroke: '#7e22ce', glow: 'rgba(168, 85, 247, 0.4)', text: '#e9d5ff' }, // Purple
  service: { fill: '#10b981', stroke: '#047857', glow: 'rgba(16, 185, 129, 0.4)', text: '#a7f3d0' }, // Emerald
  database: { fill: '#f59e0b', stroke: '#b45309', glow: 'rgba(245, 158, 11, 0.4)', text: '#fde68a' }, // Amber
  config: { fill: '#64748b', stroke: '#334155', glow: 'rgba(100, 116, 139, 0.4)', text: '#cbd5e1' }, // Slate
  style: { fill: '#ec4899', stroke: '#be185d', glow: 'rgba(236, 72, 153, 0.4)', text: '#fbcfe8' }, // Pink
  test: { fill: '#06b6d4', stroke: '#0891b2', glow: 'rgba(6, 182, 212, 0.4)', text: '#cffafe' }, // Cyan-600
  other: { fill: '#6366f1', stroke: '#4338ca', glow: 'rgba(99, 102, 241, 0.4)', text: '#c7d2fe' }, // Indigo
};

export function classifyFile(path: string): GraphNode['category'] {
  const p = path.toLowerCase();
  const ext = p.split('.').pop() || '';

  if (p.includes('.test.') || p.includes('.spec.') || p.includes('__tests__') || p.includes('/tests/')) {
    return 'test';
  }
  if (
    p.includes('schema') ||
    p.includes('prisma') ||
    p.includes('migration') ||
    p.includes('/db') ||
    p.includes('model') ||
    p.includes('repository') ||
    p.includes('entities')
  ) {
    return 'database';
  }
  if (
    p.includes('routes') ||
    p.includes('controller') ||
    p.includes('api/') ||
    p.includes('app/api') ||
    p.includes('pages/api') ||
    p.includes('endpoints')
  ) {
    return 'route';
  }
  if (
    p.includes('component') ||
    p.includes('/ui/') ||
    p.includes('/views/') ||
    p.endsWith('.tsx') ||
    p.endsWith('.jsx') ||
    p.endsWith('.vue') ||
    p.endsWith('.svelte')
  ) {
    return 'component';
  }
  if (
    p.includes('service') ||
    p.includes('lib/') ||
    p.includes('utils/') ||
    p.includes('helpers/') ||
    p.includes('middleware') ||
    p.includes('hooks/')
  ) {
    return 'service';
  }
  if (
    p.endsWith('.css') ||
    p.endsWith('.scss') ||
    p.endsWith('.sass') ||
    p.endsWith('.less') ||
    p.includes('tailwind')
  ) {
    return 'style';
  }
  if (
    p.includes('config') ||
    p.endsWith('.json') ||
    p.endsWith('.yaml') ||
    p.endsWith('.yml') ||
    p.endsWith('.toml') ||
    p.startsWith('.') ||
    p.includes('docker') ||
    p.includes('requirements.txt') ||
    p.includes('gemfile') ||
    p.includes('go.mod') ||
    p.includes('cargo.toml') ||
    p.includes('package.json')
  ) {
    return 'config';
  }

  return 'other';
}

/**
 * Parses files content to identify explicit JS/TS/Python/Go imports,
 * relative directory dependencies, and configuration links.
 */
export function extractDependencies(files: GeneratedFile[]): DependencyGraphData {
  const filePaths = new Set(files.map((f) => f.path.replace(/\\/g, '/')));
  const nodesMap = new Map<string, GraphNode>();

  files.forEach((file) => {
    const normalized = file.path.replace(/\\/g, '/');
    const parts = normalized.split('/');
    const fileName = parts.pop() || normalized;
    const folder = parts.join('/') || 'root';
    const ext = fileName.includes('.') ? fileName.split('.').pop() || '' : '';
    const lineCount = file.content ? file.content.split('\n').length : 1;
    const sizeBytes = file.content ? new Blob([file.content]).size : 0;

    nodesMap.set(normalized, {
      id: normalized,
      name: fileName,
      path: normalized,
      folder,
      extension: ext,
      category: classifyFile(normalized),
      lineCount,
      sizeBytes,
      inDegree: 0,
      outDegree: 0,
    });
  });

  const links: GraphLink[] = [];
  const linkKeySet = new Set<string>();

  function addLink(source: string, target: string, type: GraphLink['type']) {
    if (source === target) return;
    if (!nodesMap.has(source) || !nodesMap.has(target)) return;
    const key = `${source}->${target}`;
    if (linkKeySet.has(key)) return;
    linkKeySet.add(key);

    links.push({ source, target, type });
    const sNode = nodesMap.get(source);
    const tNode = nodesMap.get(target);
    if (sNode) sNode.outDegree += 1;
    if (tNode) tNode.inDegree += 1;
  }

  // 1. Scan code content for imports
  files.forEach((file) => {
    const sourcePath = file.path.replace(/\\/g, '/');
    const content = file.content || '';
    const sourceDirParts = sourcePath.split('/');
    sourceDirParts.pop(); // current directory

    // Regex for JS/TS import: import ... from './...' or '@/...'
    const importRegex = /(?:import\s+(?:[\s\S]*?from\s+)?|require\(\s*)['"]([^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(content)) !== null) {
      const rawImport = match[1];

      // Relative imports: ./ or ../
      if (rawImport.startsWith('.')) {
        const importSegments = rawImport.split('/');
        const resolved = [...sourceDirParts];

        for (const seg of importSegments) {
          if (seg === '.') continue;
          if (seg === '..') {
            resolved.pop();
          } else {
            resolved.push(seg);
          }
        }

        const candidateBasePath = resolved.join('/');
        // Try extension matches
        const candidateExts = ['', '.ts', '.tsx', '.js', '.jsx', '.d.ts', '.css', '.json', '/index.ts', '/index.tsx', '/index.js'];
        for (const ext of candidateExts) {
          const testPath = `${candidateBasePath}${ext}`;
          if (nodesMap.has(testPath)) {
            addLink(sourcePath, testPath, 'import');
            break;
          }
        }
      } else if (rawImport.startsWith('@/')) {
        // Alias imports: @/components/Header -> src/components/Header or components/Header
        const stripped = rawImport.replace(/^@\//, '');
        const candidatePrefixes = ['', 'src/', 'app/'];
        const candidateExts = ['', '.ts', '.tsx', '.js', '.jsx', '.json'];

        for (const prefix of candidatePrefixes) {
          for (const ext of candidateExts) {
            const testPath = `${prefix}${stripped}${ext}`;
            if (nodesMap.has(testPath)) {
              addLink(sourcePath, testPath, 'import');
              break;
            }
          }
        }
      }
    }

    // Python imports: from app.routes import ..., import app.services
    if (sourcePath.endsWith('.py')) {
      const pyRegex = /(?:from|import)\s+([a-zA-Z0-9_\.]+)/g;
      let pyMatch;
      while ((pyMatch = pyRegex.exec(content)) !== null) {
        const modPath = pyMatch[1].replace(/\./g, '/') + '.py';
        if (nodesMap.has(modPath)) {
          addLink(sourcePath, modPath, 'import');
        } else {
          // Also try app/ prefix or subfolder
          const candidate = `app/${modPath}`;
          if (nodesMap.has(candidate)) {
            addLink(sourcePath, candidate, 'import');
          }
        }
      }
    }

    // Docker / Config references: e.g. Dockerfile copies package.json or requirements.txt
    if (sourcePath.toLowerCase().includes('docker')) {
      ['package.json', 'requirements.txt', 'go.mod', 'Cargo.toml', '.env.example'].forEach((cfg) => {
        if (nodesMap.has(cfg)) {
          addLink(sourcePath, cfg, 'config_ref');
        }
      });
    }

    // Environment and schema connections
    if (sourcePath.includes('schema.prisma') || sourcePath.includes('schema.ts')) {
      ['lib/db.ts', 'src/db.ts', 'src/lib/db.ts', '.env.example'].forEach((dep) => {
        if (nodesMap.has(dep)) {
          addLink(dep, sourcePath, 'config_ref');
        }
      });
    }
  });

  // 2. Add structural cohesion links if graph is sparse (connect files in the same subfolder)
  // This guarantees an informative, clusterable network visualization even for non-JS files
  const folderGroups = new Map<string, string[]>();
  nodesMap.forEach((node) => {
    if (!folderGroups.has(node.folder)) {
      folderGroups.set(node.folder, []);
    }
    folderGroups.get(node.folder)!.push(node.id);
  });

  folderGroups.forEach((members, folder) => {
    if (folder === 'root') return;
    if (members.length > 1) {
      // Connect each member to a representative central member in that folder
      const lead = members[0];
      for (let i = 1; i < members.length; i++) {
        // Only add if not already strongly linked
        if (!linkKeySet.has(`${members[i]}->${lead}`) && !linkKeySet.has(`${lead}->${members[i]}`)) {
          addLink(members[i], lead, 'folder_sibling');
        }
      }
    }
  });

  const nodes = Array.from(nodesMap.values());

  // Tally category statistics
  const catCounts: Record<string, number> = {};
  nodes.forEach((n) => {
    catCounts[n.category] = (catCounts[n.category] || 0) + 1;
  });

  const categories = Object.keys(catCounts).map((cat) => ({
    category: cat,
    count: catCounts[cat],
    color: CATEGORY_COLORS[cat]?.fill || '#94a3b8',
  }));

  return { nodes, links, categories };
}
