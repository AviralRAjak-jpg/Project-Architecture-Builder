import React, { useState } from 'react';
import {
  Laptop,
  Download,
  Terminal,
  FolderDown,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Copy,
  Check,
  X,
  HardDrive,
  RefreshCw,
  Info,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ProjectScaffold } from '../types/project';
import { writeProjectToLaptopFileSystem, isFileSystemAccessSupported, isRunningInIframe } from '../utils/fileSystemWriter';
import { downloadProjectAsZip } from '../utils/zipGenerator';
import { generateBashScript, generatePowerShellScript, generateNodeScaffoldScript } from '../utils/scriptGenerators';

interface LaptopBuildModalProps {
  project: ProjectScaffold;
  isOpen: boolean;
  onClose: () => void;
}

export const LaptopBuildModal: React.FC<LaptopBuildModalProps> = ({
  project,
  isOpen,
  onClose,
}) => {
  const inIframe = isRunningInIframe();
  const [activeTab, setActiveTab] = useState<'direct' | 'zip' | 'scripts'>(inIframe ? 'zip' : 'direct');
  const [activeScriptTab, setActiveScriptTab] = useState<'bash' | 'powershell' | 'node'>('bash');
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [currentFileWriting, setCurrentFileWriting] = useState<string>('');
  const [logs, setLogs] = useState<string[]>([]);
  const [buildResult, setBuildResult] = useState<{
    status: 'idle' | 'success' | 'error';
    message: string;
    folderName?: string;
    filesWritten?: number;
  }>({ status: 'idle', message: '' });

  const [copiedScript, setCopiedScript] = useState<boolean>(false);

  if (!isOpen) return null;

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignored
    }
  };

  const handleDirectLaptopBuild = async () => {
    setIsBuilding(true);
    setProgressPercent(0);
    setLogs([]);
    setBuildResult({ status: 'idle', message: '' });

    try {
      const result = await writeProjectToLaptopFileSystem(
        project.projectName,
        project.files,
        (current, total, filePath, logMsg) => {
          const pct = Math.round((current / total) * 100);
          setProgressPercent(pct);
          setCurrentFileWriting(filePath);
          setLogs((prev) => [...prev.slice(-15), logMsg]);
        }
      );

      if (result.success) {
        setBuildResult({
          status: 'success',
          message: `Successfully created project in ${result.folderName}`,
          folderName: result.folderName,
          filesWritten: result.filesWritten,
        });
        triggerConfetti();
      } else if (result.error) {
        setBuildResult({
          status: 'error',
          message: result.error,
        });
      }
    } catch (err: any) {
      const isIframeError = err?.message?.includes('sub frames') || err?.message?.includes('iframe') || inIframe;
      setBuildResult({
        status: 'error',
        message: isIframeError
          ? 'Browser security prevents direct folder dialogs inside embedded previews. Please use 1-Click ZIP Download or open this app in a full browser tab.'
          : (err.message || 'Could not write directly to local disk. Try downloading ZIP or using the Shell script.'),
      });
    } finally {
      setIsBuilding(false);
    }
  };

  const handleZipDownload = async () => {
    setIsBuilding(true);
    setProgressPercent(0);
    try {
      await downloadProjectAsZip(project.projectName, project.files, (pct, file) => {
        setProgressPercent(pct);
        setCurrentFileWriting(file);
      });
      triggerConfetti();
      setBuildResult({
        status: 'success',
        message: `Downloaded ${project.projectName}.zip to your laptop downloads folder.`,
        filesWritten: project.files.length,
      });
    } catch (err: any) {
      setBuildResult({
        status: 'error',
        message: err.message || 'Failed to generate ZIP archive.',
      });
    } finally {
      setIsBuilding(false);
    }
  };

  const activeScriptContent =
    activeScriptTab === 'bash'
      ? generateBashScript(project)
      : activeScriptTab === 'powershell'
      ? generatePowerShellScript(project)
      : generateNodeScaffoldScript(project);

  const activeScriptFilename =
    activeScriptTab === 'bash'
      ? 'setup.sh'
      : activeScriptTab === 'powershell'
      ? 'setup.ps1'
      : 'scaffold.js';

  const handleCopyScript = () => {
    navigator.clipboard.writeText(activeScriptContent);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const handleDownloadScript = () => {
    const blob = new Blob([activeScriptContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeScriptFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl animate-in fade-in">
      <div className="glass-card relative w-full max-w-3xl rounded-3xl border border-white/15 overflow-hidden flex flex-col max-h-[90vh] shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 shadow-[0_0_20px_rgba(56,189,248,0.25)]">
              <Laptop className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Build Project on Your Laptop
              </h3>
              <p className="text-xs text-slate-400">
                Target: <span className="font-mono text-cyan-300">{project.projectName}</span> ({project.files.length} files, {project.architecturePattern})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/10 bg-slate-950/50 p-2 gap-2 backdrop-blur-xl">
          <button
            onClick={() => setActiveTab('zip')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'zip'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-white/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Download className="h-4 w-4" />
            <span>1-Click ZIP</span>
            <span className="hidden sm:inline text-[10px] bg-white/15 px-2 py-0.5 rounded-full font-medium">
              Recommended
            </span>
          </button>

          <button
            onClick={() => setActiveTab('direct')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'direct'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-white/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <HardDrive className="h-4 w-4" />
            <span>Direct Laptop Disk</span>
            <span className="hidden sm:inline text-[10px] bg-white/15 px-2 py-0.5 rounded-full font-medium">
              Chrome/Edge
            </span>
          </button>

          <button
            onClick={() => setActiveTab('scripts')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'scripts'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-white/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Terminal className="h-4 w-4" />
            <span>CLI Scaffolder Scripts</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
          {/* OPTION 1: Direct Laptop Disk */}
          {activeTab === 'direct' && (
            <div className="space-y-5">
              {inIframe ? (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-200 flex items-start gap-3 backdrop-blur-md">
                  <Info className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-amber-100">
                      Embedded Preview Notice
                    </p>
                    <p className="text-amber-200/90 text-xs leading-relaxed">
                      Browsers enforce security restricting native directory pickers inside embedded iframe previews. Use 1-Click ZIP or launch scripts below!
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('zip')}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Use 1-Click ZIP Download
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-xs sm:text-sm text-cyan-200 flex items-start gap-3 backdrop-blur-md">
                  <Sparkles className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-cyan-100">
                      Direct Hard Drive Scaffolding
                    </p>
                    <p className="text-cyan-200/90 text-xs leading-relaxed">
                      Uses the browser's Native File System Access API. Select any folder on your laptop, and the engine creates the exact folder tree and all {project.files.length} starter files directly!
                    </p>
                  </div>
                </div>
              )}

              {/* Action Box */}
              <div className="p-6 rounded-2xl glass-card-subtle text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 shadow-[0_0_25px_rgba(56,189,248,0.25)]">
                  <Laptop className="h-8 w-8" />
                </div>

                <div>
                  <h4 className="text-base font-bold text-white">
                    Write "{project.projectName}" onto Laptop
                  </h4>
                  <p className="text-xs text-slate-300 mt-1 max-w-md mx-auto">
                    Creates directory <span className="font-mono text-cyan-300">{project.projectName}/</span> with all code files and configurations.
                  </p>
                </div>

                {/* Progress Bar during build */}
                {isBuilding && (
                  <div className="space-y-2 max-w-md mx-auto text-left">
                    <div className="flex justify-between text-xs text-slate-300 font-mono">
                      <span className="truncate">{currentFileWriting || 'Writing files to laptop...'}</span>
                      <span className="font-bold text-cyan-400">{progressPercent}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-150"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Live Console Output */}
                {logs.length > 0 && (
                  <div className="mt-3 p-3 rounded-xl bg-slate-950/80 border border-white/10 text-left font-mono text-[11px] text-slate-300 max-h-32 overflow-y-auto space-y-1 custom-scrollbar">
                    {logs.map((log, i) => (
                      <div key={i} className="truncate">
                        {log}
                      </div>
                    ))}
                  </div>
                )}

                {/* Result Message */}
                {buildResult.status === 'success' && (
                  <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs sm:text-sm text-left space-y-2 backdrop-blur-md">
                    <div className="flex items-center gap-2 font-bold text-emerald-100">
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      <span>{buildResult.message}</span>
                    </div>
                    <p className="text-xs text-emerald-300/90">
                      All files have been written directly to your laptop hard drive. Open in VS Code to start developing!
                    </p>
                  </div>
                )}

                {/* Main Action Button */}
                <button
                  type="button"
                  onClick={handleDirectLaptopBuild}
                  disabled={isBuilding}
                  className={`w-full max-w-md mx-auto py-3.5 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 text-white shadow-xl transition-all ${
                    isBuilding
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/10'
                      : 'glass-btn-primary cursor-pointer active:scale-95'
                  }`}
                >
                  {isBuilding ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Writing to Laptop ({progressPercent}%)...</span>
                    </>
                  ) : (
                    <>
                      <FolderDown className="h-4 w-4" />
                      <span>Select Target Folder & Build to Laptop</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* OPTION 2: 1-Click ZIP */}
          {activeTab === 'zip' && (
            <div className="space-y-4 text-center">
              <div className="p-8 rounded-2xl glass-card-subtle space-y-5">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 shadow-[0_0_25px_rgba(56,189,248,0.25)]">
                  <Download className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white">
                    Download {project.projectName}.zip
                  </h4>
                  <p className="text-xs text-slate-300 mt-1.5 max-w-md mx-auto leading-relaxed">
                    Downloads all {project.files.length} project files bundled in a single ZIP file with preserved directory paths. Works universally in all browsers.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleZipDownload}
                  disabled={isBuilding}
                  className="glass-btn-primary py-3.5 px-8 rounded-xl text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 mx-auto cursor-pointer active:scale-95"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Complete Project (.ZIP)</span>
                </button>
              </div>
            </div>
          )}

          {/* OPTION 3: CLI Scaffolder Scripts */}
          {activeTab === 'scripts' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-1 bg-slate-950/70 rounded-xl border border-white/10 text-xs">
                  <button
                    onClick={() => setActiveScriptTab('bash')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      activeScriptTab === 'bash'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    macOS / Linux (Bash)
                  </button>
                  <button
                    onClick={() => setActiveScriptTab('powershell')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      activeScriptTab === 'powershell'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Windows (PowerShell)
                  </button>
                  <button
                    onClick={() => setActiveScriptTab('node')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      activeScriptTab === 'node'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Node.js Scaffolder
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDownloadScript}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-200 hover:text-white glass-btn-secondary px-3 py-1.5 rounded-xl transition-all"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download {activeScriptFilename}</span>
                  </button>
                  <button
                    onClick={handleCopyScript}
                    className="flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 bg-cyan-500/15 border border-cyan-400/30 px-3 py-1.5 rounded-xl transition-all"
                  >
                    {copiedScript ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedScript ? 'Copied' : 'Copy Script'}</span>
                  </button>
                </div>
              </div>

              {/* Code display */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/80 p-4 max-h-64 overflow-auto font-mono text-xs text-slate-300 leading-relaxed custom-scrollbar">
                <pre className="whitespace-pre-wrap">
                  <code>{activeScriptContent}</code>
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-white/10 bg-slate-950/70 backdrop-blur-xl flex items-center justify-between text-xs text-slate-400">
          <span>Project: <span className="text-slate-200 font-mono">{project.projectTitle || project.projectName}</span></span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl glass-btn-secondary text-slate-200 font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
