export interface Task {
  id: string;
  title: string;
  deadline: string; // ISO string format
  estimatedTime: number; // in hours
  category: string;
  status: "pending" | "in-progress" | "completed" | "missed";
  priority: "low" | "high";
  priorityScore?: number;
  riskLevel?: "none" | "low" | "medium" | "high" | "missed";
  agentReasoning?: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  streak: number;
  frequency: "daily" | "weekly";
  lastCompleted?: string; // date string e.g., '2026-06-22'
  history?: string[]; // list of date strings completed
  createdAt: string;
}

export interface Nudge {
  id: string;
  taskId: string;
  taskTitle: string;
  message: string;
  severity: "critical" | "warning" | "info";
  timestamp: string;
  read: boolean;
}

export interface AgentLog {
  id: string;
  timestamp: string;
  type: "action" | "summary" | "error";
  toolName?: string;
  title: string;
  message: string;
  reasoning?: string;
}
