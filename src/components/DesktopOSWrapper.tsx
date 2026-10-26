import React, { useState } from 'react';
import {
  FolderTree,
  Terminal,
  FileCode2,
  Laptop,
  Maximize2,
  Minimize2,
  X,
  Sparkles,
  Download,
  Settings,
  HelpCircle,
  Clock,
  Battery,
  Wifi,
  Search,
  LayoutGrid,
  Network,
} from 'lucide-react';
import { ProjectScaffold } from '../types/project';

interface DesktopOSWrapperProps {
  project: ProjectScaffold | null;
  onOpenNewProject: () => void;
  onOpenBuildModal: () => void;
  onQuickZipDownload: () => void;
  children: React.ReactNode;
}

export const DesktopOSWrapper: React.FC<DesktopOSWrapperProps> = ({
  project,
  onOpenNewProject,
  onOpenBuildModal,
  onQuickZipDownload,
  children,
}) => {
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [isMaximized, setIsMaximized] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>(
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden select-none">
      {/* Desktop Wallpaper background with sleek glass radial gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.15),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top macOS-style Glass Menu Bar */}
      <div className="h-8 border-b border-white/10 bg-slate-950/70 backdrop-blur-2xl px-4 flex items-center justify-between text-xs text-slate-300 z-30 shadow-md">
        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-2 font-bold text-white tracking-tight">
            <div className="h-5 w-5 rounded-md bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white">
              <FolderTree className="h-3.5 w-3.5" />
            </div>
            <span>Architecture OS</span>
          </div>
          <span className="hidden sm:inline text-white/15">|</span>
          <span className="hidden sm:inline text-slate-400 hover:text-white transition-colors cursor-pointer">File</span>
          <span className="hidden sm:inline text-slate-400 hover:text-white transition-colors cursor-pointer">Architecture</span>
          <span className="hidden sm:inline text-slate-400 hover:text-white transition-colors cursor-pointer">Dependency Graph</span>
          <span className="hidden sm:inline text-slate-400 hover:text-white transition-colors cursor-pointer">Scaffold</span>
        </div>

        <div className="flex items-center gap-3.5 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5 font-medium text-emerald-400">
            <Wifi className="h-3 w-3" />
            <span className="hidden sm:inline text-slate-300">Connected</span>
          </span>
          <span className="flex items-center gap-1">
            <Battery className="h-3.5 w-3.5 text-slate-300" />
            <span className="hidden sm:inline">100%</span>
          </span>
          <span className="font-mono text-slate-200 bg-white/5 px-2 py-0.5 rounded-md border border-white/10">{currentTime}</span>
        </div>
      </div>

      {/* Main Workspace Stage */}
      <div className="flex-1 p-3 sm:p-5 relative overflow-auto pb-24">
        <div
          className={`w-full h-full rounded-3xl glass-card border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.7)] flex flex-col overflow-hidden transition-all duration-200 ${
            isMinimized ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
          }`}
        >
          {/* Window Title Bar */}
          <div className="h-11 border-b border-white/10 bg-slate-900/60 backdrop-blur-xl px-4 flex items-center justify-between">
            {/* Window traffic lights */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenNewProject()}
                className="h-3 w-3 rounded-full bg-rose-500 hover:opacity-80 transition-opacity shadow-sm"
                title="New Project"
              />
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="h-3 w-3 rounded-full bg-amber-500 hover:opacity-80 transition-opacity shadow-sm"
                title="Minimize"
              />
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                className="h-3 w-3 rounded-full bg-emerald-500 hover:opacity-80 transition-opacity shadow-sm"
                title="Maximize"
              />
              <span className="ml-2.5 text-xs font-bold text-slate-200 truncate">
                {project ? `${project.projectTitle || project.projectName} — Workspace Studio` : 'Architecture to Laptop Scaffolder'}
              </span>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              {project && (
                <>
                  <button
                    onClick={onQuickZipDownload}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl glass-btn-secondary text-[11px] font-semibold"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download ZIP</span>
                  </button>
                  <button
                    onClick={onOpenBuildModal}
                    className="glass-btn-primary flex items-center gap-1.5 px-3.5 py-1 rounded-xl text-[11px] font-bold text-white shadow-md active:scale-95"
                  >
                    <Laptop className="h-3 w-3" />
                    <span>Build to Laptop</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Window Inner Content */}
          <div className="flex-1 overflow-auto bg-slate-950/70 custom-scrollbar">
            {children}
          </div>
        </div>
      </div>

      {/* Floating macOS-style Glass Dock (Bottom) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 p-2 rounded-2xl glass-card border border-white/20 shadow-[0_10px_40px_rgba(0,0,0,0.8)] flex items-center gap-2 z-40">
        <button
          onClick={() => {
            setIsMinimized(false);
          }}
          className="group relative p-3 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-600/30 border border-cyan-400/30 text-cyan-300 hover:scale-110 hover:-translate-y-1 transition-all duration-200"
          title="Architecture Studio"
        >
          <FolderTree className="h-5 w-5" />
          <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-900 border border-white/10 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            Studio
          </span>
        </button>

        <button
          onClick={onOpenNewProject}
          className="group relative p-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:scale-110 hover:-translate-y-1 transition-all duration-200"
          title="Upload New Spec"
        >
          <Sparkles className="h-5 w-5" />
          <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-900 border border-white/10 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            New Architecture
          </span>
        </button>

        {project && (
          <>
            <div className="h-6 w-px bg-white/15 mx-0.5" />

            <button
              onClick={onQuickZipDownload}
              className="group relative p-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:scale-110 hover:-translate-y-1 transition-all duration-200"
              title="Download ZIP"
            >
              <Download className="h-5 w-5" />
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-900 border border-white/10 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                ZIP Export
              </span>
            </button>

            <button
              onClick={onOpenBuildModal}
              className="group relative p-3 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30 hover:scale-110 hover:-translate-y-1 transition-all duration-200"
              title="Build Directly on Laptop"
            >
              <Laptop className="h-5 w-5" />
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-900 border border-white/10 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                Laptop Scaffolder
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
