import axios from 'axios';
import type { HealthResponse, Task, TaskListResponse, TaskStep, TaskMode, BrowserMode } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export interface ArtifactItem {
  id: string;
  task_id: string;
  file_name: string;
  file_type: string;
  file_path: string;
  writing_style?: string;
  file_size?: string;
  created_at: string;
}

export interface ApprovalItem {
  id: string;
  task_id: string;
  action_description: string;
  status: 'pending' | 'approved' | 'rejected';
  approved_at?: string | null;
  created_at: string;
}

export interface ResearchItem {
  task_id: string;
  title: string;
  instruction: string;
  summary: string;
  findings: Array<{ name: string; details: string; source: string }>;
  created_at: string;
}

export const api = {
  // System Health & Telemetry
  async getHealth(): Promise<HealthResponse> {
    const response = await apiClient.get<HealthResponse>('/health');
    return response.data;
  },

  // Task Operations
  async listTasks(params?: { skip?: number; limit?: number; task_mode?: string; status?: string }): Promise<TaskListResponse> {
    const response = await apiClient.get<TaskListResponse>('/tasks', { params });
    return response.data;
  },

  async createTask(data: {
    title: string;
    instruction: string;
    task_mode: TaskMode;
    browser_mode: BrowserMode;
  }): Promise<Task> {
    const response = await apiClient.post<Task>('/tasks', data);
    return response.data;
  },

  async getTask(taskId: string): Promise<Task> {
    const response = await apiClient.get<Task>(`/tasks/${taskId}`);
    return response.data;
  },

  async getTaskSteps(taskId: string): Promise<TaskStep[]> {
    const response = await apiClient.get<TaskStep[]>(`/tasks/${taskId}/steps`);
    return response.data;
  },

  async getTaskLogs(taskId: string): Promise<any[]> {
    const response = await apiClient.get<any[]>(`/tasks/${taskId}/logs`);
    return response.data;
  },

  async retryTask(taskId: string): Promise<Task> {
    const response = await apiClient.post<Task>(`/tasks/${taskId}/retry`);
    return response.data;
  },

  async cancelTask(taskId: string): Promise<Task> {
    const response = await apiClient.post<Task>(`/tasks/${taskId}/cancel`);
    return response.data;
  },

  async deleteTask(taskId: string): Promise<void> {
    await apiClient.delete(`/tasks/${taskId}`);
  },

  // Artifacts
  async listArtifacts(params?: { task_id?: string; file_type?: string }): Promise<ArtifactItem[]> {
    const response = await apiClient.get<ArtifactItem[]>('/artifacts', { params });
    return response.data;
  },

  getArtifactDownloadUrl(artifactId: string, inline: boolean = false): string {
    return `${API_BASE_URL}/artifacts/${artifactId}/download${inline ? '?inline=true' : ''}`;
  },

  getTaskZipUrl(taskId: string): string {
    return `${API_BASE_URL}/artifacts/tasks/${taskId}/bundle/zip`;
  },

  async regenerateReports(taskId: string, payload: { writing_style: string; include_sources: boolean }): Promise<any> {
    const response = await apiClient.post(`/artifacts/tasks/${taskId}/regenerate`, payload);
    return response.data;
  },

  async getArtifactPreview(artifactId: string): Promise<any> {
    const response = await apiClient.get(`/artifacts/${artifactId}/preview`);
    return response.data;
  },

  // Approvals
  async listApprovals(status?: string): Promise<ApprovalItem[]> {
    const response = await apiClient.get<ApprovalItem[]>('/approvals', { params: { status } });
    return response.data;
  },

  async approveAction(approvalId: string): Promise<void> {
    await apiClient.post(`/approvals/${approvalId}/approve`);
  },

  async rejectAction(approvalId: string): Promise<void> {
    await apiClient.post(`/approvals/${approvalId}/reject`);
  },

  // Research
  async listResearch(): Promise<ResearchItem[]> {
    const response = await apiClient.get<ResearchItem[]>('/research');
    return response.data;
  },

  // Browser
  async getBrowserSessions(): Promise<any> {
    const response = await apiClient.get('/browser/sessions');
    return response.data;
  },
};
