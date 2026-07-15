export type Role = "ADMIN" | "MANAGER" | "VIEWER";
export type ProjectStatus = "DISCOVERY" | "ACTIVE" | "BLOCKED" | "DONE";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type ClientRecord = {
  id: string;
  name: string;
  industry: string;
  contact: string;
  email: string;
  projectCount?: number;
};

export type TaskRecord = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: number;
};

export type ProjectRecord = {
  id: string;
  name: string;
  summary: string;
  budget: number;
  status: ProjectStatus;
  dueDate: string;
  client: ClientRecord;
  tasks: TaskRecord[];
};

export type ProjectFilters = {
  query?: string;
  status?: ProjectStatus | "ALL";
  page?: number;
};

export type DashboardMetrics = {
  totalProjects: number;
  activeProjects: number;
  blockedProjects: number;
  openTasks: number;
  revenuePipeline: number;
  completionRate: number;
};
