"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth, requireUser } from "./auth";
import { getDb, hasDatabaseUrl } from "./db";
import { clientSchema, projectSchema, taskSchema } from "./validations";
import type { ProjectStatus, TaskStatus } from "./types";

export async function logoutAction() {
  await requireUser();

  if (hasDatabaseUrl()) {
    await auth.api.signOut({
      headers: await headers(),
    });
  }

  redirect("/login");
}

export async function createProjectAction(_: unknown, formData: FormData) {
  const user = await requireUser();
  if (user.role === "VIEWER") {
    return { ok: false, message: "Tu rol no permite crear proyectos." };
  }

  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    summary: formData.get("summary"),
    budget: formData.get("budget"),
    status: formData.get("status"),
    clientId: formData.get("clientId"),
    dueDate: formData.get("dueDate"),
  });

  if (!parsed.success) {
    return { ok: false, message: "Revisa los campos del proyecto." };
  }

  if (!hasDatabaseUrl()) {
    return {
      ok: false,
      message: "Modo demo: conecta PostgreSQL y ejecuta migrate/seed para guardar.",
    };
  }

  await getDb().project.create({
    data: {
      ...parsed.data,
      dueDate: new Date(parsed.data.dueDate),
    },
  });

  revalidatePath("/dashboard");
  return { ok: true, message: "Proyecto creado." };
}

export async function updateProjectAction(_: unknown, formData: FormData) {
  const user = await requireUser();
  if (user.role === "VIEWER") {
    return { ok: false, message: "Tu rol no permite editar proyectos." };
  }

  const projectId = String(formData.get("projectId") ?? "");
  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    summary: formData.get("summary"),
    budget: formData.get("budget"),
    status: formData.get("status"),
    clientId: formData.get("clientId"),
    dueDate: formData.get("dueDate"),
  });

  if (!projectId || !parsed.success) {
    return { ok: false, message: "Revisa los campos del proyecto." };
  }

  if (!hasDatabaseUrl()) {
    return {
      ok: false,
      message: "Modo demo: conecta PostgreSQL y ejecuta migrate/seed para editar.",
    };
  }

  await getDb().project.update({
    where: { id: projectId },
    data: {
      ...parsed.data,
      dueDate: new Date(parsed.data.dueDate),
    },
  });

  revalidatePath("/dashboard");
  return { ok: true, message: "Proyecto actualizado." };
}

export async function updateProjectStatusAction(formData: FormData) {
  const user = await requireUser();
  if (user.role === "VIEWER") {
    return;
  }

  const projectId = String(formData.get("projectId") ?? "");
  const status = String(formData.get("status") ?? "") as ProjectStatus;
  const validStatuses: ProjectStatus[] = ["DISCOVERY", "ACTIVE", "BLOCKED", "DONE"];

  if (!projectId || !validStatuses.includes(status) || !hasDatabaseUrl()) {
    return;
  }

  await getDb().project.update({
    where: { id: projectId },
    data: { status },
  });

  revalidatePath("/dashboard");
}

export async function deleteProjectAction(formData: FormData) {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    return;
  }

  const projectId = String(formData.get("projectId") ?? "");
  if (!projectId || !hasDatabaseUrl()) {
    return;
  }

  await getDb().project.delete({
    where: { id: projectId },
  });

  revalidatePath("/dashboard");
}

export async function createTaskAction(_: unknown, formData: FormData) {
  const user = await requireUser();
  if (user.role === "VIEWER") {
    return { ok: false, message: "Tu rol no permite crear tareas." };
  }

  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    status: formData.get("status") ?? "TODO",
    priority: formData.get("priority") ?? 2,
    projectId: formData.get("projectId"),
  });

  if (!parsed.success) {
    return { ok: false, message: "Revisa titulo y prioridad de la tarea." };
  }

  if (!hasDatabaseUrl()) {
    return {
      ok: false,
      message: "Modo demo: conecta PostgreSQL y ejecuta migrate/seed para guardar tareas.",
    };
  }

  await getDb().task.create({
    data: parsed.data,
  });

  revalidatePath("/dashboard");
  return { ok: true, message: "Tarea creada." };
}

export async function updateTaskStatusAction(formData: FormData) {
  const user = await requireUser();
  if (user.role === "VIEWER") {
    return;
  }

  const taskId = String(formData.get("taskId") ?? "");
  const status = String(formData.get("status") ?? "") as TaskStatus;
  const validStatuses: TaskStatus[] = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"];

  if (!taskId || !validStatuses.includes(status) || !hasDatabaseUrl()) {
    return;
  }

  await getDb().task.update({
    where: { id: taskId },
    data: { status },
  });

  revalidatePath("/dashboard");
}

export async function deleteTaskAction(formData: FormData) {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    return;
  }

  const taskId = String(formData.get("taskId") ?? "");
  if (!taskId || !hasDatabaseUrl()) {
    return;
  }

  await getDb().task.delete({
    where: { id: taskId },
  });

  revalidatePath("/dashboard");
}

export async function createClientAction(_: unknown, formData: FormData) {
  const user = await requireUser();
  if (user.role === "VIEWER") {
    return { ok: false, message: "Tu rol no permite crear clientes." };
  }

  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    industry: formData.get("industry"),
    contact: formData.get("contact"),
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { ok: false, message: "Revisa los datos del cliente." };
  }

  if (!hasDatabaseUrl()) {
    return {
      ok: false,
      message: "Modo demo: conecta PostgreSQL y ejecuta migrate/seed para guardar clientes.",
    };
  }

  await getDb().client.create({
    data: parsed.data,
  });

  revalidatePath("/dashboard");
  return { ok: true, message: "Cliente creado." };
}

export async function updateClientAction(_: unknown, formData: FormData) {
  const user = await requireUser();
  if (user.role === "VIEWER") {
    return { ok: false, message: "Tu rol no permite editar clientes." };
  }

  const clientId = String(formData.get("clientId") ?? "");
  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    industry: formData.get("industry"),
    contact: formData.get("contact"),
    email: formData.get("email"),
  });

  if (!clientId || !parsed.success) {
    return { ok: false, message: "Revisa los datos del cliente." };
  }

  if (!hasDatabaseUrl()) {
    return {
      ok: false,
      message: "Modo demo: conecta PostgreSQL y ejecuta migrate/seed para editar clientes.",
    };
  }

  await getDb().client.update({
    where: { id: clientId },
    data: parsed.data,
  });

  revalidatePath("/dashboard");
  return { ok: true, message: "Cliente actualizado." };
}

export async function deleteClientAction(formData: FormData) {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    return;
  }

  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId || !hasDatabaseUrl()) {
    return;
  }

  const projects = await getDb().project.count({
    where: { clientId },
  });

  if (projects > 0) {
    return;
  }

  await getDb().client.delete({
    where: { id: clientId },
  });

  revalidatePath("/dashboard");
}
