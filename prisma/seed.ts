import { PrismaClient, ProjectStatus, TaskStatus } from "@prisma/client";
import { auth } from "../src/lib/auth";

const prisma = new PrismaClient();
const demoTaskTitles = [
  "Definir requerimientos y criterios de aceptacion",
  "Implementar flujo principal y validaciones",
  "Preparar demo y README tecnico",
];

async function main() {
  const existingAdmin = await prisma.user.findUnique({
    where: { email: "admin@ariel.dev" },
  });

  if (!existingAdmin) {
    await auth.api.signUpEmail({
      body: {
        name: "Ariel David Hernandez Padilla",
        email: "admin@ariel.dev",
        password: "Admin123!",
      },
    });
  }

  await prisma.user.update({
    where: { email: "admin@ariel.dev" },
    data: {
      name: "Ariel David Hernandez Padilla",
      role: "ADMIN",
    },
  });

  const clients = [
    {
      name: "Northwind Logistics",
      industry: "Logistics",
      contact: "Mia Torres",
      email: "mia@northwind.example",
    },
    {
      name: "FinCore Studio",
      industry: "Fintech",
      contact: "Rafael Soto",
      email: "rafael@fincore.example",
    },
    {
      name: "CareLink Ops",
      industry: "Health tech",
      contact: "Daniela Ruiz",
      email: "daniela@carelink.example",
    },
  ];

  await Promise.all(clients.map((client) => prisma.client.upsert({
      where: { email: client.email },
      update: client,
      create: client,
    })));

  const [northwind, fincore, carelink] = await Promise.all([
    prisma.client.findUniqueOrThrow({
      where: { email: "mia@northwind.example" },
    }),
    prisma.client.findUniqueOrThrow({
      where: { email: "rafael@fincore.example" },
    }),
    prisma.client.findUniqueOrThrow({
      where: { email: "daniela@carelink.example" },
    }),
  ]);

  const projects = [
    {
      name: "Portal de operaciones",
      summary: "Panel para rastrear envios, incidencias y SLA internos.",
      budget: 8200,
      status: ProjectStatus.ACTIVE,
      clientId: northwind.id,
      dueDate: new Date("2026-09-18"),
    },
    {
      name: "CRM para originacion",
      summary: "Flujo comercial con filtros, etapas y reporte ejecutivo.",
      budget: 10500,
      status: ProjectStatus.BLOCKED,
      clientId: fincore.id,
      dueDate: new Date("2026-08-30"),
    },
    {
      name: "Backoffice de citas",
      summary: "CRUD de pacientes demo, validaciones y permisos por rol.",
      budget: 7600,
      status: ProjectStatus.DISCOVERY,
      clientId: carelink.id,
      dueDate: new Date("2026-10-12"),
    },
    {
      name: "Migracion de reportes",
      summary: "Normalizacion de datos y dashboard de KPIs mensuales.",
      budget: 6400,
      status: ProjectStatus.DONE,
      clientId: northwind.id,
      dueDate: new Date("2026-07-08"),
    },
  ];

  await Promise.all(projects.map(async (project) => {
    const projectId = project.name.toLowerCase().replaceAll(" ", "-");
    const savedProject = await prisma.project.upsert({
      where: { id: projectId },
      update: project,
      create: {
        id: projectId,
        ...project,
      },
    });

    await prisma.task.deleteMany({
      where: {
        projectId: savedProject.id,
        title: { in: demoTaskTitles },
      },
    });

    await prisma.task.createMany({
      data: [
        {
          id: `${projectId}-requirements`,
          title: demoTaskTitles[0],
          status: TaskStatus.DONE,
          priority: 1,
          projectId: savedProject.id,
        },
        {
          id: `${projectId}-implementation`,
          title: demoTaskTitles[1],
          status: savedProject.status === ProjectStatus.DONE ? TaskStatus.DONE : TaskStatus.IN_PROGRESS,
          priority: 2,
          projectId: savedProject.id,
        },
        {
          id: `${projectId}-readme`,
          title: demoTaskTitles[2],
          status: TaskStatus.TODO,
          priority: 3,
          projectId: savedProject.id,
        },
      ],
      skipDuplicates: true,
    });
  }));
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
