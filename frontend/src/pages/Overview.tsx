import React from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  PlayCircle,
  Database,
  Cpu,
  Globe,
  Radio,
  Bot,
  ArrowUpRight,
  Sparkles,
  ShieldAlert,
  Server,
  Layers,
  Search,
  ExternalLink
} from 'lucide-react';
import { HealthResponse, Task } from '../types';

interface OverviewProps {
  health: HealthResponse | null;
  tasks: Task[];
  loading: boolean;
  onNavigateTab: (tab: string) => void;
  onSelectTask?: (taskId: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({
  health,
  tasks,
  loading,
  onNavigateTab,
  onSelectTask,
}) => {
  const stats = health?.stats || {
    total_tasks: 0,
    completed_tasks: 0,
    running_tasks: 0,
    failed_tasks: 0,
    success_rate: 100.0,
    avg_execution_time_sec: 0.0,
  };

  const agents = [
    {
      name: 'Planner Agent',
      code: 'PLANNER_V1',
      role: 'Instruction Comprehension & Graph Routing',
      status: 'Ready',
      color: 'from-purple-500/20 to-indigo-500/10',
      border: 'border-purple-500/30',
      textAccent: 'text-purple-400',
    },
    {
      name: 'Research Agent',
      code: 'RESEARCH_V1',
      role: 'Multi-Source Web Crawl & Source Indexing',
      status: 'Ready',
      color: 'from-cyan-500/20 to-blue-500/10',
      border: 'border-cyan-500/30',
      textAccent: 'text-cyan-400',
    },
    {
      name: 'Web Execution Agent',
      code: 'EXEC_PLAYWRIGHT',
      role: 'Browser Automation, Clicks, Forms & Downloads',
      status: 'Ready',
      color: 'from-emerald-500/20 to-teal-500/10',
      border: 'border-emerald-500/30',
      textAccent: 'text-emerald-400',
    },
    {
      name: 'Extraction Agent',
      code: 'EXTRACT_V1',
      role: 'Field Parsing, Deduplication & JSON Synthesis',
      status: 'Ready',
      color: 'from-amber-500/20 to-yellow-500/10',
      border: 'border-amber-500/30',
      textAccent: 'text-amber-400',
    },
    {
      name: 'Verification Agent',
      code: 'VERIFY_V1',
      role: 'Cross-Source Fact Verification & Audit',
      status: 'Ready',
      color: 'from-rose-500/20 to-pink-500/10',
      border: 'border-rose-500/30',
      textAccent: 'text-rose-400',
    },
    {
      name: 'Report Agent',
      code: 'REPORT_V1',
      role: 'PDF, Excel, CSV Synthesis & Distribution',
      status: 'Ready',
      color: 'from-blue-500/20 to-indigo-500/10',
      border: 'border-blue-500/30',
      textAccent: 'text-blue-400',
    },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Top Banner / Hero Summary */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-nexora-navy via-nexora-card to-nexora-navy border border-nexora-border/80 p-8 shadow-glass">
        <div className="absolute -right-16 -top-16 w-80 h-80 bg-nexora-primary/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-40 -bottom-20 w-80 h-80 bg-nexora-secondary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-nexora-primary/20 border border-nexora-primary/40 text-xs font-mono text-nexora-primary">
              <Sparkles className="w-3.5 h-3.5 text-nexora-secondary" />
              <span>NEXORA Multi-Agent Platform &bull; Phase 1 Initialized</span>
            </div>
            <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Autonomous Web Research & Execution Hub
            </h2>
            <p className="text-sm text-nexora-muted leading-relaxed">
              Orchestrate autonomous agent fleets powered by Google Gemini, LangGraph, and Chromium Playwright.
              Plan instructions, navigate dynamic websites, extract verifiable datasets, and synthesize multi-format reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigateTab('new-task')}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-nexora-primary to-nexora-secondary text-white font-semibold text-sm flex items-center gap-2 shadow-glow-primary hover:opacity-95 transition-all transform hover:-translate-y-0.5"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Launch New Task</span>
            </button>
            <button
              onClick={() => onNavigateTab('agents')}
              className="px-5 py-3 rounded-xl bg-nexora-card border border-nexora-border hover:border-nexora-borderLight text-white font-semibold text-sm flex items-center gap-2 hover:bg-nexora-cardHover transition-all"
            >
              <Layers className="w-4 h-4 text-nexora-secondary" />
              <span>Agent Workspace</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Tasks */}
        <div className="rounded-xl bg-nexora-card/70 border border-nexora-border/60 p-4 space-y-1">
          <span className="text-xs text-nexora-muted uppercase tracking-wider font-mono">Total Tasks</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-white">{stats.total_tasks}</span>
            <Activity className="w-4 h-4 text-nexora-primary" />
          </div>
          <span className="text-[10px] text-nexora-muted">From MySQL nexora_db</span>
        </div>

        {/* Completed Tasks */}
        <div className="rounded-xl bg-nexora-card/70 border border-nexora-border/60 p-4 space-y-1">
          <span className="text-xs text-nexora-muted uppercase tracking-wider font-mono">Completed</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-nexora-success">{stats.completed_tasks}</span>
            <CheckCircle2 className="w-4 h-4 text-nexora-success" />
          </div>
          <span className="text-[10px] text-nexora-muted">100% verified results</span>
        </div>

        {/* Running Tasks */}
        <div className="rounded-xl bg-nexora-card/70 border border-nexora-border/60 p-4 space-y-1">
          <span className="text-xs text-nexora-muted uppercase tracking-wider font-mono">Running</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-nexora-secondary">{stats.running_tasks}</span>
            <Clock className="w-4 h-4 text-nexora-secondary animate-spin" />
          </div>
          <span className="text-[10px] text-nexora-muted">Active agent threads</span>
        </div>

        {/* Failed Tasks */}
        <div className="rounded-xl bg-nexora-card/70 border border-nexora-border/60 p-4 space-y-1">
          <span className="text-xs text-nexora-muted uppercase tracking-wider font-mono">Failed</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-nexora-error">{stats.failed_tasks}</span>
            <AlertTriangle className="w-4 h-4 text-nexora-error" />
          </div>
          <span className="text-[10px] text-nexora-muted">Error recovery logs</span>
        </div>

        {/* Success Rate */}
        <div className="rounded-xl bg-nexora-card/70 border border-nexora-border/60 p-4 space-y-1">
          <span className="text-xs text-nexora-muted uppercase tracking-wider font-mono">Success Rate</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-white">{stats.success_rate}%</span>
            <div className="w-2 h-2 rounded-full bg-nexora-success animate-ping" />
          </div>
          <span className="text-[10px] text-nexora-muted">Execution reliability</span>
        </div>

        {/* Avg Duration */}
        <div className="rounded-xl bg-nexora-card/70 border border-nexora-border/60 p-4 space-y-1">
          <span className="text-xs text-nexora-muted uppercase tracking-wider font-mono">Avg Time</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-white">{stats.avg_execution_time_sec}s</span>
            <Clock className="w-4 h-4 text-nexora-muted" />
          </div>
          <span className="text-[10px] text-nexora-muted">Per agent pipeline</span>
        </div>
      </div>

      {/* Subsystem Live Health Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-nexora-secondary" />
            <span>Platform Infrastructure & Subsystem Telemetry</span>
          </h3>
          <span className="text-xs text-nexora-muted font-mono">Real-time status</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* 1. FastAPI Backend */}
          <div className="rounded-xl bg-nexora-card/80 border border-nexora-border/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-nexora-primary" />
                <span className="font-semibold text-sm text-white">FastAPI Backend</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-nexora-success/20 text-nexora-success border border-nexora-success/30">
                ONLINE
              </span>
            </div>
            <div className="text-xs space-y-1 text-nexora-muted font-mono">
              <div className="flex justify-between">
                <span>Port:</span>
                <span className="text-white">8000</span>
              </div>
              <div className="flex justify-between">
                <span>Version:</span>
                <span className="text-white">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span>Protocol:</span>
                <span className="text-white">HTTP/1.1 REST</span>
              </div>
            </div>
          </div>

          {/* 2. MySQL Database */}
          <div className="rounded-xl bg-nexora-card/80 border border-nexora-border/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-nexora-secondary" />
                <span className="font-semibold text-sm text-white">MySQL Database</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                  health?.database.status === 'connected'
                    ? 'bg-nexora-success/20 text-nexora-success border border-nexora-success/30'
                    : 'bg-nexora-error/20 text-nexora-error border border-nexora-error/30'
                }`}
              >
                {health?.database.status === 'connected' ? 'CONNECTED' : 'DISCONNECTED'}
              </span>
            </div>
            <div className="text-xs space-y-1 text-nexora-muted font-mono">
              <div className="flex justify-between">
                <span>Database:</span>
                <span className="text-white">{health?.database.database || 'nexora_db'}</span>
              </div>
              <div className="flex justify-between">
                <span>Latency:</span>
                <span className="text-nexora-secondary">{health?.database.latency_ms ?? 0} ms</span>
              </div>
              <div className="flex justify-between">
                <span>Version:</span>
                <span className="text-white truncate max-w-[90px]">{health?.database.version || '8.0.45'}</span>
              </div>
            </div>
          </div>

          {/* 3. Gemini AI Engine */}
          <div className="rounded-xl bg-nexora-card/80 border border-nexora-border/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-nexora-primary" />
                <span className="font-semibold text-sm text-white">Gemini AI Engine</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                  health?.ai_engine.status === 'configured'
                    ? 'bg-nexora-success/20 text-nexora-success border border-nexora-success/30'
                    : 'bg-nexora-warning/20 text-nexora-warning border border-nexora-warning/30'
                }`}
              >
                {health?.ai_engine.status === 'configured' ? 'ACTIVE' : 'KEY REQUIRED'}
              </span>
            </div>
            <div className="text-xs space-y-1 text-nexora-muted font-mono">
              <div className="flex justify-between">
                <span>Provider:</span>
                <span className="text-white">Google GenAI</span>
              </div>
              <div className="flex justify-between">
                <span>SDK:</span>
                <span className="text-white">google-genai</span>
              </div>
              <div className="flex justify-between">
                <span>Phase:</span>
                <span className="text-nexora-primary">Phase 2 Target</span>
              </div>
            </div>
          </div>

          {/* 4. Playwright Chromium */}
          <div className="rounded-xl bg-nexora-card/80 border border-nexora-border/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-sm text-white">Browser Engine</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-nexora-success/20 text-nexora-success border border-nexora-success/30">
                READY
              </span>
            </div>
            <div className="text-xs space-y-1 text-nexora-muted font-mono">
              <div className="flex justify-between">
                <span>Engine:</span>
                <span className="text-white">Playwright</span>
              </div>
              <div className="flex justify-between">
                <span>Modes:</span>
                <span className="text-white">Visible/Headless</span>
              </div>
              <div className="flex justify-between">
                <span>Phase:</span>
                <span className="text-emerald-400">Phase 3 Target</span>
              </div>
            </div>
          </div>

          {/* 5. WebSocket Telemetry */}
          <div className="rounded-xl bg-nexora-card/80 border border-nexora-border/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400" />
                <span className="font-semibold text-sm text-white">Realtime Stream</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                WS READY
              </span>
            </div>
            <div className="text-xs space-y-1 text-nexora-muted font-mono">
              <div className="flex justify-between">
                <span>Protocol:</span>
                <span className="text-white">ws:// & wss://</span>
              </div>
              <div className="flex justify-between">
                <span>Route:</span>
                <span className="text-white">/ws/tasks</span>
              </div>
              <div className="flex justify-between">
                <span>Phase:</span>
                <span className="text-cyan-400">Phase 7 Target</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Agent Swarm Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Bot className="w-4 h-4 text-nexora-primary" />
              <span>Modular Multi-Agent Mesh (6 Specialized Nodes)</span>
            </h3>
            <p className="text-xs text-nexora-muted mt-0.5">
              LangGraph-orchestrated state machine with conditional routing and safety verification.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('agents')}
            className="text-xs text-nexora-primary hover:text-white font-mono flex items-center gap-1 transition-colors"
          >
            <span>Agent Architecture</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <div
              key={agent.name}
              className={`rounded-xl bg-gradient-to-br ${agent.color} border ${agent.border} p-5 space-y-3 backdrop-blur-sm transition-all duration-200 hover:scale-[1.01]`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-mono font-bold ${agent.textAccent}`}>{agent.code}</span>
                <span className="px-2 py-0.5 rounded-full bg-nexora-dark/80 text-[10px] font-mono text-nexora-muted border border-white/5">
                  {agent.status}
                </span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">{agent.name}</h4>
                <p className="text-xs text-nexora-muted mt-1 leading-snug">{agent.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Tasks from Database */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-nexora-secondary" />
            <span>Recent Task Executions (Live Database Records)</span>
          </h3>
          <button
            onClick={() => onNavigateTab('history')}
            className="text-xs text-nexora-muted hover:text-white font-mono flex items-center gap-1 transition-colors"
          >
            <span>View All Tasks</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="rounded-xl bg-nexora-card/60 border border-dashed border-nexora-border/80 p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-nexora-navy border border-nexora-border flex items-center justify-center mx-auto text-nexora-muted">
              <Search className="w-5 h-5 text-nexora-primary" />
            </div>
            <h4 className="text-sm font-semibold text-white">No tasks executed yet in nexora_db</h4>
            <p className="text-xs text-nexora-muted max-w-md mx-auto">
              Your database is freshly initialized and ready. Submit your first autonomous research or web execution instruction.
            </p>
            <button
              onClick={() => onNavigateTab('new-task')}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-nexora-primary/20 text-nexora-primary border border-nexora-primary/40 text-xs font-medium hover:bg-nexora-primary/30 transition-all"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Create First Task</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-nexora-border/70 bg-nexora-card/60">
            <table className="w-full text-left text-xs">
              <thead className="bg-nexora-navy/80 text-nexora-muted font-mono uppercase tracking-wider border-b border-nexora-border/60">
                <tr>
                  <th className="px-4 py-3">Task ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3">Browser</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nexora-border/40 font-mono">
                {tasks.map((task) => (
                  <tr
                    key={task.id}
                    onClick={() => onSelectTask ? onSelectTask(task.id) : onNavigateTab('history')}
                    className="hover:bg-nexora-navy/50 transition-colors cursor-pointer group"
                  >
                    <td className="px-4 py-3 text-nexora-muted truncate max-w-[120px]">{task.id}</td>
                    <td className="px-4 py-3 font-sans font-medium text-white max-w-[240px] truncate group-hover:text-nexora-secondary transition-colors">{task.title}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-nexora-primary/20 text-nexora-primary border border-nexora-primary/30 text-[10px]">
                        {task.task_mode}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-nexora-muted text-[10px]">{task.browser_mode}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-nexora-secondary/20 text-nexora-secondary border border-nexora-secondary/30">
                        {task.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-nexora-muted text-[10px]">
                      {new Date(task.created_at).toLocaleTimeString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectTask) {
                            onSelectTask(task.id);
                          } else {
                            onNavigateTab('history');
                          }
                        }}
                        className="text-nexora-primary hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

