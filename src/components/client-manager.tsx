"use client";

import { useActionState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import {
  createClientAction,
  deleteClientAction,
  updateClientAction,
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { ClientRecord, Role } from "@/lib/types";

export function ClientManager({
  clients,
  databaseReady,
  role,
}: {
  clients: ClientRecord[];
  databaseReady: boolean;
  role: Role;
}) {
  const [state, action, pending] = useActionState(createClientAction, null);
  const canEdit = databaseReady && (role === "ADMIN" || role === "MANAGER");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clientes</CardTitle>
        <CardDescription>Catalogo usado por proyectos y filtros.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <ActionToast state={state} />
        <form action={action} className="grid gap-2">
          <Input name="name" placeholder="Nombre" disabled={!canEdit} />
          <Input name="industry" placeholder="Industria" disabled={!canEdit} />
          <Input name="contact" placeholder="Contacto" disabled={!canEdit} />
          <Input name="email" type="email" placeholder="Email" disabled={!canEdit} />
          {state?.message ? (
            <Alert>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          ) : null}
          {!databaseReady ? (
            <Alert>
              <AlertDescription>
                Modo demo: conecta PostgreSQL para crear, editar o borrar clientes.
              </AlertDescription>
            </Alert>
          ) : null}
          <Button type="submit" disabled={!canEdit || pending} className="gap-2">
            <Plus aria-hidden className="size-4" />
            {pending ? "Guardando..." : "Crear cliente"}
          </Button>
        </form>

        <div className="grid gap-2">
          {clients.map((client) => (
            <ClientRow
              key={client.id}
              client={client}
              databaseReady={databaseReady}
              role={role}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ClientRow({
  client,
  databaseReady,
  role,
}: {
  client: ClientRecord;
  databaseReady: boolean;
  role: Role;
}) {
  const [state, action, pending] = useActionState(updateClientAction, null);
  const canEdit = databaseReady && (role === "ADMIN" || role === "MANAGER");
  const canDelete = databaseReady && role === "ADMIN" && (client.projectCount ?? 0) === 0;

  return (
    <div className="rounded-md border border-border bg-background/40 p-3">
      <ActionToast state={state} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">{client.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{client.industry}</p>
        </div>
        <Badge variant="outline">{client.projectCount ?? 0}</Badge>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {client.contact} · {client.email}
      </p>
      <div className="mt-3 flex gap-2">
        <Dialog>
          <DialogTrigger
            render={
              <Button
                size="icon-sm"
                variant="outline"
                disabled={!canEdit}
                aria-label={`Editar ${client.name}`}
              />
            }
          >
            <Edit3 aria-hidden className="size-4" />
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar cliente</DialogTitle>
              <DialogDescription>
                Mantiene actualizado el catalogo para nuevos proyectos.
              </DialogDescription>
            </DialogHeader>
            <form action={action} className="grid gap-3">
              <input type="hidden" name="clientId" value={client.id} />
              <Input name="name" defaultValue={client.name} placeholder="Nombre" />
              <Input name="industry" defaultValue={client.industry} placeholder="Industria" />
              <Input name="contact" defaultValue={client.contact} placeholder="Contacto" />
              <Input name="email" type="email" defaultValue={client.email} placeholder="Email" />
              {state?.message ? (
                <Alert>
                  <AlertDescription>{state.message}</AlertDescription>
                </Alert>
              ) : null}
              <Button type="submit" disabled={pending} className="justify-self-end">
                {pending ? "Guardando..." : "Guardar"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button
                aria-label={`Eliminar ${client.name}`}
                size="icon-sm"
                variant="destructive"
                disabled={!canDelete}
                title={!canDelete && (client.projectCount ?? 0) > 0 ? "Tiene proyectos asociados" : undefined}
              />
            }
          >
            <Trash2 aria-hidden className="size-4" />
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Eliminar cliente</AlertDialogTitle>
              <AlertDialogDescription>
                Solo se puede eliminar un cliente sin proyectos asociados. Esta accion no se puede deshacer.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <form action={deleteClientAction}>
                <input type="hidden" name="clientId" value={client.id} />
                <AlertDialogAction type="submit" variant="destructive">
                  Eliminar
                </AlertDialogAction>
              </form>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
