import React from 'react';
import {
  Laptop,
  Layers,
  Sparkles,
  Download,
  Monitor,
  LayoutGrid,
  FolderTree,
  Key,
} from 'lucide-react';
import { ProjectScaffold } from '../types/project';

interface HeaderProps {
  currentProject: ProjectScaffold | null;
  activeViewMode: 'studio' | 'desktop';
  hasCustomApiKey?: boolean;
  onViewModeChange: (mode: 'studio' | 'desktop') => void;
  onOpenBuildModal: () => void;
  onQuickZipDownload: () => void;
  onOpenNewProject: () => void;
  onOpenApiKeyModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentProject,
  activeViewMode,
  hasCustomApiKey,
  onViewModeChange,
  onOpenBuildModal,
  onQuickZipDownload,
  onOpenNewProject,
  onOpenApiKeyModal,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-slate-950/70 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo & Project Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500/30 to-blue-600/40 border border-cyan-400/40 shadow-[0_0_20px_rgba(56,189,248,0.25)] text-cyan-300 font-semibold">
            <FolderTree className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-slate-100 sm:text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                Architecture to Laptop
              </h1>
              <span className="hidden rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold text-cyan-400 border border-cyan-500/20 sm:inline-flex items-center gap-1 backdrop-blur-md">
                <Sparkles className="h-3 w-3" /> Scaffolder
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate max-w-sm sm:max-w-md">
              {currentProject
                ? `${currentProject.projectTitle || currentProject.projectName} (${currentProject.files.length} files)`
                : 'Turn architecture diagrams into real laptop projects'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mode Switcher: Studio vs Desktop OS */}
          <div className="flex items-center rounded-xl bg-slate-900/60 p-1 border border-white/10 text-xs backdrop-blur-md">
            <button
              onClick={() => onViewModeChange('studio')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold transition-all ${
                activeViewMode === 'studio'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
              title="Full Studio Workspace"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Studio</span>
            </button>
            <button
              onClick={() => onViewModeChange('desktop')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold transition-all ${
                activeViewMode === 'desktop'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
              title="Desktop OS Multi-Window Interface"
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop OS</span>
            </button>
          </div>

          {/* API Key BYOK Button */}
          <button
            onClick={onOpenApiKeyModal}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-all ${
              hasCustomApiKey
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                : 'border-white/10 bg-slate-900/60 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title={hasCustomApiKey ? 'Custom Gemini API Key active' : 'Configure Gemini API Key (BYOK)'}
          >
            <Key className={`h-3.5 w-3.5 ${hasCustomApiKey ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span className="hidden md:inline">API Key</span>
          </button>

          {currentProject && (
            <>
              <button
                onClick={onOpenNewProject}
                className="hidden rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white sm:flex items-center gap-1.5"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>New Spec</span>
              </button>

              <button
                onClick={onQuickZipDownload}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                title="Quick download as .zip archive"
              >
                <Download className="h-3.5 w-3.5 text-slate-300" />
                <span className="hidden sm:inline">ZIP</span>
              </button>

              {/* Main CTA: Build to Laptop */}
              <button
                onClick={onOpenBuildModal}
                className="glass-btn-primary flex items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-bold text-white cursor-pointer active:scale-95"
              >
                <Laptop className="h-3.5 w-3.5" />
                <span>Build to Laptop</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
