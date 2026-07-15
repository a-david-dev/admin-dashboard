import { redirect } from "next/navigation";
import { BarChart3 } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionUser } from "@/lib/auth";
import { hasDatabaseUrl } from "@/lib/db";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user && hasDatabaseUrl()) redirect("/dashboard");

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <Card className="w-full max-w-md shadow-2xl shadow-black/30">
        <CardHeader className="flex-row items-center gap-3">
          <span className="grid size-11 place-items-center rounded-md bg-cyan-400 text-slate-950">
            <BarChart3 aria-hidden className="size-5" />
          </span>
          <div>
            <CardTitle>Portfolio Admin</CardTitle>
            <p className="text-sm text-muted-foreground">Ariel David Hernandez Padilla</p>
          </div>
        </CardHeader>
        <CardContent>
          <LoginForm demoMode={!hasDatabaseUrl()} />
        </CardContent>
      </Card>
    </main>
  );
}
