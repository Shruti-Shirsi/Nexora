export type TaskMode = 'Research' | 'Web Execution' | 'Hybrid';
export type BrowserMode = 'Visible' | 'Background';
export type TaskStatus = 'pending' | 'planning' | 'running' | 'waiting_approval' | 'completed' | 'failed' | 'cancelled';
export type StepStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'skipped';

export interface DatabaseHealth {
  status: 'connected' | 'disconnected';
  database: string;
  version: string | null;
  latency_ms: number;
  error: string | null;
}

export interface AIEngineHealth {
  provider: string;
  status: 'configured' | 'key_required';
  model: string;
}

export interface BrowserEngineHealth {
  engine: string;
  status: string;
  active_sessions: number;
}

export interface SystemTaskStats {
  total_tasks: number;
  completed_tasks: number;
  running_tasks: number;
  failed_tasks: number;
  success_rate: number;
  avg_execution_time_sec: number;
}

export interface HealthResponse {
  app_name: string;
  tagline: string;
  version: string;
  status: 'healthy' | 'degraded';
  timestamp: string;
  environment: string;
  database: DatabaseHealth;
  ai_engine: AIEngineHealth;
  browser_engine: BrowserEngineHealth;
  stats: SystemTaskStats;
}

export interface TaskStep {
  id: string;
  task_id: string;
  agent_name: string;
  step_number: number;
  description: string;
  status: StepStatus;
  output?: any;
  created_at: string;
}

export interface Task {
  id: string;
  user_id?: number | null;
  title: string;
  instruction: string;
  task_mode: TaskMode;
  browser_mode: BrowserMode;
  category?: string;
  status: TaskStatus;
  research_status?: 'Complete' | 'Partially Complete' | 'Failed';
  verification_status?: 'Verified' | 'Partially Verified' | 'Unverified';
  execution_plan?: any;
  result_summary?: string | null;
  quality_metrics?: any;
  created_at: string;
  updated_at: string;
  completed_at?: string | null;
  steps?: TaskStep[];
}

export interface TaskListResponse {
  total: number;
  tasks: Task[];
}

export interface AgentInfo {
  name: string;
  role: string;
  status: 'idle' | 'active' | 'ready';
  description: string;
  modeSupport: TaskMode[];
}

