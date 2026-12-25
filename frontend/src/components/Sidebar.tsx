import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  Bot,
  Globe,
  Library,
  FileText,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  Activity,
  Cpu
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  systemStatus: 'healthy' | 'degraded';
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  systemStatus
}) => {
  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'new-task', label: 'New Task', icon: PlusCircle, badge: 'Agentic' },
    { id: 'history', label: 'Task History', icon: History },
    { id: 'agents', label: 'Agent Workspace', icon: Bot },
    { id: 'browser', label: 'Browser Monitor', icon: Globe },
    { id: 'library', label: 'Research Library', icon: Library },
    { id: 'reports', label: 'Reports & Downloads', icon: FileText },
    { id: 'approvals', label: 'Approvals', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-30 transition-all duration-300 ease-in-out flex flex-col border-r border-nexora-border/70 bg-nexora-navy/95 backdrop-blur-xl ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center px-4 border-b border-nexora-border/60 justify-between">
        <div className="flex items-center gap-3 overflow-hidden cursor-pointer" onClick={() => onSelectTab('overview')}>
          {/* Logo Hex Core */}
          <div className="relative flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-tr from-nexora-primary to-nexora-secondary flex items-center justify-center p-[2px] shadow-glow-primary">
            <div className="w-full h-full bg-nexora-dark rounded-[10px] flex items-center justify-center">
              <Cpu className="w-6 h-6 text-nexora-secondary animate-pulse" />
            </div>
          </div>

          {!collapsed && (
            <div className="flex flex-col truncate">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-wider text-white">NEXORA</span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-nexora-primary/20 text-nexora-primary border border-nexora-primary/30">
                  v1.0
                </span>
              </div>
              <span className="text-[11px] text-nexora-muted truncate font-medium">
                Think. Navigate. Execute.
              </span>
            </div>
          )}
        </div>

        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-nexora-muted hover:text-white hover:bg-nexora-card transition-colors"
            title="Collapse Sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                isActive
                  ? 'bg-gradient-to-r from-nexora-primary/25 to-nexora-secondary/10 text-white border border-nexora-primary/40 shadow-glow-primary/30'
                  : 'text-nexora-muted hover:text-white hover:bg-nexora-card/60'
              }`}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? 'text-nexora-secondary' : 'text-nexora-muted group-hover:text-nexora-primary'
                }`}
              />

              {!collapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}

              {!collapsed && item.badge && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-nexora-primary/20 text-nexora-primary border border-nexora-primary/30">
                  {item.badge}
                </span>
              )}

              {/* Active Indicator Bar */}
              {isActive && (
                <div className="absolute right-0 top-2 bottom-2 w-1 bg-nexora-secondary rounded-l" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer System Status */}
      <div className="p-3 border-t border-nexora-border/60 bg-nexora-dark/40">
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={onToggleCollapse}
              className="p-2 rounded-lg text-nexora-muted hover:text-white hover:bg-nexora-card transition-colors"
              title="Expand Sidebar"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div
              className={`w-3 h-3 rounded-full ${
                systemStatus === 'healthy' ? 'bg-nexora-success animate-ping' : 'bg-nexora-warning'
              }`}
              title={`System Status: ${systemStatus}`}
            />
          </div>
        ) : (
          <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-nexora-card/40 border border-nexora-border/40">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    systemStatus === 'healthy' ? 'bg-nexora-success' : 'bg-nexora-warning'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                    systemStatus === 'healthy' ? 'bg-nexora-success' : 'bg-nexora-warning'
                  }`}
                />
              </span>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white">System Active</span>
                <span className="text-[10px] text-nexora-muted font-mono">
                  {systemStatus === 'healthy' ? 'All nodes green' : 'Degraded mode'}
                </span>
              </div>
            </div>
            <Activity className="w-4 h-4 text-nexora-secondary animate-pulse" />
          </div>
        )}
      </div>
    </aside>
  );
};

