"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { createProjectAction } from "@/lib/actions";
import { ActionToast } from "@/components/action-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ClientRecord, Role } from "@/lib/types";

export function ProjectForm({
  clients,
  databaseReady,
  role,
}: {
  clients: ClientRecord[];
  databaseReady: boolean;
  role: Role;
}) {
  const [state, action, pending] = useActionState(createProjectAction, null);
  const disabled = role === "VIEWER" || !databaseReady;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nuevo proyecto</CardTitle>
        <CardDescription>
          Validado con Zod y persistido en PostgreSQL cuando hay `DATABASE_URL`.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ActionToast state={state} />
        <form action={action} className="grid gap-3">
          <Input name="name" placeholder="Nombre" disabled={disabled} />
          <Textarea name="summary" placeholder="Resumen operativo" disabled={disabled} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input name="budget" type="number" placeholder="Budget USD" disabled={disabled} />
            <Input name="dueDate" type="date" disabled={disabled} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select name="status" defaultValue="DISCOVERY" disabled={disabled}>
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
            <Select name="clientId" defaultValue={clients[0]?.id} disabled={disabled}>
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
          {!databaseReady ? (
            <Alert>
              <AlertDescription>
                Modo demo: levanta PostgreSQL y define `DATABASE_URL` para guardar cambios.
              </AlertDescription>
            </Alert>
          ) : null}
          <Button type="submit" disabled={pending || disabled} className="gap-2">
            <Plus aria-hidden className="size-4" />
            {pending ? "Guardando..." : "Crear"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
