import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { getDb, hasDatabaseUrl } from "./db";
import { demoUser } from "./demo-data";
import type { SessionUser } from "./types";

export const auth = betterAuth({
  appName: "Ariel Portfolio Admin",
  secret:
    process.env.BETTER_AUTH_SECRET ??
    "portfolio-admin-local-secret-change-before-production",
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  database: hasDatabaseUrl()
    ? prismaAdapter(getDb(), {
        provider: "postgresql",
      })
    : undefined,
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "VIEWER",
        input: false,
      },
    },
  },
  plugins: [nextCookies()],
});

export async function getSessionUser(): Promise<SessionUser | null> {
  if (!hasDatabaseUrl()) {
    return demoUser;
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: (session.user.role as SessionUser["role"]) ?? "VIEWER",
  };
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}
