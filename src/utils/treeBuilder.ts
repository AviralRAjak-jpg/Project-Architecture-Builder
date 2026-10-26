import { FileTreeNode, GeneratedFile } from '../types/project';

export interface ProjectStats {
  totalFiles: number;
  totalFolders: number;
  totalLines: number;
  totalBytes: number;
  extensions: Record<string, number>;
}

export function buildFileTree(files: GeneratedFile[]): FileTreeNode {
  const root: FileTreeNode = {
    id: 'root',
    name: 'root',
    path: '',
    type: 'folder',
    children: [],
  };

  for (const file of files) {
    const normalizedPath = file.path.replace(/\\/g, '/').replace(/^\//, '');
    const parts = normalizedPath.split('/');
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      const currentPath = parts.slice(0, i + 1).join('/');

      if (!current.children) {
        current.children = [];
      }

      let existingNode = current.children.find((c) => c.name === part);

      if (!existingNode) {
        existingNode = {
          id: currentPath,
          name: part,
          path: currentPath,
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : [],
          fileData: isFile ? file : undefined,
          size: isFile ? new Blob([file.content]).size : undefined,
        };
        current.children.push(existingNode);
      }

      if (!isFile) {
        current = existingNode;
      }
    }
  }

  // Sort: folders first alphabetically, then files alphabetically
  function sortNodes(node: FileTreeNode) {
    if (node.children) {
      node.children.sort((a, b) => {
        if (a.type === b.type) {
          return a.name.localeCompare(b.name);
        }
        return a.type === 'folder' ? -1 : 1;
      });
      node.children.forEach(sortNodes);
    }
  }

  sortNodes(root);
  return root;
}

export function calculateProjectStats(files: GeneratedFile[]): ProjectStats {
  let totalLines = 0;
  let totalBytes = 0;
  const folders = new Set<string>();
  const extensions: Record<string, number> = {};

  for (const file of files) {
    const lines = file.content.split('\n').length;
    totalLines += lines;
    totalBytes += new Blob([file.content]).size;

    const parts = file.path.replace(/\\/g, '/').split('/');
    parts.pop();
    let currentFolder = '';
    for (const part of parts) {
      currentFolder = currentFolder ? `${currentFolder}/${part}` : part;
      folders.add(currentFolder);
    }

    const match = file.path.match(/\.([a-zA-Z0-9]+)$/);
    const ext = match ? match[1].toLowerCase() : 'other';
    extensions[ext] = (extensions[ext] || 0) + 1;
  }

  return {
    totalFiles: files.length,
    totalFolders: folders.size,
    totalLines,
    totalBytes,
    extensions,
  };
}

export function getFileIconInfo(fileName: string): { icon: string; color: string; bg: string } {
  const lower = fileName.toLowerCase();

  if (lower === 'dockerfile' || lower.startsWith('docker-compose') || lower.endsWith('.dockerfile')) {
    return { icon: 'Container', color: 'text-sky-400', bg: 'bg-sky-500/10' };
  }
  if (lower.endsWith('.ts') || lower.endsWith('.tsx')) {
    return { icon: 'FileCode2', color: 'text-blue-400', bg: 'bg-blue-500/10' };
  }
  if (lower.endsWith('.js') || lower.endsWith('.jsx') || lower.endsWith('.mjs')) {
    return { icon: 'FileCode', color: 'text-amber-400', bg: 'bg-amber-500/10' };
  }
  if (lower.endsWith('.py')) {
    return { icon: 'FileTerminal', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
  }
  if (lower.endsWith('.go')) {
    return { icon: 'FileCode', color: 'text-cyan-400', bg: 'bg-cyan-500/10' };
  }
  if (lower.endsWith('.rs')) {
    return { icon: 'FileCode', color: 'text-orange-400', bg: 'bg-orange-500/10' };
  }
  if (lower.endsWith('.json') || lower.endsWith('.jsonc')) {
    return { icon: 'FileJson', color: 'text-amber-300', bg: 'bg-amber-400/10' };
  }
  if (lower.endsWith('.yml') || lower.endsWith('.yaml')) {
    return { icon: 'FileCog', color: 'text-rose-400', bg: 'bg-rose-500/10' };
  }
  if (lower.endsWith('.md') || lower.endsWith('.txt')) {
    return { icon: 'FileText', color: 'text-slate-300', bg: 'bg-slate-500/10' };
  }
  if (lower.endsWith('.css') || lower.endsWith('.scss') || lower.endsWith('.sass')) {
    return { icon: 'FileCode', color: 'text-pink-400', bg: 'bg-pink-500/10' };
  }
  if (lower.endsWith('.html') || lower.endsWith('.htm')) {
    return { icon: 'FileCode', color: 'text-orange-400', bg: 'bg-orange-500/10' };
  }
  if (lower.endsWith('.sql') || lower.endsWith('.prisma')) {
    return { icon: 'Database', color: 'text-indigo-400', bg: 'bg-indigo-500/10' };
  }
  if (lower.endsWith('.sh') || lower.endsWith('.ps1') || lower.endsWith('.bat')) {
    return { icon: 'Terminal', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
  }
  if (lower.startsWith('.env') || lower === '.gitignore') {
    return { icon: 'Sliders', color: 'text-violet-400', bg: 'bg-violet-500/10' };
  }

  return { icon: 'File', color: 'text-slate-400', bg: 'bg-slate-500/10' };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
