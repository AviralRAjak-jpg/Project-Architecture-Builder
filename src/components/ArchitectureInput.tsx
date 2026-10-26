import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Image as ImageIcon,
  FileText,
  Sparkles,
  Layers,
  CheckCircle2,
  Trash2,
  Cpu,
  FileCode,
  Terminal,
  Settings2,
  ChevronDown,
  AlertCircle,
  Check,
  Network,
} from 'lucide-react';
import { ARCHITECTURE_PRESETS } from '../data/presets';
import { ArchitecturePreset } from '../types/project';

interface ArchitectureInputProps {
  onGenerate: (payload: {
    prompt: string;
    textArchitecture: string;
    imageBase64: string | null;
    imageMimeType: string;
    techStackPreference: string;
    includeDocker: boolean;
    includeCICD: boolean;
    includeTests: boolean;
    codeCompleteness: 'full' | 'scaffold';
  }) => Promise<void>;
  isLoading: boolean;
  errorMessage?: string | null;
  onClearError?: () => void;
  onSelectPresetDirect: (preset: ArchitecturePreset) => void;
}

export const ArchitectureInput: React.FC<ArchitectureInputProps> = ({
  onGenerate,
  isLoading,
  errorMessage,
  onClearError,
}) => {
  const [activeTab, setActiveTab] = useState<'image' | 'text' | 'preset'>('image');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/png');
  const [textArchitecture, setTextArchitecture] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [techStackPreference, setTechStackPreference] = useState<string>('auto');
  const [includeDocker, setIncludeDocker] = useState<boolean>(true);
  const [includeCICD, setIncludeCICD] = useState<boolean>(true);
  const [includeTests, setIncludeTests] = useState<boolean>(true);
  const [codeCompleteness, setCodeCompleteness] = useState<'full' | 'scaffold'>('full');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [pasteNotice, setPasteNotice] = useState<boolean>(false);
  const [loadingStage, setLoadingStage] = useState<string>('Analyzing system architecture...');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Dynamic status updates when generating
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setElapsedSeconds(0);
      setLoadingStage('Scanning diagram layers & components...');
      const startTime = Date.now();
      interval = setInterval(() => {
        const sec = Math.floor((Date.now() - startTime) / 1000);
        setElapsedSeconds(sec);
        if (sec < 3) {
          setLoadingStage('Scanning diagram layers & system components...');
        } else if (sec < 6) {
          setLoadingStage('Extracting dependency graphs & module boundaries...');
        } else if (sec < 10) {
          setLoadingStage('Synthesizing starter boilerplate, configs & models...');
        } else {
          setLoadingStage('Finalizing project scaffolding & graph links...');
        }
      }, 1000);
    } else {
      setElapsedSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textFileInputRef = useRef<HTMLInputElement>(null);

  // Global paste handler to allow pasting screenshots directly with Ctrl+V / Cmd+V
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onload = (event) => {
              const result = event.target?.result as string;
              setImagePreview(result);
              setImageMimeType(blob.type || 'image/png');
              setActiveTab('image');
              setPasteNotice(true);
              setTimeout(() => setPasteNotice(false), 3000);
            };
            reader.readAsDataURL(blob);
          }
          break;
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, WEBP, SVG).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
      setImageMimeType(file.type || 'image/png');
      setActiveTab('image');
    };
    reader.readAsDataURL(file);
  };

  const handleTextFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setTextArchitecture(content);
      setActiveTab('text');
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        handleImageFile(file);
      } else {
        handleTextFile(file);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview && !textArchitecture.trim() && !customPrompt.trim()) {
      alert('Please provide an architecture image, paste text file tree, or select a preset template.');
      return;
    }

    await onGenerate({
      prompt: customPrompt,
      textArchitecture,
      imageBase64: imagePreview,
      imageMimeType,
      techStackPreference: techStackPreference === 'auto' ? '' : techStackPreference,
      includeDocker,
      includeCICD,
      includeTests,
      codeCompleteness,
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 sm:px-6">
      {/* Hero Presentation */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold mb-3 backdrop-blur-md shadow-sm">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Multimodal Architecture to Laptop Scaffolder with D3 Graph</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
          Send Your Architecture. Build It On Your Laptop.
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Upload any architecture diagram, folder tree screenshot, or text specification.
          Gemini extracts every folder and file, links dependencies with interactive D3 graphs, and builds it directly on your laptop disk.
        </p>
      </div>

      {/* Main Glass Input Form Card */}
      <div className="glass-card rounded-3xl overflow-hidden relative shadow-[0_8px_40px_rgba(0,0,0,0.6)]">
        {/* Glow accent */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Tab Selection */}
        <div className="flex border-b border-white/10 bg-slate-950/60 p-2 gap-2 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setActiveTab('image')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'image'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-white/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            <span>Architecture Image</span>
            {imagePreview && (
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'text'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-white/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Text / File Tree</span>
            {textArchitecture.trim() && (
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('preset')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'preset'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-white/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Sample Presets</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-6 relative z-10">
          {/* TAB 1: Image Upload / Paste */}
          {activeTab === 'image' && (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleImageFile(e.target.files[0]);
                  }
                }}
              />

              {!imagePreview ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
                    isDragOver
                      ? 'border-cyan-400 bg-cyan-500/10 scale-[0.99]'
                      : 'border-white/15 hover:border-cyan-400/50 hover:bg-white/5 bg-slate-950/40 backdrop-blur-md'
                  }`}
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 mb-4 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
                    <Upload className="h-7 w-7" />
                  </div>
                  <h3 className="text-base font-bold text-white">
                    Upload Architecture Diagram or Tree Screenshot
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-md mx-auto">
                    Drag & drop PNG, JPG, or SVG. You can also press <kbd className="px-1.5 py-0.5 rounded-lg bg-slate-800/80 border border-white/10 text-slate-200 font-mono text-xs">Ctrl+V</kbd> / <kbd className="px-1.5 py-0.5 rounded-lg bg-slate-800/80 border border-white/10 text-slate-200 font-mono text-xs">Cmd+V</kbd> anywhere to paste from clipboard.
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-3 text-xs text-slate-400">
                    <span>• System Architecture Diagrams</span>
                    <span>• VS Code File Trees</span>
                    <span>• Whiteboard / Sketch Photos</span>
                  </div>
                </div>
              ) : (
                <div className="relative rounded-2xl border border-white/15 bg-slate-950 overflow-hidden group shadow-xl">
                  <div className="max-h-96 flex items-center justify-center p-4 bg-slate-950/90">
                    <img
                      src={imagePreview}
                      alt="Uploaded Architecture"
                      className="max-h-80 w-auto object-contain rounded-xl shadow-2xl border border-white/10"
                    />
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-xl bg-slate-800/90 border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 backdrop-blur-md transition-colors shadow-lg"
                    >
                      Replace Image
                    </button>
                    <button
                      type="button"
                      onClick={() => setImagePreview(null)}
                      className="rounded-xl bg-rose-600/90 border border-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 backdrop-blur-md transition-colors shadow-lg flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                  <div className="border-t border-white/10 px-4 py-2.5 bg-slate-900/80 flex items-center justify-between text-xs text-slate-300">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                      <CheckCircle2 className="h-4 w-4" /> Ready for multimodal extraction
                    </span>
                    <span>Extracts architecture, files & dependency graph</span>
                  </div>
                </div>
              )}

              {pasteNotice && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs animate-in fade-in slide-in-from-top-2 backdrop-blur-md">
                  <Check className="h-4 w-4" />
                  <span>Image successfully pasted from clipboard!</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Text / File Tree Input */}
          {activeTab === 'text' && (
            <div className="space-y-4">
              <input
                ref={textFileInputRef}
                type="file"
                accept=".txt,.md,.json,.yaml,.yml,.tree"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleTextFile(e.target.files[0]);
                  }
                }}
              />

              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Paste ASCII tree, folder hierarchy, or project description:</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => textFileInputRef.current?.click()}
                    className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Upload .txt/.md file</span>
                  </button>
                  {textArchitecture && (
                    <button
                      type="button"
                      onClick={() => setTextArchitecture('')}
                      className="text-xs text-rose-400 hover:text-rose-300 font-medium"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="relative">
                <textarea
                  value={textArchitecture}
                  onChange={(e) => setTextArchitecture(e.target.value)}
                  placeholder={`Example Architecture Tree:\n\nmy-api-service/\n├── src/\n│   ├── controllers/\n│   │   └── userController.ts\n│   ├── routes/\n│   │   └── api.ts\n│   ├── models/\n│   │   └── User.ts\n│   └── index.ts\n├── package.json\n├── tsconfig.json\n├── Dockerfile\n└── README.md`}
                  rows={9}
                  className="glass-input w-full rounded-2xl p-4 font-mono text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none resize-y leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* TAB 3: Sample Presets */}
          {activeTab === 'preset' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-300 font-medium">
                  Select a production-grade template to inspect, view graph, and scaffold to your laptop:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {ARCHITECTURE_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => {
                      setTextArchitecture(preset.sampleInput);
                      setCustomPrompt(`Generate ${preset.title} with complete boilerplate`);
                      setTechStackPreference(preset.techStack[0] || 'auto');
                      setActiveTab('text');
                    }}
                    className="glass-card-interactive p-4 rounded-2xl cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                          {preset.category}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {preset.pattern}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                        {preset.title}
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                        {preset.description}
                      </p>
                    </div>

                    <div className="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {preset.techStack.slice(0, 2).map((tech, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] bg-slate-800/80 border border-white/5 text-slate-300 px-2 py-0.5 rounded-md font-medium"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs font-semibold text-cyan-400 flex items-center gap-0.5">
                        Load →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional Prompt / Specific Instructions */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <span>Additional instructions or features (optional):</span>
            </label>
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="E.g. Add JWT authentication middleware, use PostgreSQL with Prisma, and include Jest test suites"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none"
            />
          </div>

          {/* Configuration / Scaffolding Options Toggle */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
            >
              <Settings2 className="h-3.5 w-3.5 text-cyan-400" />
              <span>Project Scaffolding Settings</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  showAdvanced ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showAdvanced && (
              <div className="mt-3 p-4 rounded-2xl glass-card-subtle space-y-4 animate-in fade-in duration-150">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Tech Stack Preference */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Target Tech Stack
                    </label>
                    <select
                      value={techStackPreference}
                      onChange={(e) => setTechStackPreference(e.target.value)}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="auto">Auto-detect from Architecture</option>
                      <option value="TypeScript / React / Node.js">TypeScript / React / Node.js</option>
                      <option value="Next.js 15 App Router">Next.js 15 App Router</option>
                      <option value="Python FastAPI">Python FastAPI</option>
                      <option value="Python Django">Python Django</option>
                      <option value="Go (Golang)">Go (Golang)</option>
                      <option value="Rust">Rust (Actix/Axum)</option>
                      <option value="Java Spring Boot 3">Java Spring Boot 3</option>
                      <option value="Flutter / Dart">Flutter / Dart</option>
                      <option value="React Native Expo">React Native Expo</option>
                    </select>
                  </div>

                  {/* Code Completeness */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Starter Code Level
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCodeCompleteness('full')}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          codeCompleteness === 'full'
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                            : 'bg-slate-900/60 border-white/10 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Full Boilerplate
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeCompleteness('scaffold')}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          codeCompleteness === 'scaffold'
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                            : 'bg-slate-900/60 border-white/10 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Clean Skeleton
                      </button>
                    </div>
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="flex flex-wrap gap-4 pt-2 border-t border-white/10">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeDocker}
                      onChange={(e) => setIncludeDocker(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-400"
                    />
                    <span>Include Docker & compose files</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeCICD}
                      onChange={(e) => setIncludeCICD(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-400"
                    />
                    <span>Include GitHub Actions CI/CD</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeTests}
                      onChange={(e) => setIncludeTests(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-400"
                    />
                    <span>Include Unit & Integration Tests</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs sm:text-sm flex items-start justify-between gap-3 animate-in fade-in backdrop-blur-md">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-rose-100">Architecture Generation Note</p>
                  <p className="text-rose-200/90 text-xs leading-relaxed">{errorMessage}</p>
                </div>
              </div>
              {onClearError && (
                <button
                  type="button"
                  onClick={onClearError}
                  className="text-slate-300 hover:text-white text-xs px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 transition-colors shrink-0"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading || (!imagePreview && !textArchitecture.trim() && !customPrompt.trim())}
              className={`w-full py-4 px-6 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 text-white shadow-xl transition-all ${
                isLoading || (!imagePreview && !textArchitecture.trim() && !customPrompt.trim())
                  ? 'bg-slate-900/60 text-slate-500 cursor-not-allowed border border-white/10'
                  : 'glass-btn-primary cursor-pointer active:scale-[0.99]'
              }`}
            >
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-1 gap-1.5">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span className="font-bold">{loadingStage}</span>
                    <span className="text-xs font-mono opacity-80">({elapsedSeconds}s)</span>
                  </div>
                  <span className="text-xs font-normal text-cyan-200/80">
                    Extracting architecture, generating boilerplate & force-directed dependency graph...
                  </span>
                </div>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Generate Project Architecture & Codebase</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Info Highlights */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl glass-card-subtle">
          <div className="flex items-center gap-2.5 text-cyan-400 font-bold text-xs mb-1.5">
            <Network className="h-4 w-4" />
            <span>D3 Dependency Graph</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Visualizes complex multi-service couplings, relative imports, and module layers before scaffolding to your disk.
          </p>
        </div>

        <div className="p-4 rounded-2xl glass-card-subtle">
          <div className="flex items-center gap-2.5 text-indigo-400 font-bold text-xs mb-1.5">
            <FileCode className="h-4 w-4" />
            <span>Complete Starter Boilerplate</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Generates realistic configuration files, database schemas, routes, types, and runnable entry points.
          </p>
        </div>

        <div className="p-4 rounded-2xl glass-card-subtle">
          <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-xs mb-1.5">
            <Cpu className="h-4 w-4" />
            <span>1-Click Laptop Building</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Directly writes folders onto your laptop filesystem or exports cross-platform bash & PowerShell scripts.
          </p>
        </div>
      </div>
    </div>
  );
};
