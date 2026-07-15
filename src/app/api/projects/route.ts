import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getProjects } from "@/lib/data";

export async function GET(request: Request) {
  await requireUser();

  const { searchParams } = new URL(request.url);
  const projects = await getProjects({
    query: searchParams.get("query") ?? undefined,
    status: (searchParams.get("status") as never) ?? "ALL",
    page: Number(searchParams.get("page") ?? 1),
  });

  return NextResponse.json(projects);
}
