import React, { useState, useEffect } from 'react';
import {
  Library,
  Search,
  BookOpen,
  Sparkles,
  RotateCw,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import { api, ResearchItem } from '../services/api';

interface ResearchLibraryProps {
  onNavigateTab: (tab: string) => void;
}

export const ResearchLibrary: React.FC<ResearchLibraryProps> = ({
  onNavigateTab,
}) => {
  const [researchList, setResearchList] = useState<ResearchItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState<boolean>(true);

  const fetchResearch = async () => {
    try {
      setLoading(true);
      const data = await api.listResearch();
      setResearchList(data);
    } catch (err) {
      console.error('Error fetching research library:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResearch();
  }, []);

  const filtered = researchList.filter(
    (item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.instruction.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.summary && item.summary.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Library className="w-6 h-6 text-nexora-secondary" />
            <span>Structured Research Knowledge Library</span>
          </h2>
          <p className="text-xs text-nexora-muted mt-1">
            Browse, search, and verify multi-source intelligence extracted by Research & Extraction agents.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchResearch}
            disabled={loading}
            className="p-2 rounded-xl bg-nexora-card border border-nexora-border text-nexora-muted hover:text-white transition-colors"
            title="Refresh Research"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin text-nexora-primary' : ''}`} />
          </button>
          <button
            onClick={() => onNavigateTab('new-task')}
            className="px-4 py-2 rounded-xl bg-nexora-primary text-white text-xs font-semibold shadow-glow-primary hover:opacity-90 transition-all"
          >
            Conduct Research
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-nexora-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search research topics, entities, citations..."
          className="w-full bg-nexora-card border border-nexora-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-nexora-muted focus:outline-none focus:border-nexora-primary transition-all font-sans"
        />
      </div>

      {/* Content Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-nexora-card/60 border border-dashed border-nexora-border/80 p-12 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-nexora-muted mx-auto" />
          <h4 className="text-sm font-semibold text-white">Research Library Empty</h4>
          <p className="text-xs text-nexora-muted max-w-md mx-auto">
            Once tasks complete, synthesized summaries, verified findings, and indexed source URLs will appear here in searchable structured format.
          </p>
          <button
            onClick={() => onNavigateTab('new-task')}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-nexora-primary/20 text-nexora-primary border border-nexora-primary/40 text-xs font-medium hover:bg-nexora-primary/30 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch Research Task</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <div
              key={item.task_id}
              className="rounded-2xl bg-nexora-card border border-nexora-border/70 p-6 space-y-4 shadow-glass hover:border-nexora-borderLight transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-nexora-secondary/20 text-nexora-secondary border border-nexora-secondary/30">
                  VERIFIED RESEARCH
                </span>
                <span className="text-[11px] font-mono text-nexora-muted">
                  {new Date(item.created_at).toLocaleDateString()}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white line-clamp-1">{item.title}</h3>
                <p className="text-xs text-nexora-muted mt-1 line-clamp-2 leading-relaxed">{item.instruction}</p>
              </div>

              {item.summary && (
                <div className="p-3.5 rounded-xl bg-nexora-navy/80 border border-nexora-border/50 text-xs text-white leading-relaxed">
                  <span className="text-nexora-secondary font-bold font-mono text-[10px] block mb-1">SYNTHESIZED SUMMARY</span>
                  {item.summary}
                </div>
              )}

              {item.findings && item.findings.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-mono uppercase text-nexora-muted">Extracted Entities:</span>
                  <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                    {item.findings.slice(0, 4).map((f, i) => (
                      <div key={i} className="text-xs p-2 rounded-lg bg-nexora-navy border border-nexora-border/40 flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-nexora-success flex-shrink-0 mt-0.5" />
                        <div className="truncate">
                          <p className="font-semibold text-white truncate">{f.name}</p>
                          <p className="text-[11px] text-nexora-muted truncate">{f.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
