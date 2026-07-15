"use client";

import { useActionState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import {
  createTaskAction,
  deleteProjectAction,
  deleteTaskAction,
  updateProjectAction,
  updateProjectStatusAction,
  updateTaskStatusAction,
} from "@/lib/actions";
import { ActionToast } from "@/components/action-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/status-badge";
import type { ClientRecord, ProjectRecord, ProjectStatus, Role, TaskStatus } from "@/lib/types";

const statusFlow: Record<ProjectStatus, ProjectStatus> = {
  DISCOVERY: "ACTIVE",
  ACTIVE: "DONE",
  BLOCKED: "ACTIVE",
  DONE: "DONE",
};

const taskStatusFlow: Record<TaskStatus, TaskStatus> = {
  TODO: "IN_PROGRESS",
  IN_PROGRESS: "REVIEW",
  REVIEW: "DONE",
  DONE: "DONE",
};

export function ProjectRowActions({
  clients,
  databaseReady,
  project,
  role,
}: {
  clients: ClientRecord[];
  databaseReady: boolean;
  project: ProjectRecord;
  role: Role;
}) {
  const [state, action, pending] = useActionState(updateProjectAction, null);
  const [taskState, taskAction, taskPending] = useActionState(createTaskAction, null);
  const canEdit = databaseReady && (role === "ADMIN" || role === "MANAGER");
  const canDelete = databaseReady && role === "ADMIN";

  return (
    <div className="flex flex-wrap gap-2">
      <ActionToast state={state} />
      <ActionToast state={taskState} />
      <Dialog>
        <DialogTrigger
          render={
            <Button
              size="icon-sm"
              variant="outline"
              disabled={!canEdit}
              aria-label={`Editar ${project.name}`}
            />
          }
        >
          <Edit3 aria-hidden className="size-4" />
        </DialogTrigger>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar proyecto</DialogTitle>
            <DialogDescription>
              Actualiza datos operativos y administra tareas del proyecto.
            </DialogDescription>
          </DialogHeader>
          <form action={action} className="grid gap-3">
            <input type="hidden" name="projectId" value={project.id} />
            <Input name="name" defaultValue={project.name} placeholder="Nombre" />
            <Textarea name="summary" defaultValue={project.summary} placeholder="Resumen operativo" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input name="budget" type="number" defaultValue={project.budget} placeholder="Budget USD" />
              <Input name="dueDate" type="date" defaultValue={project.dueDate} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                key={`${project.id}-status-${project.status}`}
                name="status"
                defaultValue={project.status}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DISCOVERY">Discovery</SelectItem>
                  <SelectItem value="ACTIVE">Activo</SelectItem>
                  <SelectItem value="BLOCKED">Bloqueado</SelectItem>
                  <SelectItem value="DONE">Terminado</SelectItem>
                </SelectContent>
              </Select>
              <Select
                key={`${project.id}-client-${project.client.id}`}
                name="clientId"
                defaultValue={project.client.id}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {state?.message ? (
              <Alert>
                <AlertDescription>{state.message}</AlertDescription>
              </Alert>
            ) : null}
            <Button type="submit" disabled={!canEdit || pending} className="justify-self-end">
              {pending ? "Guardando..." : "Guardar cambios"}
            </Button>
          </form>

          <div className="grid gap-3 border-t border-border pt-4">
            <div>
              <h3 className="text-sm font-medium text-foreground">Tareas</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Seguimiento simple de trabajo pendiente, revision y cierre.
              </p>
            </div>
            <form action={taskAction} className="grid gap-2 sm:grid-cols-[1fr_92px_auto]">
              <input type="hidden" name="projectId" value={project.id} />
              <input type="hidden" name="status" value="TODO" />
              <Input name="title" placeholder="Nueva tarea" disabled={!canEdit} />
              <Input
                name="priority"
                type="number"
                min="1"
                max="5"
                defaultValue="2"
                aria-label="Prioridad"
                disabled={!canEdit}
              />
              <Button type="submit" disabled={!canEdit || taskPending} className="gap-2">
                <Plus aria-hidden className="size-4" />
                {taskPending ? "..." : "Agregar"}
              </Button>
            </form>
            {taskState?.message ? (
              <Alert>
                <AlertDescription>{taskState.message}</AlertDescription>
              </Alert>
            ) : null}
            <div className="grid gap-2">
              {project.tasks.length ? (
                project.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="grid gap-2 rounded-md border border-border bg-background/40 p-3 sm:grid-cols-[1fr_auto]"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{task.title}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <StatusBadge status={task.status} />
                        <span className="font-mono text-xs text-muted-foreground">
                          P{task.priority}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <form action={updateTaskStatusAction}>
                        <input type="hidden" name="taskId" value={task.id} />
                        <input type="hidden" name="status" value={taskStatusFlow[task.status]} />
                        <Button
                          type="submit"
                          size="sm"
                          variant="outline"
                          disabled={!canEdit || task.status === "DONE"}
                        >
                          {task.status === "DONE" ? "Lista" : "Avanzar"}
                        </Button>
                      </form>
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={
                            <Button
                              aria-label={`Eliminar tarea ${task.title}`}
                              size="icon-sm"
                              variant="destructive"
                              disabled={!canDelete}
                            />
                          }
                        >
                          <Trash2 aria-hidden className="size-4" />
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Eliminar tarea</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta accion elimina la tarea del proyecto. No se puede deshacer.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <form action={deleteTaskAction}>
                              <input type="hidden" name="taskId" value={task.id} />
                              <AlertDialogAction type="submit" variant="destructive">
                                Eliminar
                              </AlertDialogAction>
                            </form>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))
              ) : (
                <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
                  Sin tareas registradas.
                </p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <form action={updateProjectStatusAction}>
        <input type="hidden" name="projectId" value={project.id} />
        <input type="hidden" name="status" value={statusFlow[project.status]} />
        <Button type="submit" size="sm" variant="outline" disabled={!canEdit || project.status === "DONE"}>
          {project.status === "DONE" ? "Cerrado" : "Avanzar"}
        </Button>
      </form>

      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button
              aria-label={`Eliminar ${project.name}`}
              size="icon-sm"
              variant="destructive"
              disabled={!canDelete}
            />
          }
        >
          <Trash2 aria-hidden className="size-4" />
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar proyecto</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminara el proyecto y sus tareas asociadas. Esta accion no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <form action={deleteProjectAction}>
              <input type="hidden" name="projectId" value={project.id} />
              <AlertDialogAction type="submit" variant="destructive">
                Eliminar
              </AlertDialogAction>
            </form>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
