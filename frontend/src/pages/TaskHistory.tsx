import React, { useState } from 'react';
import {
  History,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  RotateCw,
  Clock,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { Task, TaskMode, TaskStatus } from '../types';
import { api } from '../services/api';

interface TaskHistoryProps {
  tasks: Task[];
  loading: boolean;
  onRefresh: () => void;
  onSelectTask: (taskId: string) => void;
}

export const TaskHistory: React.FC<TaskHistoryProps> = ({
  tasks,
  loading,
  onRefresh,
  onSelectTask,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [modeFilter, setModeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.instruction.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesMode = modeFilter === 'ALL' || t.task_mode === modeFilter;
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;

    return matchesSearch && matchesMode && matchesStatus;
  });

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete task ${id}?`)) return;

    try {
      setDeletingId(id);
      await api.deleteTask(id);
      onRefresh();
    } catch (err) {
      alert('Failed to delete task: ' + err);
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'completed':
        return 'bg-nexora-success/20 text-nexora-success border-nexora-success/30';
      case 'running':
      case 'planning':
        return 'bg-nexora-secondary/20 text-nexora-secondary border-nexora-secondary/30';
      case 'failed':
        return 'bg-nexora-error/20 text-nexora-error border-nexora-error/30';
      default:
        return 'bg-nexora-warning/20 text-nexora-warning border-nexora-warning/30';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-nexora-secondary" />
            <span>Task Execution History</span>
          </h2>
          <p className="text-xs text-nexora-muted mt-0.5">
            Real task telemetry and artifact execution records persisted in MySQL 8.0.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-nexora-card border border-nexora-border text-xs font-semibold text-white flex items-center gap-2 hover:bg-nexora-navy transition-all"
        >
          <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-nexora-primary' : ''}`} />
          <span>Refresh Database</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-nexora-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title, instruction, or task ID..."
            className="w-full bg-nexora-card border border-nexora-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-nexora-muted focus:outline-none focus:border-nexora-primary focus:ring-1 focus:ring-nexora-primary transition-all font-sans"
          />
        </div>

        {/* Mode Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-nexora-muted" />
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="bg-nexora-card border border-nexora-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-nexora-primary font-mono"
          >
            <option value="ALL">All Modes</option>
            <option value="Research">Research Mode</option>
            <option value="Web Execution">Web Execution</option>
            <option value="Hybrid">Hybrid Mode</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-nexora-card border border-nexora-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-nexora-primary font-mono"
          >
            <option value="ALL">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="running">Running</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Task Table */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-xl bg-nexora-card/50 border border-dashed border-nexora-border/80 p-12 text-center space-y-2">
          <History className="w-8 h-8 text-nexora-muted mx-auto" />
          <p className="text-sm font-semibold text-white">No tasks match your filters</p>
          <p className="text-xs text-nexora-muted">Total tasks in MySQL database: {tasks.length}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-nexora-border/70 bg-nexora-card/70 shadow-glass">
          <table className="w-full text-left text-xs">
            <thead className="bg-nexora-navy/80 text-nexora-muted font-mono uppercase tracking-wider border-b border-nexora-border/60">
              <tr>
                <th className="px-4 py-3">Task ID</th>
                <th className="px-4 py-3">Title & Objective</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Browser</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nexora-border/40">
              {filteredTasks.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => onSelectTask(t.id)}
                  className="hover:bg-nexora-navy/60 cursor-pointer transition-colors group"
                >
                  <td className="px-4 py-3 font-mono text-nexora-muted text-[11px] truncate max-w-[110px]">
                    {t.id}
                  </td>
                  <td className="px-4 py-3 max-w-[280px]">
                    <div className="font-semibold text-white truncate group-hover:text-nexora-secondary transition-colors">
                      {t.title}
                    </div>
                    <div className="text-[11px] text-nexora-muted truncate font-sans">
                      {t.instruction}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-nexora-primary/20 text-nexora-primary border border-nexora-primary/30">
                      {t.task_mode}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-nexora-muted">
                    {t.browser_mode}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    <span className={`px-2 py-0.5 rounded text-[10px] border ${getStatusBadge(t.status)}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[10px] text-nexora-muted">
                    {new Date(t.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onSelectTask(t.id)}
                        className="p-1.5 rounded-lg text-nexora-muted hover:text-white hover:bg-nexora-navy transition-colors"
                        title="View Details"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(t.id, e)}
                        disabled={deletingId === t.id}
                        className="p-1.5 rounded-lg text-nexora-muted hover:text-nexora-error hover:bg-nexora-error/10 transition-colors"
                        title="Delete Task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

