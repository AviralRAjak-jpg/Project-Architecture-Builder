import React, { useState, useMemo } from 'react';
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  Download,
  Laptop,
  Search,
  Plus,
  Trash2,
  Edit3,
  Save,
  FileCode2,
  FolderTree,
  Play,
  Network,
  Code2,
} from 'lucide-react';
import { GeneratedFile, ProjectScaffold, FileTreeNode } from '../types/project';
import { buildFileTree, calculateProjectStats, getFileIconInfo, formatBytes } from '../utils/treeBuilder';
import { ArchitectureGraph } from './ArchitectureGraph';

interface ProjectViewerProps {
  project: ProjectScaffold;
  onUpdateFile: (path: string, newContent: string) => void;
  onAddFile: (path: string, content: string) => void;
  onDeleteFile: (path: string) => void;
  onOpenBuildModal: () => void;
  onQuickZipDownload: () => void;
  onOpenNewProject: () => void;
}

export const ProjectViewer: React.FC<ProjectViewerProps> = ({
  project,
  onUpdateFile,
  onAddFile,
  onDeleteFile,
  onOpenBuildModal,
  onQuickZipDownload,
  onOpenNewProject,
}) => {
  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    project.files[0]?.path || ''
  );
  const [activeTab, setActiveTab] = useState<'editor' | 'graph'>('editor');
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    '': true,
    'src': true,
    'app': true,
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedContent, setEditedContent] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);
  const [isAddingFile, setIsAddingFile] = useState<boolean>(false);
  const [newFilePath, setNewFilePath] = useState<string>('');

  // Selected file object
  const selectedFile = useMemo(() => {
    return project.files.find((f) => f.path === selectedFilePath) || project.files[0];
  }, [project.files, selectedFilePath]);

  // When selected file changes, reset edit state
  React.useEffect(() => {
    if (selectedFile) {
      setEditedContent(selectedFile.content);
      setIsEditing(false);
    }
  }, [selectedFile?.path]);

  // Stats calculation
  const stats = useMemo(() => {
    return calculateProjectStats(project.files);
  }, [project.files]);

  // Filtered files for search
  const filteredFiles = useMemo(() => {
    if (!searchQuery.trim()) return project.files;
    const q = searchQuery.toLowerCase();
    return project.files.filter(
      (f) =>
        f.path.toLowerCase().includes(q) ||
        f.content.toLowerCase().includes(q) ||
        (f.description && f.description.toLowerCase().includes(q))
    );
  }, [project.files, searchQuery]);

  // File tree structure
  const fileTree = useMemo(() => {
    return buildFileTree(filteredFiles);
  }, [filteredFiles]);

  const toggleFolder = (folderPath: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderPath]: !prev[folderPath],
    }));
  };

  const handleCopyCode = () => {
    if (!selectedFile) return;
    navigator.clipboard.writeText(isEditing ? editedContent : selectedFile.content);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSaveEdit = () => {
    if (!selectedFile) return;
    onUpdateFile(selectedFile.path, editedContent);
    setIsEditing(false);
  };

  const handleCreateNewFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFilePath.trim()) return;
    const cleanPath = newFilePath.trim().replace(/^\//, '');
    onAddFile(cleanPath, `// Created in Architecture Builder\n`);
    setSelectedFilePath(cleanPath);
    setNewFilePath('');
    setIsAddingFile(false);
  };

  const handleCopyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCommand(cmd);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  // Render tree node recursively
  const renderTreeNode = (node: FileTreeNode, depth = 0) => {
    if (node.id === 'root') {
      return (
        <div className="space-y-0.5">
          {node.children?.map((child) => renderTreeNode(child, depth))}
        </div>
      );
    }

    const isFolder = node.type === 'folder';
    const isExpanded = isFolder ? !!expandedFolders[node.path] : false;
    const isSelected = !isFolder && selectedFilePath === node.path;
    const iconInfo = !isFolder ? getFileIconInfo(node.name) : null;

    return (
      <div key={node.id} className="select-none text-xs">
        <div
          onClick={() => {
            if (isFolder) {
              toggleFolder(node.path);
            } else {
              setSelectedFilePath(node.path);
            }
          }}
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
          className={`flex items-center justify-between py-1.5 pr-2 rounded-xl cursor-pointer transition-all group ${
            isSelected
              ? 'bg-cyan-500/20 text-cyan-200 font-semibold border border-cyan-400/40 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
              : 'text-slate-300 hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            {isFolder ? (
              <>
                <span className="text-slate-400 group-hover:text-slate-200">
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </span>
                {isExpanded ? (
                  <FolderOpen className="h-4 w-4 text-amber-400 shrink-0" />
                ) : (
                  <Folder className="h-4 w-4 text-amber-400 shrink-0" />
                )}
                <span className="truncate font-semibold text-slate-200">{node.name}</span>
              </>
            ) : (
              <>
                <span className="w-3.5 shrink-0" />
                <span className={`shrink-0 ${iconInfo?.color || 'text-cyan-400'}`}>
                  <FileCode2 className="h-3.5 w-3.5" />
                </span>
                <span className="truncate">{node.name}</span>
              </>
            )}
          </div>

          {!isFolder && (
            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Delete ${node.name}?`)) {
                    onDeleteFile(node.path);
                  }
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Delete file"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {isFolder && isExpanded && node.children && (
          <div>
            {node.children.map((child) => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-5 px-3 sm:px-6 space-y-5">
      {/* Project Overview Glass Banner */}
      <div className="glass-card rounded-2xl p-5 sm:p-7 relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="rounded-full bg-cyan-500/15 border border-cyan-400/30 px-3 py-0.5 text-xs font-semibold text-cyan-300 backdrop-blur-md shadow-sm">
                {project.architecturePattern || 'Custom Architecture'}
              </span>
              <span className="rounded-full bg-slate-900/60 border border-white/10 px-3 py-0.5 text-xs font-mono text-slate-300 backdrop-blur-md">
                📁 {project.projectName}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {project.projectTitle || project.projectName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-3xl leading-relaxed">
              {project.summary}
            </p>

            {/* Tech stack badges */}
            <div className="mt-3.5 flex flex-wrap gap-1.5 items-center">
              <span className="text-[11px] text-slate-400 font-semibold mr-1">Tech Stack:</span>
              {project.techStack?.map((tech, idx) => (
                <span
                  key={idx}
                  className="rounded-lg bg-slate-900/60 border border-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-md shadow-sm"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Metrics & CTA Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3.5 shrink-0">
            <div className="flex items-center gap-4 bg-slate-950/60 border border-white/10 px-4 py-2.5 rounded-2xl text-xs text-slate-300 backdrop-blur-xl shadow-lg">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Files</span>
                <span className="font-extrabold text-slate-100 text-sm font-mono">{stats.totalFiles}</span>
              </div>
              <div className="h-6 w-px bg-white/10" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Folders</span>
                <span className="font-extrabold text-slate-100 text-sm font-mono">{stats.totalFolders}</span>
              </div>
              <div className="h-6 w-px bg-white/10" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Lines</span>
                <span className="font-extrabold text-cyan-400 text-sm font-mono">{stats.totalLines.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                onClick={onOpenBuildModal}
                className="glass-btn-primary flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer active:scale-95"
              >
                <Laptop className="h-4 w-4" />
                <span>Build onto Laptop</span>
              </button>

              <button
                onClick={onQuickZipDownload}
                className="glass-btn-secondary flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                title="Download entire project as ZIP file"
              >
                <Download className="h-4 w-4" />
                <span>Download .ZIP</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick start commands bar */}
        {project.quickStartCommands && project.quickStartCommands.length > 0 && (
          <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center gap-2.5 text-xs">
            <span className="text-slate-400 font-semibold shrink-0 flex items-center gap-1.5">
              <Play className="h-3.5 w-3.5 text-emerald-400" />
              <span>Quick Start Commands:</span>
            </span>
            <div className="flex flex-wrap items-center gap-2 font-mono">
              {project.quickStartCommands.map((cmd, i) => (
                <button
                  key={i}
                  onClick={() => handleCopyCommand(cmd)}
                  className="rounded-lg bg-slate-950/70 border border-white/10 px-2.5 py-1 text-[11px] text-slate-300 hover:border-cyan-400/40 hover:text-white hover:bg-slate-900/80 transition-all flex items-center gap-1.5 backdrop-blur-md shadow-sm"
                  title="Click to copy command"
                >
                  <span>$ {cmd}</span>
                  {copiedCommand === cmd ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-2.5 w-2.5 text-slate-500" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Studio View Mode Selector Tabs: Code Explorer vs D3 Dependency Graph */}
      <div className="flex items-center justify-between">
        <div className="flex items-center p-1 rounded-xl bg-slate-950/60 border border-white/10 backdrop-blur-xl">
          <button
            onClick={() => setActiveTab('editor')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'editor'
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/30 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Code & Directory Explorer</span>
          </button>

          <button
            onClick={() => setActiveTab('graph')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'graph'
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/30 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Network className="h-3.5 w-3.5" />
            <span>Dependency Network (D3 Graph)</span>
          </button>
        </div>

        <div className="text-xs text-slate-400 hidden sm:block">
          {activeTab === 'graph' ? 'Force-directed simulation of imports & modules' : 'Inspect and edit generated starter boilerplate'}
        </div>
      </div>

      {/* VIEW TAB 1: D3 FORCE DIRECTED DEPENDENCY GRAPH */}
      {activeTab === 'graph' && (
        <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
          <ArchitectureGraph
            files={project.files}
            selectedFilePath={selectedFilePath}
            onSelectFile={(path) => {
              setSelectedFilePath(path);
              setActiveTab('editor');
            }}
          />
        </div>
      )}

      {/* VIEW TAB 2: CODE EXPLORER & EDITOR */}
      {activeTab === 'editor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start animate-in fade-in zoom-in-95 duration-200">
          {/* Left Column: File Explorer (4 cols) */}
          <div className="lg:col-span-4 glass-card rounded-2xl overflow-hidden flex flex-col h-[650px]">
            {/* File Explorer Header */}
            <div className="p-3 border-b border-white/10 bg-slate-900/60 backdrop-blur-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderTree className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200">Files & Structure</span>
                <span className="text-[10px] bg-slate-800/80 px-2 py-0.5 rounded-full text-cyan-300 font-mono border border-cyan-500/20">
                  {project.files.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsAddingFile(!isAddingFile)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                  title="Add new file to architecture"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const allExpanded: Record<string, boolean> = {};
                    project.files.forEach((f) => {
                      const parts = f.path.split('/');
                      parts.pop();
                      let cur = '';
                      parts.forEach((p) => {
                        cur = cur ? `${cur}/${p}` : p;
                        allExpanded[cur] = true;
                      });
                    });
                    setExpandedFolders(allExpanded);
                  }}
                  className="text-[11px] text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded-lg hover:bg-white/5 transition-colors font-medium"
                  title="Expand all folders"
                >
                  Expand
                </button>
              </div>
            </div>

            {/* Add file inline form */}
            {isAddingFile && (
              <form onSubmit={handleCreateNewFile} className="p-2 border-b border-white/10 bg-slate-950/90 flex gap-1.5">
                <input
                  type="text"
                  value={newFilePath}
                  onChange={(e) => setNewFilePath(e.target.value)}
                  placeholder="e.g. src/utils/helpers.ts"
                  autoFocus
                  className="flex-1 rounded-lg border border-white/15 bg-slate-900/90 px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 font-mono"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-cyan-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-cyan-500"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingFile(false)}
                  className="rounded-lg bg-slate-800 px-2 py-1 text-xs text-slate-400 hover:text-slate-200"
                >
                  ✕
                </button>
              </form>
            )}

            {/* Search bar */}
            <div className="p-2.5 border-b border-white/10 bg-slate-950/40">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter files or code..."
                  className="w-full rounded-xl border border-white/10 bg-slate-950/70 pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 backdrop-blur-md"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2 text-xs text-slate-500 hover:text-slate-300"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Tree Scroll Area */}
            <div className="flex-1 p-2.5 overflow-y-auto overflow-x-hidden space-y-0.5 custom-scrollbar">
              {renderTreeNode(fileTree)}
            </div>
          </div>

          {/* Right Column: Code Previewer & Editor (8 cols) */}
          <div className="lg:col-span-8 glass-card rounded-2xl overflow-hidden flex flex-col h-[650px]">
            {/* Editor Header Bar */}
            <div className="p-3 border-b border-white/10 bg-slate-900/60 backdrop-blur-xl flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <span className="shrink-0 text-cyan-400">
                  <FileCode2 className="h-4 w-4" />
                </span>
                <span className="font-mono text-xs font-bold text-slate-200 truncate">
                  {selectedFile?.path || 'No file selected'}
                </span>
                {selectedFile?.description && (
                  <span className="hidden sm:inline text-[11px] text-slate-400 truncate max-w-xs">
                    — {selectedFile.description}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleSaveEdit}
                      className="flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 text-xs font-semibold shadow-md transition-colors"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={() => {
                        if (selectedFile) setEditedContent(selectedFile.content);
                        setIsEditing(false);
                      }}
                      className="rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1 text-xs font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/60 hover:bg-white/10 text-slate-200 px-3 py-1 text-xs font-medium transition-all"
                    title="Edit this file directly"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-slate-400" />
                    <span>Edit</span>
                  </button>
                )}

                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/60 hover:bg-white/10 text-slate-200 px-3 py-1 text-xs font-medium transition-all"
                  title="Copy file contents"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-400" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Editor Body */}
            <div className="flex-1 relative overflow-hidden bg-slate-950/80 font-mono text-xs sm:text-sm">
              {selectedFile ? (
                isEditing ? (
                  <textarea
                    value={editedContent}
                    onChange={(e) => setEditedContent(e.target.value)}
                    className="w-full h-full p-4 bg-slate-950 text-slate-100 font-mono focus:outline-none resize-none leading-relaxed selection:bg-cyan-500/30 selection:text-cyan-200"
                    spellCheck={false}
                  />
                ) : (
                  <div className="h-full overflow-auto p-4 leading-relaxed text-slate-300 custom-scrollbar">
                    <pre className="font-mono text-xs whitespace-pre-wrap selection:bg-cyan-500/30 selection:text-cyan-200">
                      <code>{selectedFile.content}</code>
                    </pre>
                  </div>
                )
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500">
                  <span>Select a file from the explorer or dependency graph to view starter code.</span>
                </div>
              )}
            </div>

            {/* Editor Footer / Info */}
            <div className="p-2.5 px-4 border-t border-white/10 bg-slate-900/60 backdrop-blur-xl flex items-center justify-between text-[11px] text-slate-400">
              <div className="flex items-center gap-3">
                <span className="font-mono">{selectedFile ? `${selectedFile.content.split('\n').length} lines` : '0 lines'}</span>
                <span>•</span>
                <span className="font-mono">{selectedFile ? formatBytes(new Blob([selectedFile.content]).size) : '0 B'}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('graph')}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium transition-colors"
                >
                  <Network className="h-3 w-3" />
                  <span>View in Dependency Graph →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
