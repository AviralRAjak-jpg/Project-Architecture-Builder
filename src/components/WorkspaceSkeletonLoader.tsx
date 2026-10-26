import React, { useState, useEffect } from 'react';
import {
  Code2,
  Network,
  Sparkles,
  Layers,
  Terminal,
  FileCode2,
  FolderTree,
  Folder,
  ArrowRight,
  ChevronRight,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  Columns,
  X,
} from 'lucide-react';

interface WorkspaceSkeletonLoaderProps {
  pendingTitle?: string;
  pendingPattern?: string;
  onCancel?: () => void;
}

const GENERATION_STAGES = [
  {
    phase: 'Phase 1/4',
    title: 'Deconstructing Architecture & Topologies',
    desc: 'Analyzing system boundaries, microservices, protocols, and data layers...',
  },
  {
    phase: 'Phase 2/4',
    title: 'Designing Directory Hierarchy & Manifests',
    desc: 'Building file tree, module structures, and dependency package manifests...',
  },
  {
    phase: 'Phase 3/4',
    title: 'Synthesizing Production Starter Code',
    desc: 'Writing endpoints, models, configurations, Dockerfiles, and interfaces...',
  },
  {
    phase: 'Phase 4/4',
    title: 'Simulating D3 Dependency Graph & Physics',
    desc: 'Tracing cross-file import paths and calibrating force-directed springs...',
  },
];

export const WorkspaceSkeletonLoader: React.FC<WorkspaceSkeletonLoaderProps> = ({
  pendingTitle = 'Full-Stack Architecture Scaffold',
  pendingPattern = 'Distributed Microservice & Client Architecture',
  onCancel,
}) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'graph' | 'split'>('editor');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [currentStageIndex, setCurrentStageIndex] = useState<number>(0);

  // Timer and stage progression
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (elapsedSeconds < 4) {
      setCurrentStageIndex(0);
    } else if (elapsedSeconds < 10) {
      setCurrentStageIndex(1);
    } else if (elapsedSeconds < 18) {
      setCurrentStageIndex(2);
    } else {
      setCurrentStageIndex(3);
    }
  }, [elapsedSeconds]);

  const currentStage = GENERATION_STAGES[currentStageIndex];

  return (
    <div className="w-full max-w-7xl mx-auto py-5 px-3 sm:px-6 space-y-5 animate-in fade-in duration-300">
      {/* Top Banner Skeleton: Matches ProjectViewer Banner */}
      <div className="glass-card rounded-2xl p-5 sm:p-7 relative overflow-hidden border border-cyan-500/20 shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
        {/* Glow & Specular Accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-3xl">
            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 px-3 py-1 text-xs font-semibold text-cyan-300 backdrop-blur-md shadow-sm">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="h-2 w-2 rounded-full bg-cyan-400 -ml-3.5" />
                <span>AI Scaffolding in Progress</span>
              </span>

              <span className="rounded-full bg-slate-900/70 border border-white/10 px-3 py-1 text-xs font-mono text-slate-300 backdrop-blur-md">
                {currentStage.phase}
              </span>

              <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs font-mono text-cyan-400 backdrop-blur-md flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {elapsedSeconds}s elapsed
              </span>
            </div>

            {/* Title & Pattern */}
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-slate-300 tracking-tight flex items-center gap-2.5">
                <span>{pendingTitle}</span>
              </h2>

              <p className="text-xs sm:text-sm text-cyan-200/90 font-medium flex items-center gap-2">
                <span className="font-semibold text-white">{currentStage.title}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 text-xs">{currentStage.desc}</span>
              </p>
            </div>

            {/* Real-time Progress Bar */}
            <div className="w-full bg-slate-950/80 rounded-full h-2 p-0.5 border border-white/10 overflow-hidden relative">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 transition-all duration-700 relative overflow-hidden"
                style={{
                  width: `${Math.min(95, 15 + elapsedSeconds * 4.5)}%`,
                }}
              >
                <div className="absolute inset-0 bg-white/30 animate-[glass-shimmer_1.5s_infinite]" />
              </div>
            </div>

            {/* Mock Tech Stack Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] text-slate-400 font-semibold mr-1">Generating:</span>
              {['TypeScript', 'API Server', 'Client Engine', 'Database Schema', 'Docker', 'D3 Network'].map(
                (tech, i) => (
                  <div
                    key={i}
                    className="glass-skeleton-subtle rounded-lg px-2.5 py-1 text-[11px] text-slate-300 font-medium flex items-center gap-1.5"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400/80" />
                    <span>{tech}</span>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Right Metrics & Quick Actions Skeleton */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3.5 shrink-0">
            <div className="flex items-center gap-4 bg-slate-950/70 border border-white/10 px-4 py-2.5 rounded-2xl text-xs text-slate-300 backdrop-blur-xl shadow-lg">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Estimated Files</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="h-4 w-7 rounded glass-skeleton" />
                  <span className="text-xs text-cyan-400 font-mono animate-pulse">~20-30</span>
                </div>
              </div>
              <div className="h-6 w-px bg-white/10" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Graph Nodes</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="h-4 w-7 rounded glass-skeleton" />
                  <span className="text-xs text-indigo-400 font-mono animate-pulse">Linking</span>
                </div>
              </div>
              <div className="h-6 w-px bg-white/10" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Disk Scaffold</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs text-emerald-300 font-semibold">Armed</span>
                </div>
              </div>
            </div>

            {onCancel && (
              <button
                onClick={onCancel}
                className="glass-btn-secondary px-3.5 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5"
                title="Cancel generation and return to input"
              >
                <X className="h-3.5 w-3.5" />
                <span>Adjust Inputs</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs Switcher: Allows User to preview Code Preview Skeleton vs D3 Graph Skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center p-1 rounded-xl bg-slate-950/70 border border-white/10 backdrop-blur-xl">
          <button
            onClick={() => setActiveTab('editor')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'editor'
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/30 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>File Preview Skeleton</span>
          </button>

          <button
            onClick={() => setActiveTab('graph')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'graph'
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/30 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Network className="h-3.5 w-3.5" />
            <span>D3 Dependency Graph Skeleton</span>
          </button>

          <button
            onClick={() => setActiveTab('split')}
            className={`hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'split'
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/30 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Columns className="h-3.5 w-3.5" />
            <span>Split Preview</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-cyan-300/80 bg-cyan-500/10 border border-cyan-400/20 px-3 py-1 rounded-xl backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 animate-spin text-cyan-400" />
          <span>Interactive workspace preparing in memory...</span>
        </div>
      </div>

      {/* SKELETON VIEW 1: D3 VISUALIZATION AREA SKELETON */}
      {(activeTab === 'graph' || activeTab === 'split') && (
        <div
          className={`space-y-3 ${
            activeTab === 'split' ? 'mb-4' : ''
          }`}
        >
          <div className="glass-card rounded-2xl overflow-hidden border border-white/15 relative h-[560px] flex flex-col shadow-[0_15px_50px_rgba(0,0,0,0.7)]">
            {/* Top Graph Controls Skeleton */}
            <div className="p-3 border-b border-white/10 bg-slate-900/60 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 relative z-20">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl glass-skeleton w-48 h-8">
                  <Search className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  <div className="h-2.5 w-24 rounded bg-slate-600/50" />
                </div>

                <div className="hidden sm:flex items-center gap-1.5">
                  <div className="px-2.5 py-1 rounded-lg glass-skeleton h-7 w-16" />
                  <div className="px-2.5 py-1 rounded-lg glass-skeleton h-7 w-20" />
                  <div className="px-2.5 py-1 rounded-lg glass-skeleton h-7 w-16" />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/60 border border-white/10">
                  <div className="p-1.5 rounded-lg glass-skeleton h-7 w-7" />
                  <div className="p-1.5 rounded-lg glass-skeleton h-7 w-7" />
                  <div className="p-1.5 rounded-lg glass-skeleton h-7 w-7" />
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-[11px] font-semibold text-cyan-300">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                  <span>Physics Initializing</span>
                </div>
              </div>
            </div>

            {/* D3 Blueprint Canvas with Flowing Interconnected Nodes */}
            <div className="relative flex-1 bg-slate-950/80 overflow-hidden select-none">
              {/* Blueprint dot grid background */}
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(rgba(56, 189, 248, 0.4) 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />

              {/* Glowing SVG Link Paths connecting simulated nodes */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                <defs>
                  <linearGradient id="cyan-glow-line" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#818cf8" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#c084fc" stopOpacity="0.8" />
                  </linearGradient>
                </defs>

                {/* Simulated dynamic link paths */}
                <path
                  d="M 500,260 Q 300,160 200,140"
                  fill="none"
                  stroke="url(#cyan-glow-line)"
                  strokeWidth="2"
                  className="animate-stream-flow"
                />
                <path
                  d="M 500,260 Q 320,360 240,380"
                  fill="none"
                  stroke="url(#cyan-glow-line)"
                  strokeWidth="2"
                  className="animate-stream-flow"
                />
                <path
                  d="M 500,260 Q 680,180 780,150"
                  fill="none"
                  stroke="url(#cyan-glow-line)"
                  strokeWidth="2"
                  className="animate-stream-flow"
                />
                <path
                  d="M 500,260 Q 720,340 820,370"
                  fill="none"
                  stroke="url(#cyan-glow-line)"
                  strokeWidth="2"
                  className="animate-stream-flow"
                />
                <path
                  d="M 200,140 Q 350,70 500,80"
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.3)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 780,150 Q 880,240 820,370"
                  fill="none"
                  stroke="rgba(99, 102, 241, 0.35)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 240,380 Q 400,430 500,260"
                  fill="none"
                  stroke="rgba(192, 132, 252, 0.3)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              </svg>

              {/* Floating Graph Nodes */}
              {/* Central Hub Node: Root Entry / API Gateway */}
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center cursor-pointer group"
                style={{
                  left: '50%',
                  top: '52%',
                }}
              >
                {/* Radar ripple rings */}
                <div className="absolute -inset-4 rounded-full border border-cyan-400/40 animate-ping pointer-events-none" />
                <div className="absolute -inset-8 rounded-full border border-cyan-400/20 animate-pulse pointer-events-none" />

                <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 p-0.5 shadow-[0_0_35px_rgba(56,189,248,0.5)] border border-white/30 flex items-center justify-center">
                  <div className="h-full w-full rounded-2xl bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-2 text-center">
                    <Layers className="h-5 w-5 text-cyan-300 animate-pulse" />
                    <span className="text-[9px] font-bold text-white mt-1">CORE APP</span>
                  </div>
                </div>
                <div className="mt-2 px-2.5 py-0.5 rounded-full bg-slate-900/90 border border-cyan-400/40 text-[10px] font-mono text-cyan-300 backdrop-blur-md shadow-md">
                  src/index.ts (Hub)
                </div>
              </div>

              {/* Satellite Node 1: API Router */}
              <div
                className="absolute z-20 flex flex-col items-center animate-float-1"
                style={{ left: '20%', top: '25%' }}
              >
                <div className="h-12 w-12 rounded-xl bg-slate-900/90 border border-blue-400/40 p-1 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                  <Terminal className="h-5 w-5 text-blue-400" />
                </div>
                <div className="mt-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 border border-white/10 text-[9px] font-mono text-slate-200">
                  api/routes.ts
                </div>
              </div>

              {/* Satellite Node 2: Database Models */}
              <div
                className="absolute z-20 flex flex-col items-center animate-float-2"
                style={{ left: '22%', top: '68%' }}
              >
                <div className="h-12 w-12 rounded-xl bg-slate-900/90 border border-purple-400/40 p-1 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.3)]">
                  <FolderTree className="h-5 w-5 text-purple-400" />
                </div>
                <div className="mt-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 border border-white/10 text-[9px] font-mono text-slate-200">
                  db/schema.prisma
                </div>
              </div>

              {/* Satellite Node 3: React View Component */}
              <div
                className="absolute z-20 flex flex-col items-center animate-float-1"
                style={{ left: '76%', top: '24%' }}
              >
                <div className="h-12 w-12 rounded-xl bg-slate-900/90 border border-cyan-400/40 p-1 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.3)]">
                  <FileCode2 className="h-5 w-5 text-cyan-400" />
                </div>
                <div className="mt-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 border border-white/10 text-[9px] font-mono text-slate-200">
                  components/App.tsx
                </div>
              </div>

              {/* Satellite Node 4: Docker & Infrastructure */}
              <div
                className="absolute z-20 flex flex-col items-center animate-float-2"
                style={{ left: '80%', top: '66%' }}
              >
                <div className="h-12 w-12 rounded-xl bg-slate-900/90 border border-amber-400/40 p-1 flex items-center justify-center shadow-[0_0_20px_rgba(251,191,36,0.3)]">
                  <Sparkles className="h-5 w-5 text-amber-400" />
                </div>
                <div className="mt-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 border border-white/10 text-[9px] font-mono text-slate-200">
                  docker-compose.yml
                </div>
              </div>

              {/* Floating Glass Node Inspector Skeleton Card (Top Right) */}
              <div className="absolute top-4 right-4 z-30 w-72 glass-card rounded-2xl p-4 border border-white/15 backdrop-blur-2xl shadow-[0_10px_30px_rgba(0,0,0,0.6)] space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                    <span className="text-xs font-bold text-white">Graph Inspector</span>
                  </div>
                  <span className="text-[10px] text-cyan-300 font-mono">D3 Active</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
                      Parsing Target
                    </span>
                    <div className="h-5 rounded-lg glass-skeleton flex items-center px-2">
                      <span className="text-[10px] font-mono text-cyan-300 truncate">
                        src/api/routes.ts
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                      <span className="text-[9px] text-slate-400 block font-semibold">Inbound Calls</span>
                      <span className="text-xs font-mono font-bold text-emerald-400">4 modules</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950/60 border border-white/10">
                      <span className="text-[9px] text-slate-400 block font-semibold">Dependencies</span>
                      <span className="text-xs font-mono font-bold text-cyan-400">6 packages</span>
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-400/20 text-[10px] text-cyan-200 flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                    <span>No circular references detected</span>
                  </div>
                </div>
              </div>

              {/* Bottom Canvas Overlay Hint */}
              <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-slate-300 backdrop-blur-xl">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>Generating force simulation nodes & collision boundaries...</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SKELETON VIEW 2: FILE PREVIEW & CODE EXPLORER SKELETON */}
      {(activeTab === 'editor' || activeTab === 'split') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start animate-in fade-in duration-200">
          {/* Left Column: File Explorer Skeleton (4 cols) */}
          <div className="lg:col-span-4 glass-card rounded-2xl overflow-hidden flex flex-col h-[650px] border border-white/15 shadow-[0_15px_40px_rgba(0,0,0,0.6)] relative">
            {/* Ambient scanning line sweep */}
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent animate-scanner z-30 pointer-events-none" />

            {/* File Explorer Header */}
            <div className="p-3 border-b border-white/10 bg-slate-900/60 backdrop-blur-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderTree className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-bold text-white tracking-wide">EXPLORER</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 font-mono">Indexing...</span>
              </div>
            </div>

            {/* Search Input Skeleton */}
            <div className="p-2.5 border-b border-white/10 bg-slate-950/40">
              <div className="h-8 rounded-xl glass-skeleton flex items-center px-3 gap-2">
                <Search className="h-3.5 w-3.5 text-slate-500" />
                <div className="h-3 w-32 rounded bg-slate-700/50" />
              </div>
            </div>

            {/* Tree Skeleton Rows */}
            <div className="p-3 flex-1 overflow-y-auto space-y-1 custom-scrollbar">
              {/* Folder: src */}
              <div className="flex items-center gap-2 py-1.5 px-2 rounded-xl bg-cyan-500/10 border border-cyan-400/20 text-xs font-semibold text-cyan-300">
                <ChevronRight className="h-3.5 w-3.5 rotate-90 text-cyan-400 shrink-0" />
                <Folder className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span>src</span>
                <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
                  Synthesizing
                </span>
              </div>

              {/* Subfolder: components */}
              <div className="pl-5 space-y-1">
                <div className="flex items-center gap-2 py-1 px-2 rounded-lg text-xs text-slate-300">
                  <ChevronRight className="h-3 w-3 rotate-90 text-slate-400 shrink-0" />
                  <Folder className="h-3 w-3 text-cyan-400/80 shrink-0" />
                  <span>components</span>
                </div>

                <div className="pl-5 space-y-1">
                  <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-white/5 text-xs text-slate-200">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="h-3 w-3 text-cyan-400" />
                      <span className="font-mono text-[11px]">Header.tsx</span>
                    </div>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>

                  <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-white/5 text-xs text-slate-200">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="h-3 w-3 text-cyan-400" />
                      <span className="font-mono text-[11px]">ArchitectureGraph.tsx</span>
                    </div>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>

                  <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-white/5 text-xs text-slate-200">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="h-3 w-3 text-cyan-400" />
                      <span className="font-mono text-[11px]">AppCard.tsx</span>
                    </div>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                </div>
              </div>

              {/* Subfolder: api */}
              <div className="pl-5 space-y-1 pt-1">
                <div className="flex items-center gap-2 py-1 px-2 rounded-lg text-xs text-slate-300">
                  <ChevronRight className="h-3 w-3 rotate-90 text-slate-400 shrink-0" />
                  <Folder className="h-3 w-3 text-blue-400 shrink-0" />
                  <span>api</span>
                </div>

                <div className="pl-5 space-y-1">
                  <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-xs text-cyan-200">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="h-3 w-3 text-blue-400" />
                      <span className="font-mono text-[11px] font-semibold">routes.ts</span>
                    </div>
                    <span className="text-[9px] font-mono text-cyan-300">Active</span>
                  </div>

                  <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-white/5 text-xs text-slate-200">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="h-3 w-3 text-blue-400" />
                      <span className="font-mono text-[11px]">auth.ts</span>
                    </div>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                </div>
              </div>

              {/* Root files */}
              <div className="pt-2 space-y-1">
                <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-white/5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-3.5 w-3.5 text-amber-400" />
                    <span className="font-mono text-[11px]">docker-compose.yml</span>
                  </div>
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                </div>

                <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-white/5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="font-mono text-[11px]">package.json</span>
                  </div>
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                </div>

                <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-white/5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <FileCode2 className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-mono text-[11px]">README.md</span>
                  </div>
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                </div>
              </div>
            </div>

            {/* Bottom summary pill */}
            <div className="p-3 border-t border-white/10 bg-slate-950/60 backdrop-blur-md flex items-center justify-between text-[11px] text-slate-400">
              <span>Status: Stream generation</span>
              <span className="font-mono text-cyan-300">~24 files</span>
            </div>
          </div>

          {/* Right Column: Code Preview & Editor Skeleton (8 cols) */}
          <div className="lg:col-span-8 glass-card rounded-2xl overflow-hidden flex flex-col h-[650px] border border-white/15 shadow-[0_15px_40px_rgba(0,0,0,0.6)]">
            {/* Editor Top Bar with simulated active tabs */}
            <div className="border-b border-white/10 bg-slate-900/60 backdrop-blur-xl flex items-center justify-between px-3 h-12">
              <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-cyan-400/40 text-xs font-mono text-cyan-300 shadow-sm">
                  <FileCode2 className="h-3.5 w-3.5 text-cyan-400" />
                  <span>routes.ts</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-xs font-mono text-slate-400">
                  <Terminal className="h-3.5 w-3.5 text-amber-400" />
                  <span>docker-compose.yml</span>
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-xs font-mono text-slate-400">
                  <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                  <span>package.json</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-7 w-20 rounded-xl glass-skeleton" />
              </div>
            </div>

            {/* Breadcrumb Path Skeleton */}
            <div className="px-4 py-2 border-b border-white/10 bg-slate-950/40 text-xs text-slate-400 flex items-center gap-1.5 font-mono">
              <span className="text-slate-500">src</span>
              <span>/</span>
              <span className="text-slate-500">api</span>
              <span>/</span>
              <span className="text-cyan-300 font-bold">routes.ts</span>
              <span className="ml-auto text-[10px] text-cyan-400/80 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-400/20">
                TypeScript Code Module
              </span>
            </div>

            {/* Code Canvas Skeleton with Monospaced Gutter & Shimmering Syntax Lines */}
            <div className="flex-1 bg-slate-950/90 overflow-hidden relative flex font-mono text-xs select-none">
              {/* Line numbers gutter */}
              <div className="w-12 py-4 bg-slate-950/60 border-r border-white/10 text-slate-600 text-right pr-3 select-none space-y-1.5 font-mono text-[11px]">
                {Array.from({ length: 22 }).map((_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>

              {/* Code lines container with glass shimmer sheen */}
              <div className="flex-1 p-4 space-y-3 overflow-hidden relative">
                {/* Floating "Synthesizing code module" center banner */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-5 py-3 rounded-2xl glass-card border border-cyan-400/30 shadow-[0_10px_30px_rgba(0,0,0,0.8)] backdrop-blur-2xl flex items-center gap-3">
                  <div className="h-4 w-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-white block">Synthesizing Starter Code & Types</span>
                    <span className="text-[10px] text-cyan-300 block">Writing imports, route handlers, and configurations...</span>
                  </div>
                </div>

                {/* Simulated Syntax Line Blocks */}
                {/* Imports */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-16 rounded glass-skeleton bg-cyan-500/20" />
                    <div className="h-3 w-36 rounded glass-skeleton" />
                    <div className="h-3 w-12 rounded glass-skeleton bg-indigo-500/20" />
                    <div className="h-3 w-28 rounded glass-skeleton" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-16 rounded glass-skeleton bg-cyan-500/20" />
                    <div className="h-3 w-28 rounded glass-skeleton" />
                    <div className="h-3 w-12 rounded glass-skeleton bg-indigo-500/20" />
                    <div className="h-3 w-32 rounded glass-skeleton" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-16 rounded glass-skeleton bg-cyan-500/20" />
                    <div className="h-3 w-24 rounded glass-skeleton" />
                    <div className="h-3 w-12 rounded glass-skeleton bg-indigo-500/20" />
                    <div className="h-3 w-40 rounded glass-skeleton" />
                  </div>
                </div>

                {/* Empty line separator */}
                <div className="h-2" />

                {/* Interface declaration */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-24 rounded glass-skeleton bg-purple-500/20" />
                    <div className="h-3 w-32 rounded glass-skeleton font-bold" />
                    <div className="h-3 w-6 rounded glass-skeleton" />
                  </div>
                  <div className="pl-6 flex items-center gap-2">
                    <div className="h-3 w-20 rounded glass-skeleton" />
                    <div className="h-3 w-4 rounded glass-skeleton" />
                    <div className="h-3 w-16 rounded glass-skeleton bg-blue-500/20" />
                  </div>
                  <div className="pl-6 flex items-center gap-2">
                    <div className="h-3 w-24 rounded glass-skeleton" />
                    <div className="h-3 w-4 rounded glass-skeleton" />
                    <div className="h-3 w-20 rounded glass-skeleton bg-blue-500/20" />
                  </div>
                  <div className="h-3 w-6 rounded glass-skeleton" />
                </div>

                {/* Empty line separator */}
                <div className="h-2" />

                {/* Async function / route handler */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-20 rounded glass-skeleton bg-cyan-500/20" />
                    <div className="h-3 w-16 rounded glass-skeleton bg-emerald-500/20" />
                    <div className="h-3 w-36 rounded glass-skeleton" />
                    <div className="h-3 w-12 rounded glass-skeleton" />
                  </div>
                  <div className="pl-6 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-14 rounded glass-skeleton bg-cyan-500/20" />
                      <div className="h-3 w-20 rounded glass-skeleton" />
                      <div className="h-3 w-8 rounded glass-skeleton" />
                      <div className="h-3 w-16 rounded glass-skeleton bg-amber-500/20" />
                      <div className="h-3 w-44 rounded glass-skeleton" />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-14 rounded glass-skeleton bg-cyan-500/20" />
                      <div className="h-3 w-40 rounded glass-skeleton" />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-14 rounded glass-skeleton bg-cyan-500/20" />
                      <div className="h-3 w-28 rounded glass-skeleton bg-emerald-500/20" />
                      <div className="h-3 w-36 rounded glass-skeleton" />
                    </div>
                  </div>
                  <div className="h-3 w-6 rounded glass-skeleton" />
                </div>
              </div>
            </div>

            {/* Editor Bottom Status Bar Skeleton */}
            <div className="h-8 border-t border-white/10 bg-slate-950/80 backdrop-blur-xl px-4 flex items-center justify-between text-[11px] text-slate-400">
              <div className="flex items-center gap-4">
                <span className="text-cyan-400 font-medium flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                  Streaming Output
                </span>
                <span>TypeScript</span>
                <span>UTF-8</span>
              </div>

              <div className="flex items-center gap-4 font-mono">
                <span className="text-slate-500">Ln 14, Col 28</span>
                <span className="text-emerald-400">⚡ ~92 tokens/sec</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
