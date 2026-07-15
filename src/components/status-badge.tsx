import type { ProjectStatus, TaskStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

const labels: Record<ProjectStatus | TaskStatus, string> = {
  ACTIVE: "Activo",
  BLOCKED: "Bloqueado",
  DISCOVERY: "Discovery",
  DONE: "Terminado",
  IN_PROGRESS: "En progreso",
  REVIEW: "Review",
  TODO: "Pendiente",
};

const tones: Record<ProjectStatus | TaskStatus, string> = {
  ACTIVE: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  BLOCKED: "border-rose-400/30 bg-rose-400/10 text-rose-200",
  DISCOVERY: "border-sky-400/30 bg-sky-400/10 text-sky-200",
  DONE: "border-slate-500/40 bg-slate-700/40 text-slate-200",
  IN_PROGRESS: "border-cyan-400/30 bg-cyan-400/10 text-cyan-200",
  REVIEW: "border-violet-400/30 bg-violet-400/10 text-violet-200",
  TODO: "border-amber-400/30 bg-amber-400/10 text-amber-200",
};

export function StatusBadge({ status }: { status: ProjectStatus | TaskStatus }) {
  return (
    <Badge variant="outline" className={tones[status]}>
      {labels[status]}
    </Badge>
  );
}
