import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  Check,
  X,
  Lock,
  Clock,
  RotateCw
} from 'lucide-react';
import { api, ApprovalItem } from '../services/api';

export const Approvals: React.FC = () => {
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchApprovals = async () => {
    try {
      setLoading(true);
      const data = await api.listApprovals();
      setApprovals(data);
    } catch (err) {
      console.error('Error fetching approvals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      setProcessingId(id);
      await api.approveAction(id);
      await fetchApprovals();
    } catch (err) {
      alert('Approval action failed: ' + err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    try {
      setProcessingId(id);
      await api.rejectAction(id);
      await fetchApprovals();
    } catch (err) {
      alert('Rejection action failed: ' + err);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-nexora-warning" />
            <span>Human-in-the-Loop (HITL) Approval Center</span>
          </h2>
          <p className="text-xs text-nexora-muted mt-1">
            Explicit operator authorization required before executing external writes, form submissions, or modifying state.
          </p>
        </div>

        <button
          onClick={fetchApprovals}
          disabled={loading}
          className="self-start sm:self-auto p-2 rounded-xl bg-nexora-card border border-nexora-border text-nexora-muted hover:text-white transition-colors"
          title="Refresh Approvals"
        >
          <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin text-nexora-primary' : ''}`} />
        </button>
      </div>

      {/* Safety Policy Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-nexora-navy to-nexora-card border border-nexora-border/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-nexora-warning/20 border border-nexora-warning/40 flex items-center justify-center flex-shrink-0 text-nexora-warning">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Autonomous Safety Protocol Active</h3>
            <p className="text-xs text-nexora-muted mt-1 leading-relaxed">
              Sensitive operations (orders, form submissions, publishing) automatically pause and request human validation.
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-mono bg-nexora-success/20 text-nexora-success border border-nexora-success/30 self-start sm:self-auto">
          POLICY: STRICT_HITL
        </span>
      </div>

      {/* Approvals List */}
      {approvals.length === 0 ? (
        <div className="rounded-2xl bg-nexora-card/60 border border-dashed border-nexora-border/80 p-12 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-nexora-success mx-auto" />
          <h4 className="text-sm font-semibold text-white">No Actions Awaiting Approval</h4>
          <p className="text-xs text-nexora-muted max-w-md mx-auto">
            All agent operations are within permitted read-only boundaries. If an agent encounters a sensitive form or external action, it will pause and appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {approvals.map((appr) => (
            <div
              key={appr.id}
              className="rounded-xl bg-nexora-card border border-nexora-border/70 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-glass"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                    appr.status === 'pending'
                      ? 'bg-nexora-warning/20 text-nexora-warning border border-nexora-warning/30'
                      : appr.status === 'approved'
                      ? 'bg-nexora-success/20 text-nexora-success border border-nexora-success/30'
                      : 'bg-nexora-error/20 text-nexora-error border border-nexora-error/30'
                  }`}>
                    {appr.status}
                  </span>
                  <span className="text-[11px] font-mono text-nexora-muted">Task: {appr.task_id}</span>
                </div>
                <h4 className="text-sm font-bold text-white">{appr.action_description}</h4>
                <p className="text-[11px] text-nexora-muted">Requested at: {new Date(appr.created_at).toLocaleString()}</p>
              </div>

              {appr.status === 'pending' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReject(appr.id)}
                    disabled={processingId === appr.id}
                    className="px-4 py-2 rounded-xl bg-nexora-error/20 hover:bg-nexora-error/30 text-nexora-error border border-nexora-error/40 text-xs font-semibold flex items-center gap-1.5 transition-all"
                  >
                    <X className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                  <button
                    onClick={() => handleApprove(appr.id)}
                    disabled={processingId === appr.id}
                    className="px-4 py-2 rounded-xl bg-nexora-success hover:bg-nexora-success/90 text-white text-xs font-semibold flex items-center gap-1.5 shadow-glow-primary transition-all"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve Action</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
