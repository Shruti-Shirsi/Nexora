import React from 'react';
import { Search, Bell, Shield, Database, Sparkles, RefreshCw } from 'lucide-react';
import { HealthResponse } from '../types';

interface TopbarProps {
  currentTab: string;
  health: HealthResponse | null;
  loading: boolean;
  onRefresh: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  currentTab,
  health,
  loading,
  onRefresh,
}) => {
  const getTabTitle = (tab: string) => {
    switch (tab) {
      case 'overview':
        return 'System Overview & Telemetry';
      case 'new-task':
        return 'Launch Autonomous Agent Task';
      case 'history':
        return 'Task Execution History';
      case 'agents':
        return 'Multi-Agent Mesh Workspace';
      case 'browser':
        return 'Live Browser Automation Monitor';
      case 'library':
        return 'Structured Research Knowledge Library';
      case 'reports':
        return 'Reports & Artifact Downloads';
      case 'approvals':
        return 'Human-in-the-Loop Approval Center';
      case 'settings':
        return 'Platform & Engine Configuration';
      default:
        return 'NEXORA Platform';
    }
  };

  return (
    <header className="h-20 border-b border-nexora-border/60 bg-nexora-dark/80 backdrop-blur-md sticky top-0 z-20 px-8 flex items-center justify-between">
      {/* Page Title & Breadcrumb */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          {getTabTitle(currentTab)}
        </h1>
        <p className="text-xs text-nexora-muted font-medium">
          Autonomous Agentic AI Platform &bull; Think. Navigate. Execute.
        </p>
      </div>

      {/* Middle Search Bar */}
      <div className="hidden md:flex items-center relative w-80">
        <Search className="w-4 h-4 text-nexora-muted absolute left-3.5" />
        <input
          type="text"
          placeholder="Search tasks, agents, logs... (Ctrl+K)"
          className="w-full bg-nexora-navy/80 border border-nexora-border/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-nexora-muted focus:outline-none focus:border-nexora-primary/60 focus:ring-1 focus:ring-nexora-primary/40 transition-all"
        />
      </div>

      {/* Right Telemetry & Profile */}
      <div className="flex items-center gap-4">
        {/* Real Backend / DB Live Telemetry Pill */}
        <div className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-nexora-navy border border-nexora-border/70 text-xs">
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                health?.status === 'healthy' ? 'bg-nexora-success' : 'bg-nexora-warning'
              }`}
            />
            <span className="font-mono text-[11px] text-white">
              {health?.status === 'healthy' ? 'SYSTEM 200 OK' : 'SYSTEM PENDING'}
            </span>
          </div>

          <div className="w-[1px] h-3 bg-nexora-border" />

          <div className="flex items-center gap-1 text-nexora-muted font-mono text-[11px]">
            <Database className="w-3.5 h-3.5 text-nexora-secondary" />
            <span>
              {health?.database.status === 'connected'
                ? `${health.database.latency_ms}ms`
                : 'Offline'}
            </span>
          </div>

          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-1 text-nexora-muted hover:text-white transition-colors"
            title="Refresh System Health"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-nexora-primary' : ''}`} />
          </button>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl text-nexora-muted hover:text-white hover:bg-nexora-card border border-transparent hover:border-nexora-border transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-nexora-secondary rounded-full shadow-glow-secondary" />
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-nexora-border/60">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-nexora-primary to-nexora-secondary p-[1px]">
            <div className="w-full h-full bg-nexora-dark rounded-[11px] flex items-center justify-center font-bold text-xs text-white">
              EX
            </div>
          </div>
          <div className="hidden xl:flex flex-col">
            <span className="text-xs font-semibold text-white leading-tight">ERONIX</span>
            <span className="text-[10px] text-nexora-muted font-mono">System Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
};

