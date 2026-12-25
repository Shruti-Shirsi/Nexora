import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  RotateCcw,
  Search,
  Globe,
  Layers,
  Eye,
  EyeOff,
  Link2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { TaskMode, BrowserMode } from '../types';
import { api } from '../services/api';

interface NewTaskProps {
  onTaskCreated: (taskId: string) => void;
}

export const NewTask: React.FC<NewTaskProps> = ({ onTaskCreated }) => {
  const [title, setTitle] = useState('');
  const [instruction, setInstruction] = useState('');
  const [taskMode, setTaskMode] = useState<TaskMode>('Research');
  const [browserMode, setBrowserMode] = useState<BrowserMode>('Background');
  const [targetUrl, setTargetUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const examplePrompts = [
    {
      title: 'AI Technology Frontiers 2026',
      instruction: 'Research the latest breakthroughs in agentic AI architectures and prepare an executive summary report with source citations.',
      mode: 'Research' as TaskMode,
      browser: 'Background' as BrowserMode,
    },
    {
      title: 'SaaS Platform Feature Comparison',
      instruction: 'Compare the pricing tiers, API rate limits, and key automation capabilities of top project management platforms.',
      mode: 'Hybrid' as TaskMode,
      browser: 'Background' as BrowserMode,
    },
    {
      title: 'E-Commerce Catalog Scraping',
      instruction: 'Navigate product listings, extract pricing, availability, and customer ratings into a structured dataset.',
      mode: 'Web Execution' as TaskMode,
      browser: 'Visible' as BrowserMode,
    },
    {
      title: 'Multi-Source Fact Verification',
      instruction: 'Collect published financial announcements from official investor relations websites and cross-verify key metrics.',
      mode: 'Hybrid' as TaskMode,
      browser: 'Background' as BrowserMode,
    },
  ];

  const handleSelectExample = (ex: typeof examplePrompts[0]) => {
    setTitle(ex.title);
    setInstruction(ex.instruction);
    setTaskMode(ex.mode);
    setBrowserMode(ex.browser);
  };

  const handleClear = () => {
    setTitle('');
    setInstruction('');
    setTargetUrl('');
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!instruction.trim()) {
      setError('Please provide a detailed natural-language instruction for the agents.');
      return;
    }

    const taskTitle = title.trim() || instruction.slice(0, 60).trim() + '...';
    const fullInstruction = targetUrl.trim()
      ? `${instruction.trim()}\n\n[Target Website]: ${targetUrl.trim()}`
      : instruction.trim();

    try {
      setSubmitting(true);
      const newTask = await api.createTask({
        title: taskTitle,
        instruction: fullInstruction,
        task_mode: taskMode,
        browser_mode: browserMode,
      });

      setSuccess(`Task created successfully with ID: ${newTask.id}`);
      setTimeout(() => {
        onTaskCreated(newTask.id);
      }, 800);
    } catch (err: any) {
      setError(err?.response?.data?.detail || err.message || 'Failed to submit task to NEXORA backend');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-nexora-primary/20 border border-nexora-primary/30 text-xs font-mono text-nexora-primary mb-2">
          <Sparkles className="w-3.5 h-3.5 text-nexora-secondary" />
          <span>Autonomous Agent Task Dispatcher</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">New Autonomous Agent Task</h2>
        <p className="text-sm text-nexora-muted mt-1">
          Instruct NEXORA multi-agent swarm in natural language. The Planner Agent will break your goal into executable graph nodes.
        </p>
      </div>

      {/* Main Task Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl bg-nexora-card/80 border border-nexora-border/80 p-6 space-y-5 shadow-glass backdrop-blur-md">
          {/* Optional Title */}
          <div>
            <label className="block text-xs font-semibold text-nexora-muted uppercase font-mono tracking-wider mb-2">
              Task Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Global AI Agent Market Analysis 2026"
              className="w-full bg-nexora-navy border border-nexora-border rounded-xl px-4 py-2.5 text-sm text-white placeholder-nexora-muted focus:outline-none focus:border-nexora-primary focus:ring-1 focus:ring-nexora-primary transition-all font-sans"
            />
          </div>

          {/* Primary Instruction Textarea */}
          <div>
            <label className="block text-xs font-semibold text-nexora-muted uppercase font-mono tracking-wider mb-2">
              Natural-Language Instruction <span className="text-nexora-secondary">*</span>
            </label>
            <textarea
              rows={5}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Describe your objective in detail... e.g.: Research the top 3 open-source vector databases, navigate their documentation pages, compare their benchmarks, extract key performance metrics into a structured summary, and verify the claims."
              className="w-full bg-nexora-navy border border-nexora-border rounded-xl p-4 text-sm text-white placeholder-nexora-muted focus:outline-none focus:border-nexora-primary focus:ring-1 focus:ring-nexora-primary transition-all font-sans resize-none leading-relaxed"
              required
            />
          </div>

          {/* Optional Website URL */}
          <div>
            <label className="block text-xs font-semibold text-nexora-muted uppercase font-mono tracking-wider mb-2 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-nexora-secondary" />
              <span>Target Website URL (Optional Initial Entrypoint)</span>
            </label>
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://example.com/products"
              className="w-full bg-nexora-navy border border-nexora-border rounded-xl px-4 py-2.5 text-sm text-white placeholder-nexora-muted focus:outline-none focus:border-nexora-primary focus:ring-1 focus:ring-nexora-primary transition-all font-mono text-xs"
            />
          </div>

          {/* Mode Selectors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Task Mode Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-nexora-muted uppercase font-mono tracking-wider">
                Task Execution Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'Research', label: 'Research', icon: Search, desc: 'Web search & reading' },
                  { id: 'Web Execution', label: 'Execution', icon: Globe, desc: 'Playwright clicks & forms' },
                  { id: 'Hybrid', label: 'Hybrid', icon: Layers, desc: 'Both research & execution' },
                ].map((mode) => {
                  const Icon = mode.icon;
                  const isSelected = taskMode === mode.id;
                  return (
                    <button
                      type="button"
                      key={mode.id}
                      onClick={() => setTaskMode(mode.id as TaskMode)}
                      className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-center transition-all ${
                        isSelected
                          ? 'bg-nexora-primary/20 border-nexora-primary text-white shadow-glow-primary/40'
                          : 'bg-nexora-navy/60 border-nexora-border/70 text-nexora-muted hover:border-nexora-borderLight hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-nexora-secondary' : 'text-nexora-muted'}`} />
                      <span className="text-xs font-bold">{mode.label}</span>
                      <span className="text-[10px] text-nexora-muted leading-tight">{mode.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Browser Mode Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-nexora-muted uppercase font-mono tracking-wider">
                Browser Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    id: 'Background',
                    label: 'Background Mode',
                    icon: EyeOff,
                    desc: 'Headless automation with live screenshots',
                  },
                  {
                    id: 'Visible',
                    label: 'Visible Mode',
                    icon: Eye,
                    desc: 'Real visible Chromium browser window',
                  },
                ].map((mode) => {
                  const Icon = mode.icon;
                  const isSelected = browserMode === mode.id;
                  return (
                    <button
                      type="button"
                      key={mode.id}
                      onClick={() => setBrowserMode(mode.id as BrowserMode)}
                      className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-center transition-all ${
                        isSelected
                          ? 'bg-nexora-secondary/20 border-nexora-secondary text-white shadow-glow-secondary/40'
                          : 'bg-nexora-navy/60 border-nexora-border/70 text-nexora-muted hover:border-nexora-borderLight hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-nexora-secondary' : 'text-nexora-muted'}`} />
                      <span className="text-xs font-bold">{mode.label}</span>
                      <span className="text-[10px] text-nexora-muted leading-tight">{mode.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Feedback Alerts */}
          {error && (
            <div className="flex items-center gap-2 p-3.5 rounded-xl bg-nexora-error/15 border border-nexora-error/40 text-nexora-error text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 p-3.5 rounded-xl bg-nexora-success/15 border border-nexora-success/40 text-nexora-success text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center justify-between pt-3 border-t border-nexora-border/60">
            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-2.5 rounded-xl text-nexora-muted hover:text-white hover:bg-nexora-navy border border-transparent hover:border-nexora-border text-xs font-medium flex items-center gap-2 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Form</span>
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-nexora-primary to-nexora-secondary text-white font-semibold text-sm flex items-center gap-2 shadow-glow-primary hover:opacity-95 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{submitting ? 'Dispatching to MySQL...' : 'Start Autonomous Task'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Example Prompts Library */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-nexora-muted uppercase font-mono tracking-wider">
          Suggested Autonomous Templates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {examplePrompts.map((ex, i) => (
            <div
              key={i}
              onClick={() => handleSelectExample(ex)}
              className="p-4 rounded-xl bg-nexora-card/50 border border-nexora-border/60 hover:border-nexora-primary/50 cursor-pointer transition-all hover:bg-nexora-card group space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-white group-hover:text-nexora-secondary transition-colors">
                  {ex.title}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-nexora-primary/20 text-nexora-primary border border-nexora-primary/30">
                  {ex.mode}
                </span>
              </div>
              <p className="text-xs text-nexora-muted line-clamp-2 leading-relaxed">
                {ex.instruction}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

