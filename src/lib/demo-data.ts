import type { ClientRecord, ProjectRecord, SessionUser } from "./types";

export const demoUser: SessionUser = {
  id: "demo-admin",
  name: "Ariel David Hernandez Padilla",
  email: "admin@ariel.dev",
  role: "ADMIN",
};

export const demoClients: ClientRecord[] = [
  {
    id: "client-northwind",
    name: "Northwind Logistics",
    industry: "Logistics",
    contact: "Mia Torres",
    email: "mia@northwind.example",
  },
  {
    id: "client-fincore",
    name: "FinCore Studio",
    industry: "Fintech",
    contact: "Rafael Soto",
    email: "rafael@fincore.example",
  },
  {
    id: "client-carelink",
    name: "CareLink Ops",
    industry: "Health tech",
    contact: "Daniela Ruiz",
    email: "daniela@carelink.example",
  },
];

export const demoProjects: ProjectRecord[] = [
  {
    id: "portal-operaciones",
    name: "Portal de operaciones",
    summary: "Panel para rastrear envios, incidencias y SLA internos.",
    budget: 8200,
    status: "ACTIVE",
    dueDate: "2026-09-18",
    client: demoClients[0],
    tasks: [
      { id: "task-1", title: "Modelar entidades principales", status: "DONE", priority: 1 },
      { id: "task-2", title: "Construir filtros y paginacion", status: "IN_PROGRESS", priority: 2 },
      { id: "task-3", title: "Validar permisos por rol", status: "TODO", priority: 2 },
    ],
  },
  {
    id: "crm-originacion",
    name: "CRM para originacion",
    summary: "Flujo comercial con filtros, etapas y reporte ejecutivo.",
    budget: 10500,
    status: "BLOCKED",
    dueDate: "2026-08-30",
    client: demoClients[1],
    tasks: [
      { id: "task-4", title: "Auditar API legacy", status: "REVIEW", priority: 1 },
      { id: "task-5", title: "Definir mapping de datos", status: "IN_PROGRESS", priority: 2 },
    ],
  },
  {
    id: "backoffice-citas",
    name: "Backoffice de citas",
    summary: "CRUD de pacientes demo, validaciones y permisos por rol.",
    budget: 7600,
    status: "DISCOVERY",
    dueDate: "2026-10-12",
    client: demoClients[2],
    tasks: [
      { id: "task-6", title: "Levantar requerimientos", status: "DONE", priority: 1 },
      { id: "task-7", title: "Crear wireframe operativo", status: "TODO", priority: 3 },
    ],
  },
  {
    id: "migracion-reportes",
    name: "Migracion de reportes",
    summary: "Normalizacion de datos y dashboard de KPIs mensuales.",
    budget: 6400,
    status: "DONE",
    dueDate: "2026-07-08",
    client: demoClients[0],
    tasks: [
      { id: "task-8", title: "Consolidar fuentes SQL", status: "DONE", priority: 1 },
      { id: "task-9", title: "Publicar tablero ejecutivo", status: "DONE", priority: 2 },
    ],
  },
];
