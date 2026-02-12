const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ---------- Types ----------
export interface Task {
  id: number;
  title: string;
  description: string | null;
  owner: string | null;
  deadline: string | null;
  priority: "low" | "medium" | "high" | "critical";
  status: "todo" | "in_progress" | "done";
  meeting_id: number;
  created_at: string;
}

export interface Meeting {
  id: number;
  title: string;
  transcript: string;
  source: "audio" | "text";
  created_at: string;
  tasks: Task[];
}

export interface MeetingListItem {
  id: number;
  title: string;
  source: string;
  created_at: string;
  task_count: number;
}

export interface HealthStatus {
  status: string;
  ollama_connected: boolean;
  database_connected: boolean;
  model: string;
}

// ---------- Helpers ----------
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "API request failed");
  }
  return res.json();
}

// ---------- Meetings ----------
export async function createMeeting(data: {
  title?: string;
  transcript: string;
  source?: string;
}): Promise<Meeting> {
  return request<Meeting>("/api/meetings", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function listMeetings(): Promise<MeetingListItem[]> {
  return request<MeetingListItem[]>("/api/meetings");
}

export async function getMeeting(id: number): Promise<Meeting> {
  return request<Meeting>(`/api/meetings/${id}`);
}

export async function deleteMeeting(id: number): Promise<void> {
  await request(`/api/meetings/${id}`, { method: "DELETE" });
}

export async function reExtractTasks(meetingId: number): Promise<Meeting> {
  return request<Meeting>(`/api/meetings/${meetingId}/extract`, {
    method: "POST",
  });
}

// ---------- Tasks ----------
export async function listTasks(params?: {
  status?: string;
  priority?: string;
  owner?: string;
  meeting_id?: number;
}): Promise<Task[]> {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  if (params?.priority) query.set("priority", params.priority);
  if (params?.owner) query.set("owner", params.owner);
  if (params?.meeting_id) query.set("meeting_id", String(params.meeting_id));
  const qs = query.toString();
  return request<Task[]>(`/api/tasks${qs ? `?${qs}` : ""}`);
}

export async function updateTask(
  id: number,
  data: Partial<Pick<Task, "title" | "description" | "owner" | "deadline" | "priority" | "status">>
): Promise<Task> {
  return request<Task>(`/api/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteTask(id: number): Promise<void> {
  await request(`/api/tasks/${id}`, { method: "DELETE" });
}

// ---------- Export ----------
export function getExportUrl(meetingId: number, format: "json" | "csv"): string {
  return `${API_URL}/api/export/${meetingId}?format=${format}`;
}

// ---------- Integrations ----------
export async function pushToIntegration(
  provider: "jira" | "trello" | "notion",
  taskIds: number[],
  config: Record<string, string> = {}
): Promise<{ provider: string; pushed: number; message: string }> {
  return request(`/api/integrations/${provider}`, {
    method: "POST",
    body: JSON.stringify({ task_ids: taskIds, config }),
  });
}

// ---------- Health ----------
export async function checkHealth(): Promise<HealthStatus> {
  return request<HealthStatus>("/api/health");
}
