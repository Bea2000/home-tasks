import { TaskCompletion } from "@/types";
import { formatTimeAgo, formatPoints } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

interface RecentCompletionsProps {
  completions: TaskCompletion[];
}

export function RecentCompletions({ completions }: RecentCompletionsProps) {
  if (completions.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-border text-center">
        <p className="text-sm text-muted-foreground">Aún no hay tareas completadas</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      {completions.map((completion, idx) => (
        <div
          key={completion.id}
          className={`flex items-center gap-3 px-4 py-3 ${
            idx < completions.length - 1 ? "border-b border-border" : ""
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{completion.task?.name}</p>
            <p className="text-xs text-muted-foreground">
              {completion.member?.name} · {formatTimeAgo(completion.completed_at)}
            </p>
          </div>
          <span className="text-xs font-semibold text-primary flex-shrink-0">
            +{formatPoints(completion.points_earned)}
          </span>
        </div>
      ))}
    </div>
  );
}
