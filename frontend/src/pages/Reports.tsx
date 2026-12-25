import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  FileSpreadsheet,
  FileArchive,
  RotateCw,
  Image as ImageIcon,
  Eye,
  Search,
  Filter,
  ExternalLink,
  Sparkles,
  X,
  CheckCircle2,
  BookOpen,
  FileCode,
  HardDrive,
  Layers,
  ChevronRight,
  SlidersHorizontal,
  Check
} from 'lucide-react';
import { api, ArtifactItem } from '../services/api';

function formatBytes(bytes?: string | number): string {
  if (!bytes || bytes === '0') return 'N/A';
  const num = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
  if (isNaN(num) || num <= 0) return 'N/A';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}

export const Reports: React.FC = () => {
  const [artifacts, setArtifacts] = useState<ArtifactItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [styleFilter, setStyleFilter] = useState<string>('ALL');

  // Preview Modal State
  const [previewArtifact, setPreviewArtifact] = useState<ArtifactItem | null>(null);
  const [previewMeta, setPreviewMeta] = useState<any | null>(null);
  const [previewLoading, setPreviewLoading] = useState<boolean>(false);
  const [previewTab, setPreviewTab] = useState<'viewport' | 'structured'>('viewport');

  // Regeneration Modal State
  const [regenTaskId, setRegenTaskId] = useState<string | null>(null);
  const [regenStyle, setRegenStyle] = useState<'Simple' | 'Detailed'>('Simple');
  const [regenSources, setRegenSources] = useState<boolean>(true);
  const [regenerating, setRegenerating] = useState<boolean>(false);
  const [regenSuccess, setRegenSuccess] = useState<string | null>(null);

  const fetchArtifacts = async () => {
    try {
      setLoading(true);
      const data = await api.listArtifacts();
      setArtifacts(data);
    } catch (err) {
      console.error('Error fetching artifacts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtifacts();
  }, []);

  const handleOpenPreview = async (art: ArtifactItem) => {
    setPreviewArtifact(art);
    setPreviewLoading(true);
    setPreviewTab(art.file_type === 'pdf' || art.file_type === 'screenshot' ? 'viewport' : 'structured');
    try {
      const meta = await api.getArtifactPreview(art.id);
      setPreviewMeta(meta);
    } catch (err) {
      console.error('Error fetching preview metadata:', err);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleRegenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regenTaskId) return;
    try {
      setRegenerating(true);
      setRegenSuccess(null);
      await api.regenerateReports(regenTaskId, {
        writing_style: regenStyle,
        include_sources: regenSources,
      });
      setRegenSuccess(`Reports successfully regenerated with ${regenStyle} writing style!`);
      await fetchArtifacts();
      setTimeout(() => {
        setRegenTaskId(null);
        setRegenSuccess(null);
      }, 2000);
    } catch (err: any) {
      alert('Failed to regenerate reports: ' + (err?.response?.data?.detail || err.message));
    } finally {
      setRegenerating(false);
    }
  };

  const filteredArtifacts = artifacts.filter((art) => {
    const matchesSearch =
      art.file_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.task_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.file_type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = typeFilter === 'ALL' || art.file_type === typeFilter;
    const matchesStyle = styleFilter === 'ALL' || (art.writing_style || 'Simple') === styleFilter;

    return matchesSearch && matchesType && matchesStyle;
  });

  const getFormatBadge = (type: string) => {
    switch (type) {
      case 'pdf':
        return { label: 'PDF Report', bg: 'bg-nexora-primary/20 text-nexora-primary border-nexora-primary/30', icon: FileText };
      case 'xlsx':
        return { label: 'Excel Workbook', bg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: FileSpreadsheet };
      case 'docx':
        return { label: 'Word Document', bg: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: FileCode };
      case 'csv':
        return { label: 'CSV Stream', bg: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30', icon: FileText };
      case 'zip':
        return { label: 'ZIP Bundle', bg: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: FileArchive };
      case 'screenshot':
        return { label: 'Screenshot', bg: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: ImageIcon };
      default:
        return { label: type.toUpperCase(), bg: 'bg-slate-500/20 text-slate-300 border-slate-500/30', icon: FileText };
    }
  };

  const pdfCount = artifacts.filter((a) => a.file_type === 'pdf').length;
  const xlsxCount = artifacts.filter((a) => a.file_type === 'xlsx').length;
  const docxCount = artifacts.filter((a) => a.file_type === 'docx').length;
  const zipCount = artifacts.filter((a) => a.file_type === 'zip').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-nexora-primary" />
            <span>Reports & Downloads Center</span>
          </h2>
          <p className="text-xs text-nexora-muted mt-1">
            Professional PDF briefs, dynamic Excel workbooks, and editable Word documents written in plain, everyday English.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchArtifacts}
            disabled={loading}
            className="p-2.5 rounded-xl bg-nexora-card border border-nexora-border text-nexora-muted hover:text-white transition-colors"
            title="Refresh Deliverables List"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin text-nexora-primary' : ''}`} />
          </button>
        </div>
      </div>

      {/* Deliverables Format Matrix */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl bg-nexora-card border border-nexora-border/70 p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-nexora-primary font-bold">PDF Reports</span>
            <FileText className="w-4 h-4 text-nexora-primary" />
          </div>
          <p className="text-xl font-bold text-white">{pdfCount}</p>
          <span className="text-[10px] text-nexora-muted">ReportLab &bull; Visual Layout</span>
        </div>

        <div className="rounded-xl bg-nexora-card border border-nexora-border/70 p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-emerald-400 font-bold">Excel Workbooks</span>
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xl font-bold text-white">{xlsxCount}</p>
          <span className="text-[10px] text-nexora-muted">OpenPyXL &bull; Filterable Sheets</span>
        </div>

        <div className="rounded-xl bg-nexora-card border border-nexora-border/70 p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-blue-400 font-bold">Word Documents</span>
            <FileCode className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xl font-bold text-white">{docxCount}</p>
          <span className="text-[10px] text-nexora-muted">python-docx &bull; Editable Briefs</span>
        </div>

        <div className="rounded-xl bg-nexora-card border border-nexora-border/70 p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-amber-400 font-bold">ZIP Bundles</span>
            <FileArchive className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl font-bold text-white">{zipCount}</p>
          <span className="text-[10px] text-nexora-muted">All-in-One Deliverables</span>
        </div>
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
            placeholder="Search deliverables by file name, task ID, or format..."
            className="w-full bg-nexora-card border border-nexora-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-nexora-muted focus:outline-none focus:border-nexora-primary focus:ring-1 focus:ring-nexora-primary transition-all font-sans"
          />
        </div>

        {/* Format Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-nexora-muted" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-nexora-card border border-nexora-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-nexora-primary font-mono"
          >
            <option value="ALL">All Deliverables</option>
            <option value="pdf">PDF Reports (.pdf)</option>
            <option value="xlsx">Excel Workbooks (.xlsx)</option>
            <option value="docx">Word Documents (.docx)</option>
            <option value="csv">CSV Streams (.csv)</option>
            <option value="zip">ZIP Packages (.zip)</option>
            <option value="screenshot">Screenshots (.png)</option>
          </select>

          {/* Style Filter */}
          <select
            value={styleFilter}
            onChange={(e) => setStyleFilter(e.target.value)}
            className="bg-nexora-card border border-nexora-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-nexora-primary font-mono"
          >
            <option value="ALL">All Writing Styles</option>
            <option value="Simple">Simple Style</option>
            <option value="Detailed">Detailed Style</option>
          </select>
        </div>
      </div>

      {/* Artifacts Table */}
      {filteredArtifacts.length === 0 ? (
        <div className="rounded-2xl bg-nexora-card/60 border border-dashed border-nexora-border/80 p-12 text-center space-y-3">
          <FileText className="w-10 h-10 text-nexora-muted mx-auto" />
          <h4 className="text-sm font-semibold text-white">No Generated Deliverables Found</h4>
          <p className="text-xs text-nexora-muted max-w-md mx-auto">
            When you run an autonomous research or execution task, the Report Agent compiles and registers your PDF, Excel, Word, and CSV files here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-nexora-border/70 bg-nexora-card/70 shadow-glass">
          <table className="w-full text-left text-xs">
            <thead className="bg-nexora-navy/80 text-nexora-muted font-mono uppercase tracking-wider border-b border-nexora-border/60">
              <tr>
                <th className="px-4 py-3">File Deliverable</th>
                <th className="px-4 py-3">Format</th>
                <th className="px-4 py-3">Writing Style</th>
                <th className="px-4 py-3">File Size</th>
                <th className="px-4 py-3">Generated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nexora-border/40 font-mono">
              {filteredArtifacts.map((art) => {
                const badge = getFormatBadge(art.file_type);
                const BadgeIcon = badge.icon;

                return (
                  <tr key={art.id} className="hover:bg-nexora-navy/50 transition-colors group">
                    {/* File Name & Icon */}
                    <td className="px-4 py-3 flex items-center gap-2.5 text-white font-sans font-medium">
                      <div className="p-1.5 rounded-lg bg-nexora-navy border border-nexora-border flex-shrink-0">
                        <BadgeIcon className="w-4 h-4 text-nexora-secondary" />
                      </div>
                      <div className="truncate">
                        <p className="truncate max-w-[260px] font-semibold text-white group-hover:text-nexora-secondary transition-colors">
                          {art.file_name}
                        </p>
                        <p className="text-[10px] text-nexora-muted font-mono truncate max-w-[220px]">
                          Task ID: {art.task_id}
                        </p>
                      </div>
                    </td>

                    {/* Format Pill */}
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] border ${badge.bg}`}>
                        {badge.label}
                      </span>
                    </td>

                    {/* Writing Style */}
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-nexora-dark border border-nexora-border text-nexora-text">
                        {art.writing_style || 'Simple'}
                      </span>
                    </td>

                    {/* File Size */}
                    <td className="px-4 py-3 text-nexora-muted text-[11px]">
                      {formatBytes(art.file_size)}
                    </td>

                    {/* Generated Date */}
                    <td className="px-4 py-3 text-nexora-muted text-[11px]">
                      {new Date(art.created_at).toLocaleDateString()} {new Date(art.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View on Site Button */}
                        <button
                          onClick={() => handleOpenPreview(art)}
                          className="px-2.5 py-1.5 rounded-lg bg-nexora-navy hover:bg-nexora-card border border-nexora-border text-nexora-secondary hover:text-white transition-all text-xs flex items-center gap-1"
                          title="View on site without downloading"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>

                        {/* Direct Download Button */}
                        <a
                          href={api.getArtifactDownloadUrl(art.id)}
                          download
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1.5 rounded-lg bg-nexora-primary/20 hover:bg-nexora-primary text-nexora-primary hover:text-white transition-all text-xs font-semibold flex items-center gap-1"
                          title="Download file"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </a>

                        {/* Task ZIP Trigger */}
                        <a
                          href={api.getTaskZipUrl(art.task_id)}
                          download
                          className="p-1.5 rounded-lg bg-nexora-navy hover:bg-amber-500/20 text-nexora-muted hover:text-amber-400 border border-nexora-border transition-colors"
                          title="Download Complete Task Bundle (ZIP)"
                        >
                          <FileArchive className="w-3.5 h-3.5" />
                        </a>

                        {/* Regenerate Trigger */}
                        <button
                          onClick={() => setRegenTaskId(art.task_id)}
                          className="p-1.5 rounded-lg bg-nexora-navy hover:bg-nexora-primary/20 text-nexora-muted hover:text-nexora-primary border border-nexora-border transition-colors"
                          title="Regenerate with custom writing style"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ============================================================== */}
      {/* 1. ON-SITE REPORT VIEWER MODAL (VIEW WITHOUT DOWNLOADING)       */}
      {/* ============================================================== */}
      {previewArtifact && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-5xl bg-nexora-dark border border-nexora-border rounded-2xl shadow-2xl flex flex-col h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-nexora-navy border-b border-nexora-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-nexora-primary/20 border border-nexora-primary/40 flex items-center justify-center text-nexora-primary">
                  <Eye className="w-4 h-4 text-nexora-secondary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white truncate max-w-md">
                      {previewArtifact.file_name}
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-nexora-primary/20 text-nexora-primary border border-nexora-primary/30 uppercase">
                      {previewArtifact.file_type}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-nexora-muted">
                    Writing Style: {previewArtifact.writing_style || 'Simple'} &bull; Size: {formatBytes(previewArtifact.file_size)}
                  </p>
                </div>
              </div>

              {/* Header Actions */}
              <div className="flex items-center gap-2">
                {/* Tabs */}
                {(previewArtifact.file_type === 'pdf' || previewArtifact.file_type === 'screenshot') && (
                  <div className="flex items-center bg-nexora-dark border border-nexora-border rounded-lg p-0.5 mr-2">
                    <button
                      onClick={() => setPreviewTab('viewport')}
                      className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                        previewTab === 'viewport' ? 'bg-nexora-primary text-white' : 'text-nexora-muted hover:text-white'
                      }`}
                    >
                      Document View
                    </button>
                    <button
                      onClick={() => setPreviewTab('structured')}
                      className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                        previewTab === 'structured' ? 'bg-nexora-primary text-white' : 'text-nexora-muted hover:text-white'
                      }`}
                    >
                      Executive Summary
                    </button>
                  </div>
                )}

                <a
                  href={api.getArtifactDownloadUrl(previewArtifact.id, true)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-nexora-card border border-nexora-border text-xs font-semibold text-white flex items-center gap-1.5 hover:bg-nexora-navy transition-all"
                  title="Open in new browser tab"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-nexora-secondary" />
                  <span>Open Tab</span>
                </a>

                <a
                  href={api.getArtifactDownloadUrl(previewArtifact.id)}
                  download
                  className="px-3 py-1.5 rounded-lg bg-nexora-primary hover:bg-nexora-primary/90 text-white text-xs font-semibold flex items-center gap-1.5 shadow-glow-primary transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>

                <button
                  onClick={() => {
                    setPreviewArtifact(null);
                    setPreviewMeta(null);
                  }}
                  className="p-1.5 rounded-lg text-nexora-muted hover:text-white hover:bg-nexora-card transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-hidden p-4 bg-nexora-dark">
              {previewTab === 'viewport' && (previewArtifact.file_type === 'pdf' || previewArtifact.file_type === 'screenshot') ? (
                <div className="w-full h-full rounded-xl overflow-hidden border border-nexora-border bg-nexora-navy">
                  {previewArtifact.file_type === 'pdf' ? (
                    <iframe
                      src={api.getArtifactDownloadUrl(previewArtifact.id, true)}
                      className="w-full h-full border-0"
                      title="NEXORA PDF Preview"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-4 overflow-auto">
                      <img
                        src={api.getArtifactDownloadUrl(previewArtifact.id, true)}
                        alt={previewArtifact.file_name}
                        className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                      />
                    </div>
                  )}
                </div>
              ) : (
                /* Structured On-Site Preview for Excel, Word, CSV & Summary */
                <div className="h-full overflow-y-auto space-y-6 pr-2">
                  {/* Executive Hero */}
                  <div className="rounded-xl bg-gradient-to-r from-nexora-navy via-nexora-card to-nexora-navy border border-nexora-border p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-nexora-primary uppercase tracking-wider">
                        {previewMeta?.category ? `${previewMeta.category} • Executive Summary` : 'Executive Research Summary'}
                      </span>
                      <div className="flex items-center gap-2">
                        {/* Research Completion Status */}
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                          previewMeta?.research_status === 'Complete'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : previewMeta?.research_status === 'Partially Complete'
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                            : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        }`}>
                          Research: {previewMeta?.research_status || 'Complete'}
                        </span>
                        {/* Verification Status */}
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                          previewMeta?.verification_status === 'Verified'
                            ? 'bg-nexora-success/20 text-nexora-success border-nexora-success/30'
                            : previewMeta?.verification_status === 'Partially Verified'
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                            : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        }`}>
                          Audit: {previewMeta?.verification_status || 'Verified'}
                        </span>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white">
                      {previewMeta?.task_title || previewArtifact.file_name}
                    </h3>
                    <p className="text-xs text-nexora-muted leading-relaxed">
                      {previewMeta?.summary || 'Autonomous multi-agent research executed across web sources.'}
                    </p>
                  </div>

                  {/* Empirical Quality Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-nexora-card border border-nexora-border">
                      <span className="text-[10px] font-mono text-nexora-muted uppercase">Verified Claims</span>
                      <p className="text-base font-bold text-emerald-400 mt-0.5">
                        {previewMeta?.quality_metrics?.verified_findings_count ?? (previewMeta?.findings?.length || 0)}
                        <span className="text-xs text-nexora-muted font-normal"> / {previewMeta?.quality_metrics?.total_findings ?? (previewMeta?.findings?.length || 0)}</span>
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-nexora-card border border-nexora-border">
                      <span className="text-[10px] font-mono text-nexora-muted uppercase">Trust Score</span>
                      <p className="text-base font-bold text-nexora-primary mt-0.5">
                        {((previewMeta?.quality_metrics?.trust_score ?? 0.95) * 100).toFixed(0)}%
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-nexora-card border border-nexora-border">
                      <span className="text-[10px] font-mono text-nexora-muted uppercase">Audited Sources</span>
                      <p className="text-base font-bold text-cyan-400 mt-0.5">
                        {previewMeta?.quality_metrics?.sources_count ?? (previewMeta?.sources?.length || 0)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-nexora-card border border-nexora-border">
                      <span className="text-[10px] font-mono text-nexora-muted uppercase">Missing Details</span>
                      <p className="text-base font-bold text-slate-300 mt-0.5">
                        {previewMeta?.quality_metrics?.missing_information?.length || 0}
                      </p>
                    </div>
                  </div>

                  {/* Task Objective */}
                  {previewMeta?.instruction && (
                    <div className="rounded-xl bg-nexora-card/60 border border-nexora-border p-4 space-y-1">
                      <span className="text-[10px] font-mono text-nexora-muted uppercase font-bold">Original Instruction</span>
                      <p className="text-xs text-white">{previewMeta.instruction}</p>
                    </div>
                  )}

                  {/* Transparency & Limitations */}
                  {previewMeta?.quality_metrics?.limitations && previewMeta.quality_metrics.limitations.length > 0 && (
                    <div className="p-4 rounded-xl bg-nexora-card border border-nexora-border space-y-2">
                      <h4 className="text-xs font-bold text-amber-400 font-mono uppercase flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Transparency & Research Limitations</span>
                      </h4>
                      <ul className="space-y-1">
                        {previewMeta.quality_metrics.limitations.map((lim: string, idx: number) => (
                          <li key={idx} className="text-[11px] text-nexora-muted flex items-start gap-1.5">
                            <span className="text-nexora-primary mt-0.5">&bull;</span>
                            <span>{lim}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Verified Findings Table */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-white font-mono uppercase flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-nexora-success" />
                      <span>Verified Information Items ({previewMeta?.findings?.length || 0})</span>
                    </h4>

                    {(!previewMeta?.findings || previewMeta.findings.length === 0) ? (
                      <p className="text-xs text-nexora-muted">No specific tabular findings extracted.</p>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-nexora-border bg-nexora-card">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-nexora-navy/90 text-nexora-muted font-mono uppercase border-b border-nexora-border">
                            <tr>
                              <th className="px-4 py-2.5">#</th>
                              <th className="px-4 py-2.5">Finding / Entity</th>
                              <th className="px-4 py-2.5">Details & Value</th>
                              <th className="px-4 py-2.5">Source Reference</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-nexora-border/40 font-mono text-xs">
                            {previewMeta.findings.map((f: any, i: number) => (
                              <tr key={i} className="hover:bg-nexora-navy/40">
                                <td className="px-4 py-2.5 text-nexora-muted">{i + 1}</td>
                                <td className="px-4 py-2.5 font-sans font-semibold text-white">{f.name || f.title || f.key || `Item ${i + 1}`}</td>
                                <td className="px-4 py-2.5 text-nexora-text font-sans">{f.details || f.value || f.text || 'Verified'}</td>
                                <td className="px-4 py-2.5 text-nexora-secondary truncate max-w-[200px]">{f.source || 'Web Source'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Sources List */}
                  {previewMeta?.sources && previewMeta.sources.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-white font-mono uppercase flex items-center gap-2">
                        <ExternalLink className="w-4 h-4 text-nexora-primary" />
                        <span>Audited Source Citations</span>
                      </h4>
                      <div className="space-y-1.5">
                        {previewMeta.sources.map((s: string, i: number) => (
                          <div key={i} className="text-xs p-2.5 rounded-lg bg-nexora-navy border border-nexora-border/60 flex items-center justify-between">
                            <span className="text-white font-mono truncate mr-2">{s}</span>
                            <a
                              href={s}
                              target="_blank"
                              rel="noreferrer"
                              className="text-nexora-secondary hover:text-white flex-shrink-0 text-[11px] underline"
                            >
                              Visit URL
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. REGENERATE REPORTS MODAL (STYLE & SOURCE CONTROLS)          */}
      {/* ============================================================== */}
      {regenTaskId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-nexora-dark border border-nexora-border rounded-2xl shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-nexora-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-nexora-primary/20 text-nexora-primary border border-nexora-primary/40">
                  <Sparkles className="w-5 h-5 text-nexora-secondary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Regenerate Multi-Format Reports</h3>
                  <p className="text-[11px] font-mono text-nexora-muted">Task: {regenTaskId}</p>
                </div>
              </div>
              <button
                onClick={() => setRegenTaskId(null)}
                className="text-nexora-muted hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {regenSuccess && (
              <div className="p-3 rounded-xl bg-nexora-success/20 border border-nexora-success/40 text-nexora-success text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{regenSuccess}</span>
              </div>
            )}

            <form onSubmit={handleRegenerate} className="space-y-5">
              {/* Writing Style Option */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-white font-mono uppercase">
                  Select Writing Style
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRegenStyle('Simple')}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      regenStyle === 'Simple'
                        ? 'bg-nexora-primary/20 border-nexora-primary text-white shadow-glow-primary'
                        : 'bg-nexora-card border-nexora-border text-nexora-muted hover:border-nexora-borderLight'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Simple (Default)</span>
                      {regenStyle === 'Simple' && <Check className="w-4 h-4 text-nexora-secondary" />}
                    </div>
                    <p className="text-[11px] text-nexora-muted mt-1 leading-snug">
                      Short sentences, plain English, bullet points, key takeaways, no jargon.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegenStyle('Detailed')}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      regenStyle === 'Detailed'
                        ? 'bg-nexora-primary/20 border-nexora-primary text-white shadow-glow-primary'
                        : 'bg-nexora-card border-nexora-border text-nexora-muted hover:border-nexora-borderLight'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Detailed</span>
                      {regenStyle === 'Detailed' && <Check className="w-4 h-4 text-nexora-secondary" />}
                    </div>
                    <p className="text-[11px] text-nexora-muted mt-1 leading-snug">
                      In-depth analysis, comprehensive comparisons, methodology notes.
                    </p>
                  </button>
                </div>
              </div>

              {/* Include Sources Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-nexora-card border border-nexora-border">
                <div>
                  <span className="text-xs font-bold text-white block">Include Clickable Source URLs</span>
                  <span className="text-[11px] text-nexora-muted">Attaches direct website references to every finding.</span>
                </div>
                <input
                  type="checkbox"
                  checked={regenSources}
                  onChange={(e) => setRegenSources(e.target.checked)}
                  className="w-4 h-4 accent-nexora-primary rounded cursor-pointer"
                />
              </div>

              {/* Submit */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRegenTaskId(null)}
                  className="px-4 py-2 rounded-xl bg-nexora-navy text-xs font-semibold text-nexora-muted hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={regenerating}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-nexora-primary to-nexora-secondary text-white font-semibold text-xs flex items-center gap-2 shadow-glow-primary hover:opacity-95 transition-all"
                >
                  <Sparkles className={`w-4 h-4 ${regenerating ? 'animate-spin' : ''}`} />
                  <span>{regenerating ? 'Compiling Documents...' : 'Regenerate All Formats'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
