import { demoClients, demoProjects } from "./demo-data";
import { getDb, hasDatabaseUrl } from "./db";
import type {
  ClientRecord,
  DashboardMetrics,
  ProjectFilters,
  ProjectRecord,
  ProjectStatus,
} from "./types";

const PAGE_SIZE = 5;

function normalizeProject(project: {
  id: string;
  name: string;
  summary: string;
  budget: number;
  status: ProjectStatus;
  dueDate: Date | string;
  client: ClientRecord;
  tasks: { id: string; title: string; status: string; priority: number }[];
}): ProjectRecord {
  return {
    id: project.id,
    name: project.name,
    summary: project.summary,
    budget: project.budget,
    status: project.status,
    dueDate:
      project.dueDate instanceof Date
        ? project.dueDate.toISOString().slice(0, 10)
        : project.dueDate,
    client: project.client,
    tasks: project.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      status: task.status as ProjectRecord["tasks"][number]["status"],
      priority: task.priority,
    })),
  };
}

export async function getClients(): Promise<ClientRecord[]> {
  if (!hasDatabaseUrl()) {
    return demoClients.map((client) => ({
      ...client,
      projectCount: demoProjects.filter((project) => project.client.id === client.id).length,
    }));
  }

  const clients = await getDb().client.findMany({
    include: { _count: { select: { projects: true } } },
    orderBy: { name: "asc" },
  });

  return clients.map(({ _count, ...client }) => ({
    ...client,
    projectCount: _count.projects,
  }));
}

export async function getProjects(filters: ProjectFilters = {}) {
  const page = Math.max(filters.page ?? 1, 1);
  const query = filters.query?.trim().toLowerCase() ?? "";
  const status = filters.status ?? "ALL";

  if (!hasDatabaseUrl()) {
    const filtered = demoProjects.filter((project) => {
      const matchesQuery = [project.name, project.summary, project.client.name]
        .join(" ")
        .toLowerCase()
        .includes(query);
      const matchesStatus = status === "ALL" || project.status === status;
      return matchesQuery && matchesStatus;
    });

    return {
      projects: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      total: filtered.length,
      page,
      pages: Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1),
    };
  }

  const where = {
    AND: [
      status === "ALL" ? {} : { status },
      query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" as const } },
              { summary: { contains: query, mode: "insensitive" as const } },
              { client: { name: { contains: query, mode: "insensitive" as const } } },
            ],
          }
        : {},
    ],
  };

  const [projects, total] = await Promise.all([
    getDb().project.findMany({
      where,
      include: { client: true, tasks: { orderBy: { priority: "asc" } } },
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    getDb().project.count({ where }),
  ]);

  return {
    projects: projects.map(normalizeProject),
    total,
    page,
    pages: Math.max(Math.ceil(total / PAGE_SIZE), 1),
  };
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const allProjects = hasDatabaseUrl()
    ? (await getDb().project.findMany({
        include: { client: true, tasks: true },
      })).map(normalizeProject)
    : demoProjects;

  let activeProjects = 0;
  let blockedProjects = 0;
  let done = 0;
  let openTasks = 0;
  let revenuePipeline = 0;

  for (const project of allProjects) {
    if (project.status === "ACTIVE") {
      activeProjects += 1;
    }

    if (project.status === "BLOCKED") {
      blockedProjects += 1;
    }

    if (project.status === "DONE") {
      done += 1;
    } else {
      revenuePipeline += project.budget;
    }

    openTasks += project.tasks.filter((task) => task.status !== "DONE").length;
  }

  return {
    totalProjects: allProjects.length,
    activeProjects,
    blockedProjects,
    openTasks,
    revenuePipeline,
    completionRate: allProjects.length ? Math.round((done / allProjects.length) * 100) : 0,
  };
}
