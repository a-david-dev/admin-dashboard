import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Ingresa un email valido."),
  password: z.string().min(8, "La contrasena debe tener al menos 8 caracteres."),
});

export const projectSchema = z.object({
  name: z.string().min(3).max(80),
  summary: z.string().min(10).max(240),
  budget: z.coerce.number().int().positive(),
  status: z.enum(["DISCOVERY", "ACTIVE", "BLOCKED", "DONE"]),
  clientId: z.string().min(1),
  dueDate: z.string().min(10),
});

export const taskSchema = z.object({
  title: z.string().min(3).max(120),
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]),
  priority: z.coerce.number().int().min(1).max(5),
  projectId: z.string().min(1),
});

export const clientSchema = z.object({
  name: z.string().min(2).max(80),
  industry: z.string().min(2).max(80),
  contact: z.string().min(2).max(80),
  email: z.email(),
});
