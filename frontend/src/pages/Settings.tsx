import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Cpu,
  Globe,
  Sliders,
  Database,
  Shield,
  Key,
  Save,
  CheckCircle2
} from 'lucide-react';
import { HealthResponse } from '../types';

interface SettingsProps {
  health: HealthResponse | null;
}

export const Settings: React.FC<SettingsProps> = ({ health }) => {
  const [model, setModel] = useState('gemini-1.5-pro');
  const [retryLimit, setRetryLimit] = useState(3);
  const [browserTimeout, setBrowserTimeout] = useState(30);
  const [defaultTaskMode, setDefaultTaskMode] = useState('Research');
  const [defaultBrowserMode, setDefaultBrowserMode] = useState('Background');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-nexora-primary" />
          <span>Platform Configuration & Settings</span>
        </h2>
        <p className="text-xs text-nexora-muted mt-1">
          Configure AI model orchestration parameters, browser timeout tolerances, and storage preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: AI Engine */}
        <div className="rounded-2xl bg-nexora-card border border-nexora-border/80 p-6 space-y-4 shadow-glass">
          <div className="flex items-center gap-2 pb-3 border-b border-nexora-border/50">
            <Cpu className="w-5 h-5 text-nexora-primary" />
            <h3 className="text-sm font-bold text-white">AI Engine & Model Selection (Google Gemini)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-nexora-muted uppercase font-mono tracking-wider mb-2">
                Primary Reasoning Model
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full bg-nexora-navy border border-nexora-border rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-nexora-primary"
              >
                <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep Reasoning & Planning)</option>
                <option value="gemini-1.5-flash">Gemini 1.5 Flash (High-Throughput Extraction)</option>
                <option value="gemini-2.0-flash">Gemini 2.0 Flash (Next-Gen Multimodal)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-nexora-muted uppercase font-mono tracking-wider mb-2">
                Gemini API Key Status
              </label>
              <div className="flex items-center gap-2 bg-nexora-navy border border-nexora-border rounded-xl px-4 py-2.5 font-mono text-xs">
                <Key className="w-4 h-4 text-nexora-secondary" />
                <span className="text-white">
                  {health?.ai_engine.status === 'configured' ? 'Stored securely in backend .env' : 'Configured in backend/.env (GEMINI_API_KEY)'}
                </span>
              </div>
              <span className="text-[10px] text-nexora-muted mt-1 block">API keys are securely resolved on the backend only.</span>
            </div>
          </div>
        </div>

        {/* Section 2: Browser Engine */}
        <div className="rounded-2xl bg-nexora-card border border-nexora-border/80 p-6 space-y-4 shadow-glass">
          <div className="flex items-center gap-2 pb-3 border-b border-nexora-border/50">
            <Globe className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Browser Automation Defaults (Playwright Chromium)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-nexora-muted uppercase font-mono tracking-wider mb-2">
                Default Browser Mode
              </label>
              <select
                value={defaultBrowserMode}
                onChange={(e) => setDefaultBrowserMode(e.target.value)}
                className="w-full bg-nexora-navy border border-nexora-border rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-nexora-primary"
              >
                <option value="Background">Background (Headless Viewport)</option>
                <option value="Visible">Visible (Headful Chromium Window)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-nexora-muted uppercase font-mono tracking-wider mb-2">
                Page Navigation Timeout (sec)
              </label>
              <input
                type="number"
                min="5"
                max="120"
                value={browserTimeout}
                onChange={(e) => setBrowserTimeout(Number(e.target.value))}
                className="w-full bg-nexora-navy border border-nexora-border rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-nexora-primary"
              />
            </div>

            <div>
              <label className="block font-semibold text-nexora-muted uppercase font-mono tracking-wider mb-2">
                Agent Max Retry Limit
              </label>
              <input
                type="number"
                min="1"
                max="5"
                value={retryLimit}
                onChange={(e) => setRetryLimit(Number(e.target.value))}
                className="w-full bg-nexora-navy border border-nexora-border rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-nexora-primary"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Database & Retention */}
        <div className="rounded-2xl bg-nexora-card border border-nexora-border/80 p-6 space-y-4 shadow-glass">
          <div className="flex items-center gap-2 pb-3 border-b border-nexora-border/50">
            <Database className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Database & Persistence (MySQL 8.0)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <label className="block text-nexora-muted mb-1">Database Name:</label>
              <span className="text-white bg-nexora-navy px-3 py-2 rounded-lg block border border-nexora-border">
                {health?.database.database || 'nexora_db'}
              </span>
            </div>
            <div>
              <label className="block text-nexora-muted mb-1">Target Engine:</label>
              <span className="text-white bg-nexora-navy px-3 py-2 rounded-lg block border border-nexora-border">
                MySQL 8.0+ Community Server (InnoDB)
              </span>
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <div className="flex items-center gap-2 text-nexora-success text-xs font-mono">
              <CheckCircle2 className="w-4 h-4" />
              <span>Settings saved successfully.</span>
            </div>
          ) : (
            <span className="text-xs text-nexora-muted font-mono">Changes persist to active session runtime.</span>
          )}

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-nexora-primary to-nexora-secondary text-white font-semibold text-xs flex items-center gap-2 shadow-glow-primary hover:opacity-95 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
};

