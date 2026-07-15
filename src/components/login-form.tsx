"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, LogIn, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({ demoMode }: { demoMode: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    setError(null);

    if (demoMode) {
      router.push("/dashboard");
      return;
    }

    startTransition(async () => {
      const result = await authClient.signIn.email({
        email: String(formData.get("email")),
        password: String(formData.get("password")),
      });

      if (result.error) {
        setError("Credenciales invalidas o usuario no inicializado.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    });
  }

  return (
    <form action={submit} className="grid gap-4">
      <Label className="grid gap-2 text-sm font-medium">
        Email
        <span className="flex items-center gap-2 rounded-md border border-input bg-background px-3">
          <Mail aria-hidden className="size-4 text-muted-foreground" />
          <Input
            name="email"
            type="email"
            autoComplete="email"
            defaultValue="admin@ariel.dev"
            className="h-11 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
            required
          />
        </span>
      </Label>
      <Label className="grid gap-2 text-sm font-medium">
        Password
        <span className="flex items-center gap-2 rounded-md border border-input bg-background px-3">
          <LockKeyhole aria-hidden className="size-4 text-muted-foreground" />
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            defaultValue="Admin123!"
            className="h-11 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
            required
          />
        </span>
      </Label>
      {error ? (
        <Alert>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <Button
        type="submit"
        disabled={pending}
        className="h-11 gap-2 bg-cyan-400 text-slate-950 hover:bg-cyan-300"
      >
        <LogIn aria-hidden className="size-4" />
        {pending ? "Entrando..." : demoMode ? "Abrir demo" : "Entrar al panel"}
      </Button>
    </form>
  );
}
