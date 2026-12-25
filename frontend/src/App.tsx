import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Overview } from './pages/Overview';
import { NewTask } from './pages/NewTask';
import { TaskHistory } from './pages/TaskHistory';
import { AgentWorkspace } from './pages/AgentWorkspace';
import { BrowserMonitor } from './pages/BrowserMonitor';
import { ResearchLibrary } from './pages/ResearchLibrary';
import { Reports } from './pages/Reports';
import { Approvals } from './pages/Approvals';
import { Settings } from './pages/Settings';
import { TaskExecutionWorkspace } from './components/TaskExecutionWorkspace';
import { HealthResponse, Task } from './types';
import { api } from './services/api';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const fetchPlatformData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [healthData, tasksData] = await Promise.all([
        api.getHealth(),
        api.listTasks({ limit: 50 }),
      ]);
      setHealth(healthData);
      setTasks(tasksData.tasks);
    } catch (err: any) {
      console.error('Error connecting to NEXORA Backend:', err);
      setError(err?.message || 'Unable to establish connection with NEXORA backend server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlatformData();
    // Poll telemetry every 10 seconds
    const interval = setInterval(fetchPlatformData, 10000);
    return () => clearInterval(interval);
  }, [fetchPlatformData]);

  const handleTaskCreated = (taskId: string) => {
    fetchPlatformData();
    setSelectedTaskId(taskId);
    setCurrentTab('history');
  };

  return (
    <div className="min-h-screen bg-nexora-dark text-nexora-text flex font-sans antialiased">
      {/* Collapsible Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        systemStatus={health?.status ?? 'degraded'}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out ${
          collapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {/* Sticky Topbar */}
        <Topbar
          currentTab={currentTab}
          health={health}
          loading={loading}
          onRefresh={fetchPlatformData}
        />

        {/* Content Container */}
        <main className="flex-1 p-8 overflow-y-auto">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-nexora-error/15 border border-nexora-error/40 text-nexora-error text-xs font-mono flex items-center justify-between">
              <span>[ERR] Backend Connection Alert: {error}. Check if FastAPI is running on port 8000.</span>
              <button
                onClick={fetchPlatformData}
                className="underline hover:text-white"
              >
                Retry
              </button>
            </div>
          )}

          {currentTab === 'overview' && (
            <Overview
              health={health}
              tasks={tasks}
              loading={loading}
              onNavigateTab={setCurrentTab}
              onSelectTask={(id) => setSelectedTaskId(id)}
            />
          )}

          {currentTab === 'new-task' && (
            <NewTask onTaskCreated={handleTaskCreated} />
          )}

          {currentTab === 'history' && (
            <TaskHistory
              tasks={tasks}
              loading={loading}
              onRefresh={fetchPlatformData}
              onSelectTask={(id) => setSelectedTaskId(id)}
            />
          )}

          {currentTab === 'agents' && (
            <AgentWorkspace
              health={health}
              onNavigateTab={setCurrentTab}
            />
          )}

          {currentTab === 'browser' && (
            <BrowserMonitor
              health={health}
              onNavigateTab={setCurrentTab}
            />
          )}

          {currentTab === 'library' && (
            <ResearchLibrary
              onNavigateTab={setCurrentTab}
            />
          )}

          {currentTab === 'reports' && <Reports />}

          {currentTab === 'approvals' && <Approvals />}

          {currentTab === 'settings' && <Settings health={health} />}
        </main>
      </div>

      {/* Active Task Execution Workspace Modal */}
      {selectedTaskId && (
        <TaskExecutionWorkspace
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
          onRefreshAll={fetchPlatformData}
        />
      )}
    </div>
  );
};

export default App;
