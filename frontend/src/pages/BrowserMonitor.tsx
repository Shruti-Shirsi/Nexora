import React, { useState, useEffect } from 'react';
import {
  Globe,
  Camera,
  Activity,
  Terminal,
  ExternalLink,
  RotateCw,
  Image as ImageIcon
} from 'lucide-react';
import type { HealthResponse } from '../types';
import { api, ArtifactItem } from '../services/api';

interface BrowserMonitorProps {
  health: HealthResponse | null;
  onNavigateTab: (tab: string) => void;
}

export const BrowserMonitor: React.FC<BrowserMonitorProps> = ({
  health,
  onNavigateTab,
}) => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [screenshots, setScreenshots] = useState<ArtifactItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchBrowserData = async () => {
    try {
      setLoading(true);
      const [sessData, shotsData] = await Promise.all([
        api.getBrowserSessions(),
        api.listArtifacts({ file_type: 'screenshot' }),
      ]);
      setSessions(sessData.sessions || []);
      setScreenshots(shotsData || []);
    } catch (err) {
      console.error('Error fetching browser data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrowserData();
    const interval = setInterval(fetchBrowserData, 5000);
    return () => clearInterval(interval);
  }, []);

  const activeSession = sessions.length > 0 ? sessions[0] : null;
  const latestScreenshot = screenshots.length > 0 ? screenshots[0] : null;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Globe className="w-6 h-6 text-emerald-400" />
            <span>Playwright Browser Automation Monitor</span>
          </h2>
          <p className="text-xs text-nexora-muted mt-1">
            Real Playwright Chromium driver telemetry. Live DOM viewport streaming, form filling, and captured evidence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Driver Engine: Chromium Ready</span>
          </span>

          <button
            onClick={fetchBrowserData}
            disabled={loading}
            className="p-2 rounded-xl bg-nexora-card border border-nexora-border text-nexora-muted hover:text-white transition-colors"
            title="Refresh Browser Stream"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin text-nexora-primary' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Viewport & Session Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Browser Canvas / Screen Viewport */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl bg-nexora-card border border-nexora-border/80 overflow-hidden shadow-glass">
            {/* Browser Window Chrome */}
            <div className="bg-nexora-navy px-4 py-3 border-b border-nexora-border/60 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>

              {/* URL Address Bar */}
              <div className="flex-1 bg-nexora-dark/80 border border-nexora-border/70 rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs font-mono text-nexora-muted">
                <Globe className="w-3.5 h-3.5 text-nexora-secondary flex-shrink-0" />
                <span className="text-white truncate">
                  {activeSession ? activeSession.current_url : (latestScreenshot ? 'Latest Session Viewport' : 'about:blank')}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-nexora-muted">
                <Camera className="w-4 h-4 text-nexora-muted" />
                <span>1920x1080</span>
              </div>
            </div>

            {/* Viewport Screen */}
            <div className="aspect-video bg-nexora-dark/95 flex flex-col items-center justify-center relative overflow-hidden">
              {latestScreenshot ? (
                <div className="w-full h-full relative group">
                  <img
                    src={api.getArtifactDownloadUrl(latestScreenshot.id)}
                    alt="Latest Playwright Viewport"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-black/70 backdrop-blur-md text-[11px] font-mono text-white border border-white/10 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>Captured: {new Date(latestScreenshot.created_at).toLocaleTimeString()}</span>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-nexora-navy border border-nexora-border flex items-center justify-center mx-auto text-nexora-muted">
                    <Globe className="w-8 h-8 text-nexora-secondary" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Browser Idle & Standby</h4>
                  <p className="text-xs text-nexora-muted max-w-sm mx-auto leading-relaxed">
                    When an autonomous task with <strong className="text-white">Web Execution</strong> or <strong className="text-white">Hybrid</strong> mode runs, live Chromium viewport screenshots and clicks stream here.
                  </p>
                  <button
                    onClick={() => onNavigateTab('new-task')}
                    className="mt-3 px-4 py-2 rounded-xl bg-nexora-primary text-white text-xs font-semibold shadow-glow-primary transition-all"
                  >
                    Launch Web Automation Task
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Driver Capabilities & Live Logs */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-nexora-card border border-nexora-border/80 p-5 space-y-4 shadow-glass">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-nexora-secondary" />
              <span>Browser Driver Telemetry</span>
            </h3>

            <div className="text-xs space-y-2.5 font-mono text-nexora-muted">
              <div className="flex justify-between pb-2 border-b border-nexora-border/40">
                <span>Driver Engine:</span>
                <span className="text-white">Playwright Chromium</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-nexora-border/40">
                <span>Viewport:</span>
                <span className="text-white">1920 x 1080</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-nexora-border/40">
                <span>Visible Mode:</span>
                <span className="text-nexora-success">Enabled (Headful Chrome)</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-nexora-border/40">
                <span>Background Mode:</span>
                <span className="text-nexora-success">Enabled (Headless Stream)</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-nexora-border/40">
                <span>Stored Screenshots:</span>
                <span className="text-nexora-secondary font-bold">{screenshots.length} captured</span>
              </div>
              <div className="flex justify-between">
                <span>Active Sessions:</span>
                <span className="text-white font-bold">{sessions.length}</span>
              </div>
            </div>
          </div>

          {/* Screenshot History Strip */}
          <div className="rounded-2xl bg-nexora-card border border-nexora-border/80 p-5 space-y-3 shadow-glass">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-purple-400" />
              <span>Visual Evidence Archives</span>
            </h3>

            {screenshots.length === 0 ? (
              <p className="text-xs text-nexora-muted font-mono">No screenshots captured yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {screenshots.slice(0, 4).map((shot) => (
                  <a
                    key={shot.id}
                    href={api.getArtifactDownloadUrl(shot.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative rounded-lg overflow-hidden border border-nexora-border hover:border-nexora-primary transition-colors aspect-video bg-nexora-navy"
                  >
                    <img
                      src={api.getArtifactDownloadUrl(shot.id)}
                      alt={shot.file_name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px] font-mono">
                      <span>View</span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
