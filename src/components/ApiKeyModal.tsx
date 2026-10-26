import React, { useState, useEffect } from 'react';
import { Key, Check, ExternalLink, X, ShieldCheck } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedApiKey: string;
  onSaveApiKey: (key: string) => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  savedApiKey,
  onSaveApiKey,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState<string>(savedApiKey);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    setApiKeyInput(savedApiKey);
  }, [savedApiKey, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(apiKeyInput.trim());
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="glass-card w-full max-w-lg rounded-3xl p-6 sm:p-7 relative shadow-[0_16px_50px_rgba(0,0,0,0.8)] border border-white/15">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3.5 mb-5">
          <div className="h-11 w-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.25)]">
            <Key className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Gemini API Key Settings</h3>
            <p className="text-xs text-slate-400">Bring Your Own Key (BYOK) for local & GitHub deployments</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Google Gemini API Key
            </label>
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs text-slate-200 font-mono focus:outline-none transition-all placeholder:text-slate-600"
            />
            <p className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
              <span>Leave blank to use default environment key (`.env`).</span>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold underline"
              >
                Get a free key <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3.5 text-xs text-slate-400 space-y-1.5 backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-slate-200 font-semibold text-[11px]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Privacy & Storage</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300">
              Your API key is stored only in your local browser storage and passed directly in headers. It is never logged or shared.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="glass-btn-primary px-5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 active:scale-95"
            >
              {savedSuccess ? (
                <>
                  <Check className="h-3.5 w-3.5 text-white" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Key className="h-3.5 w-3.5" />
                  <span>Save Key</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
