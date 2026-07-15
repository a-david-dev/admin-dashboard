import Link from "next/link";
import { BarChart3, BriefcaseBusiness, CircleDollarSign, Filter, ListChecks, LogOut, ShieldCheck, TriangleAlert } from "lucide-react";
import { ClientManager } from "@/components/client-manager";
import { ProjectForm } from "@/components/project-form";
import { ProjectRowActions } from "@/components/project-row-actions";
import { StatusBadge } from "@/components/status-badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { logoutAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { getClients, getDashboardMetrics, getProjects } from "@/lib/data";
import { hasDatabaseUrl } from "@/lib/db";
import type { ProjectStatus } from "@/lib/types";

const statuses: Array<ProjectStatus | "ALL"> = ["ALL", "DISCOVERY", "ACTIVE", "BLOCKED", "DONE"];

const statusLabels: Record<ProjectStatus | "ALL", string> = {
  ALL: "Todos",
  DISCOVERY: "Discovery",
  ACTIVE: "Activos",
  BLOCKED: "Bloqueados",
  DONE: "Terminados",
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function money(value: number) {
  return currencyFormatter.format(value);
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; status?: ProjectStatus | "ALL"; page?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const selectedStatus = params.status ?? "ALL";
  const page = Number(params.page ?? 1);
  const databaseReady = hasDatabaseUrl();
  const [metrics, clients, projectPage] = await Promise.all([
    getDashboardMetrics(),
    getClients(),
    getProjects({ query: params.query, status: selectedStatus, page }),
  ]);

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-background/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-md bg-cyan-400 text-slate-950">
              <BarChart3 aria-hidden className="size-5" />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-foreground">Panel Administrativo</h1>
              <p className="text-sm text-muted-foreground">Full-stack portfolio MVP</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={logoutAction}>
              <Button type="submit" variant="outline" className="gap-2">
                <LogOut aria-hidden className="size-4" />
                Salir
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_340px]">
        <section className="grid gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Sesion: {user.name}</p>
              <h2 className="mt-1 text-2xl font-semibold text-foreground">Operaciones y proyectos</h2>
            </div>
            <Badge variant="outline" className="gap-2 border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-700 dark:text-cyan-100">
              <ShieldCheck aria-hidden className="size-4" />
              Rol {user.role}
            </Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Metric icon={BriefcaseBusiness} label="Proyectos" value={String(metrics.totalProjects)} />
            <Metric icon={BarChart3} label="Activos" value={String(metrics.activeProjects)} />
            <Metric icon={TriangleAlert} label="Bloqueados" value={String(metrics.blockedProjects)} />
            <Metric icon={ListChecks} label="Tareas abiertas" value={String(metrics.openTasks)} />
            <Metric icon={CircleDollarSign} label="Pipeline" value={money(metrics.revenuePipeline)} />
          </div>

          <form className="flex flex-col gap-3 rounded-md border border-border bg-card p-4 sm:flex-row">
            <label className="flex flex-1 items-center gap-2 rounded-md border border-input bg-background px-3">
              <Filter aria-hidden className="size-4 text-muted-foreground" />
              <Input
                name="query"
                defaultValue={params.query}
                placeholder="Buscar por proyecto, cliente o resumen"
                className="h-10 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              />
            </label>
            <select
              aria-label="Filtrar por estado"
              name="status"
              defaultValue={selectedStatus}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
            <Button type="submit" className="h-10 bg-cyan-400 px-4 text-slate-950 hover:bg-cyan-300">
              Filtrar
            </Button>
          </form>

          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proyecto</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead>Tareas</TableHead>
                  <TableHead>Entrega</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projectPage.projects.map((project) => (
                  <TableRow key={project.id} className="align-top">
                    <TableCell>
                      <p className="font-medium text-foreground">{project.name}</p>
                      <p className="mt-1 max-w-xs text-muted-foreground">{project.summary}</p>
                    </TableCell>
                    <TableCell className="text-foreground">
                      <p>{project.client.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{project.client.industry}</p>
                    </TableCell>
                    <TableCell><StatusBadge status={project.status} /></TableCell>
                    <TableCell className="font-mono text-foreground">{money(project.budget)}</TableCell>
                    <TableCell className="text-foreground">{project.tasks.length}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{project.dueDate}</TableCell>
                    <TableCell>
                      <ProjectRowActions
                        clients={clients}
                        databaseReady={databaseReady}
                        project={project}
                        role={user.role}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{projectPage.total} resultados · pagina {projectPage.page} de {projectPage.pages}</span>
            <div className="flex gap-2">
              <PageLink page={Math.max(projectPage.page - 1, 1)} disabled={projectPage.page <= 1} query={params.query} status={selectedStatus}>Anterior</PageLink>
              <PageLink page={Math.min(projectPage.page + 1, projectPage.pages)} disabled={projectPage.page >= projectPage.pages} query={params.query} status={selectedStatus}>Siguiente</PageLink>
            </div>
          </div>
        </section>

        <aside className="grid content-start gap-4">
          <ProjectForm clients={clients} databaseReady={databaseReady} role={user.role} />
          <ClientManager clients={clients} databaseReady={databaseReady} role={user.role} />
          <div className="rounded-md border border-border bg-card p-4">
            <h2 className="text-sm font-semibold text-foreground">Ruta de trabajo</h2>
            <ol className="mt-3 grid gap-2 text-sm text-muted-foreground">
              <li>1. MVP: auth, roles, CRUD, metricas, filtros.</li>
              <li>2. API REST y validaciones compartidas.</li>
              <li>3. PostgreSQL con Prisma, seed y Docker.</li>
              <li>4. README ATS y deploy en Vercel.</li>
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">
              Completion rate: <span className="font-mono text-cyan-700 dark:text-cyan-200">{metrics.completionRate}%</span>
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof BarChart3;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardHeader>
        <Icon aria-hidden className="size-5 text-cyan-600 dark:text-cyan-300" />
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent>
        <CardTitle className="text-2xl">{value}</CardTitle>
      </CardContent>
    </Card>
  );
}

function PageLink({
  children,
  page,
  disabled,
  query,
  status,
}: {
  children: React.ReactNode;
  page: number;
  disabled: boolean;
  query?: string;
  status: ProjectStatus | "ALL";
}) {
  const href = `/dashboard?${new URLSearchParams({
    ...(query ? { query } : {}),
    status,
    page: String(page),
  })}`;

  if (disabled) {
    return <span className="rounded-md border border-border px-3 py-2 text-muted-foreground opacity-50">{children}</span>;
  }

  return <Link className="rounded-md border border-border px-3 py-2 text-foreground hover:bg-muted" href={href}>{children}</Link>;
}
