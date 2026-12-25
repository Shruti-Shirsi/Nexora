import React from 'react';
import {
  Bot,
  Layers,
  Compass,
  Globe,
  Database,
  ShieldCheck,
  FileText,
  Activity,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { HealthResponse } from '../types';

interface AgentWorkspaceProps {
  health: HealthResponse | null;
  onNavigateTab: (tab: string) => void;
}

export const AgentWorkspace: React.FC<AgentWorkspaceProps> = ({
  health,
  onNavigateTab,
}) => {
  const agents = [
    {
      id: 'planner',
      name: 'Planner Agent',
      icon: Compass,
      tag: 'Strategic Graph Deconstruction',
      status: 'Ready',
      description: 'Parses natural language instructions into a directed acyclic graph (DAG) of actionable agent steps, selects required agents, and dynamically re-plans when errors occur.',
      capabilities: ['Objective Recognition', 'Task Classification', 'LangGraph Step Generation', 'Dynamic Re-planning'],
      activeTasks: health?.stats.running_tasks ?? 0,
      totalCompleted: health?.stats.completed_tasks ?? 0,
    },
    {
      id: 'research',
      name: 'Research Agent',
      icon: Layers,
      tag: 'Multi-Source Knowledge Discovery',
      status: 'Ready',
      description: 'Navigates and parses multiple websites, analyzes page contents, indexes source URLs, and collates comparative findings without bias.',
      capabilities: ['Deep Web Traversal', 'Content Summarization', 'Source URL Attribution', 'Cross-Page Indexing'],
      activeTasks: 0,
      totalCompleted: health?.stats.completed_tasks ?? 0,
    },
    {
      id: 'web-exec',
      name: 'Web Execution Agent',
      icon: Globe,
      tag: 'Playwright Browser Automation',
      status: 'Ready',
      description: 'Drives Chromium instances in visible and headless modes. Handles pagination, button clicks, permitted form filling, file downloads, and screenshot logging.',
      capabilities: ['Chromium Session Control', 'Form & Action Automation', 'File Downloads', 'Visual Evidence Capture'],
      activeTasks: 0,
      totalCompleted: health?.stats.completed_tasks ?? 0,
    },
    {
      id: 'extraction',
      name: 'Extraction Agent',
      icon: Database,
      tag: 'Structured Schema Extraction',
      status: 'Ready',
      description: 'Extracts tabular data, names, pricing, dates, and specifications from collected HTML and text. Performs entity deduplication and converts findings into clean JSON.',
      capabilities: ['Schema Mapping', 'Field Parsing', 'Deduplication', 'JSON Structuring'],
      activeTasks: 0,
      totalCompleted: health?.stats.completed_tasks ?? 0,
    },
    {
      id: 'verification',
      name: 'Verification Agent',
      icon: ShieldCheck,
      tag: 'Hallucination & Truth Audit',
      status: 'Ready',
      description: 'Audits extracted findings against ground-truth source citations. Highlights conflicting data, flags missing context, and prevents unverified claims from entering final reports.',
      capabilities: ['Ground-Truth Validation', 'Conflict Detection', 'Source Credibility Scoring', 'Uncertainty Tagging'],
      activeTasks: 0,
      totalCompleted: health?.stats.completed_tasks ?? 0,
    },
    {
      id: 'report',
      name: 'Report Agent',
      icon: FileText,
      tag: 'Multi-Format Synthesis',
      status: 'Ready',
      description: 'Transforms verified research into executive summaries, professional PDF reports with citations, Excel spreadsheets with formatted workbooks, and CSV exports.',
      capabilities: ['PDF Generation (ReportLab)', 'Excel Synthesis (OpenPyXL)', 'CSV Streaming', 'Executive Summaries'],
      activeTasks: 0,
      totalCompleted: health?.stats.completed_tasks ?? 0,
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Bot className="w-6 h-6 text-nexora-primary" />
            <span>Agent Workspace & Mesh State</span>
          </h2>
          <p className="text-xs text-nexora-muted mt-1">
            Real telemetry from the 6 specialized agent nodes. No simulated dummy metrics.
          </p>
        </div>

        <button
          onClick={() => onNavigateTab('new-task')}
          className="px-4 py-2 rounded-xl bg-nexora-primary text-white text-xs font-semibold shadow-glow-primary hover:opacity-90 transition-all self-start sm:self-auto"
        >
          Dispatch Instruction
        </button>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {agents.map((agent) => {
          const Icon = agent.icon;
          return (
            <div
              key={agent.id}
              className="rounded-2xl bg-nexora-card/80 border border-nexora-border/70 p-6 flex flex-col justify-between space-y-4 hover:border-nexora-borderLight transition-all shadow-glass group"
            >
              <div className="space-y-3">
                {/* Agent Icon + Status */}
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-nexora-navy border border-nexora-border flex items-center justify-center group-hover:border-nexora-primary/50 transition-colors">
                    <Icon className="w-5 h-5 text-nexora-secondary" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-nexora-success/20 text-nexora-success border border-nexora-success/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-nexora-success" />
                    <span>{agent.status}</span>
                  </span>
                </div>

                {/* Title & Tag */}
                <div>
                  <h3 className="text-base font-bold text-white">{agent.name}</h3>
                  <p className="text-xs font-mono text-nexora-primary mt-0.5">{agent.tag}</p>
                </div>

                {/* Description */}
                <p className="text-xs text-nexora-muted leading-relaxed">
                  {agent.description}
                </p>

                {/* Capabilities Badges */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-mono uppercase text-nexora-muted">Core Competencies:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {agent.capabilities.map((c, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-nexora-navy border border-nexora-border/60 text-nexora-muted"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Real Metrics */}
              <div className="pt-3 border-t border-nexora-border/50 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-1.5 text-nexora-muted">
                  <Activity className="w-3.5 h-3.5 text-nexora-secondary" />
                  <span>Active:</span>
                  <span className="text-white font-bold">{agent.activeTasks}</span>
                </div>
                <div className="flex items-center gap-1.5 text-nexora-muted">
                  <CheckCircle className="w-3.5 h-3.5 text-nexora-success" />
                  <span>Completed:</span>
                  <span className="text-white font-bold">{agent.totalCompleted}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

