import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
  FileText,
  FileSpreadsheet,
  FileCode,
  FileArchive,
  Download,
  Image,
  ExternalLink,
  Eye,
  Bot,
  Activity,
  Layers,
  Terminal,
  ShieldCheck,
  Globe
} from 'lucide-react';
import type { Task, TaskStep } from '../types';
import { api, ArtifactItem } from '../services/api';

interface TaskExecutionWorkspaceProps {
  taskId: string;
  onClose: () => void;
  onRefreshAll: () => void;
}

export const TaskExecutionWorkspace: React.FC<TaskExecutionWorkspaceProps> = ({
  taskId,
  onClose,
  onRefreshAll,
}) => {
  const [task, setTask] = useState<Task | null>(null);
  const [steps, setSteps] = useState<TaskStep[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [artifacts, setArtifacts] = useState<ArtifactItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [retrying, setRetrying] = useState<boolean>(false);

  const fetchTaskDetails = async () => {
    try {
      const [tData, sData, lData, aData] = await Promise.all([
        api.getTask(taskId),
        api.getTaskSteps(taskId),
        api.getTaskLogs(taskId),
        api.listArtifacts({ task_id: taskId }),
      ]);
      setTask(tData);
      setSteps(sData);
      setLogs(lData);
      setArtifacts(aData);
    } catch (err) {
      console.error('Error fetching task details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskDetails();
    // Live polling while in-flight
    const interval = setInterval(() => {
      if (task?.status === 'pending' || task?.status === 'running' || task?.status === 'planning') {
        fetchTaskDetails();
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [taskId, task?.status]);

  const handleRetry = async () => {
    try {
      setRetrying(true);
      await api.retryTask(taskId);
      await fetchTaskDetails();
      onRefreshAll();
    } catch (err) {
      alert('Failed to retry task: ' + err);
    } finally {
      setRetrying(false);
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'completed':
        return 'bg-nexora-success/20 text-nexora-success border-nexora-success/30';
      case 'running':
      case 'planning':
      case 'in_progress':
        return 'bg-nexora-secondary/20 text-nexora-secondary border-nexora-secondary/30';
      case 'failed':
        return 'bg-nexora-error/20 text-nexora-error border-nexora-error/30';
      default:
        return 'bg-nexora-warning/20 text-nexora-warning border-nexora-warning/30';
    }
  };

  if (!task && loading) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
        <div className="rounded-2xl bg-nexora-card border border-nexora-border p-8 text-center space-y-3">
          <Activity className="w-8 h-8 text-nexora-secondary animate-spin mx-auto" />
          <p className="text-sm font-semibold text-white">Connecting to Task Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-5xl bg-nexora-dark border border-nexora-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-nexora-navy border-b border-nexora-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-nexora-primary/20 border border-nexora-primary/40 flex items-center justify-center text-nexora-primary">
              <Bot className="w-4 h-4 text-nexora-secondary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white truncate max-w-md">{task?.title}</h3>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${getStatusBadge(task?.status)}`}>
                  {task?.status}
                </span>
              </div>
              <p className="text-[11px] font-mono text-nexora-muted">UUID: {task?.id}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {task?.status === 'failed' && (
              <button
                onClick={handleRetry}
                disabled={retrying}
                className="px-3 py-1.5 rounded-lg bg-nexora-primary/20 hover:bg-nexora-primary/30 border border-nexora-primary text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${retrying ? 'animate-spin' : ''}`} />
                <span>Retry</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-nexora-muted hover:text-white hover:bg-nexora-card transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-xl bg-nexora-card/60 border border-nexora-border/60 p-3">
              <span className="text-[10px] text-nexora-muted font-mono uppercase">Task Mode</span>
              <p className="text-xs font-bold text-white mt-0.5">{task?.task_mode}</p>
            </div>
            <div className="rounded-xl bg-nexora-card/60 border border-nexora-border/60 p-3">
              <span className="text-[10px] text-nexora-muted font-mono uppercase">Browser Mode</span>
              <p className="text-xs font-bold text-white mt-0.5">{task?.browser_mode}</p>
            </div>
            <div className="rounded-xl bg-nexora-card/60 border border-nexora-border/60 p-3">
              <span className="text-[10px] text-nexora-muted font-mono uppercase">Created</span>
              <p className="text-xs font-bold text-white mt-0.5">
                {task?.created_at ? new Date(task.created_at).toLocaleTimeString() : 'N/A'}
              </p>
            </div>
            <div className="rounded-xl bg-nexora-card/60 border border-nexora-border/60 p-3">
              <span className="text-[10px] text-nexora-muted font-mono uppercase">Artifacts</span>
              <p className="text-xs font-bold text-nexora-secondary mt-0.5">{artifacts.length} generated</p>
            </div>
          </div>

          {/* User Instruction */}
          <div className="rounded-xl bg-nexora-card/40 border border-nexora-border/70 p-4 space-y-1">
            <span className="text-[10px] font-mono text-nexora-muted uppercase font-bold">Original Natural-Language Instruction</span>
            <p className="text-xs text-nexora-text leading-relaxed font-sans">{task?.instruction}</p>
          </div>

          {/* Result Summary */}
          {task?.result_summary && (
            <div className="rounded-xl bg-gradient-to-r from-nexora-primary/10 via-nexora-card to-nexora-navy border border-nexora-primary/30 p-5 space-y-2">
              <div className="flex items-center gap-2 text-nexora-secondary">
                <CheckCircle2 className="w-4 h-4" />
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider">Executive Synthesis Result</h4>
              </div>
              <p className="text-xs text-white leading-relaxed">{task.result_summary}</p>
            </div>
          )}

          {/* LangGraph Stages / Steps Timeline */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white font-mono uppercase flex items-center gap-2">
              <Layers className="w-4 h-4 text-nexora-primary" />
              <span>LangGraph Execution Stages ({steps.length})</span>
            </h4>

            <div className="space-y-2">
              {steps.map((st) => (
                <div
                  key={st.id}
                  className="rounded-xl bg-nexora-card/80 border border-nexora-border/60 p-3.5 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-nexora-navy border border-nexora-border flex items-center justify-center text-xs font-mono font-bold text-white flex-shrink-0">
                      {st.step_number}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{st.agent_name}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${getStatusBadge(st.status)}`}>
                          {st.status}
                        </span>
                      </div>
                      <p className="text-xs text-nexora-muted mt-0.5">{st.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Generated Artifacts / Downloads */}
          {artifacts.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white font-mono uppercase flex items-center gap-2">
                  <Download className="w-4 h-4 text-nexora-secondary" />
                  <span>Generated Deliverables & Evidence ({artifacts.length})</span>
                </h4>
                <a
                  href={api.getTaskZipUrl(taskId)}
                  download
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold hover:bg-amber-500/30 transition-all"
                  title="Download all formats bundled in a single ZIP"
                >
                  <FileArchive className="w-3.5 h-3.5" />
                  <span>Download All as ZIP</span>
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {artifacts.map((art) => (
                  <div
                    key={art.id}
                    className="rounded-xl bg-nexora-card/80 border border-nexora-border/60 p-3.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      {art.file_type === 'pdf' && <FileText className="w-5 h-5 text-nexora-primary flex-shrink-0" />}
                      {art.file_type === 'xlsx' && <FileSpreadsheet className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
                      {art.file_type === 'docx' && <FileCode className="w-5 h-5 text-blue-400 flex-shrink-0" />}
                      {art.file_type === 'csv' && <FileText className="w-5 h-5 text-cyan-400 flex-shrink-0" />}
                      {art.file_type === 'zip' && <FileArchive className="w-5 h-5 text-amber-400 flex-shrink-0" />}
                      {art.file_type === 'screenshot' && <Image className="w-5 h-5 text-purple-400 flex-shrink-0" />}
                      <div className="truncate">
                        <p className="text-xs font-bold text-white truncate">{art.file_name}</p>
                        <p className="text-[10px] text-nexora-muted font-mono uppercase">{art.file_type} &bull; {art.writing_style || 'Simple'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {(art.file_type === 'pdf' || art.file_type === 'screenshot') && (
                        <a
                          href={api.getArtifactDownloadUrl(art.id, true)}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-nexora-navy border border-nexora-border text-nexora-secondary hover:text-white hover:border-nexora-secondary transition-all"
                          title="View on site without downloading"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <a
                        href={api.getArtifactDownloadUrl(art.id)}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-nexora-navy border border-nexora-border text-nexora-muted hover:text-white hover:border-nexora-primary transition-all"
                        title="Download File"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Action Logs Console */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white font-mono uppercase flex items-center gap-2">
              <Terminal className="w-4 h-4 text-nexora-primary" />
              <span>Multi-Agent Event Stream ({logs.length})</span>
            </h4>

            <div className="rounded-xl bg-nexora-dark border border-nexora-border p-3 font-mono text-[11px] max-h-48 overflow-y-auto space-y-1.5 text-nexora-muted">
              {logs.length === 0 ? (
                <p className="text-nexora-muted">Awaiting action events from LangGraph state machine...</p>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-2">
                    <span className="text-nexora-secondary flex-shrink-0">[{log.agent_name}]</span>
                    <span className="text-white flex-1">{log.action_description}</span>
                    <span className="text-[10px] text-nexora-muted flex-shrink-0">
                      {log.created_at ? new Date(log.created_at).toLocaleTimeString() : ''}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

