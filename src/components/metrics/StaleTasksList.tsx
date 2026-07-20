import { Clock } from "lucide-react";
import { Task } from "@/types";
import { formatTimeAgo } from "@/lib/utils";

interface StaleTaskItem {
  task: Task;
  last_completed_at: string | null;
}

interface StaleTasksListProps {
  items: StaleTaskItem[];
}

export function StaleTasksList({ items }: StaleTasksListProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-border text-center">
        <p className="text-sm text-muted-foreground">No hay tareas definidas</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border">
        <Clock className="w-3.5 h-3.5 text-amber-500" />
        <span className="text-xs font-semibold text-amber-600">
          Más tiempo sin hacerse primero
        </span>
      </div>
      {items.map((item, idx) => (
        <div
          key={item.task.id}
          className={`flex items-center justify-between gap-3 px-4 py-3 ${
            idx < items.length - 1 ? "border-b border-border" : ""
          }`}
        >
          <span className="text-sm font-medium truncate">{item.task.name}</span>
          <span
            className={`text-xs font-semibold flex-shrink-0 ${
              item.last_completed_at
                ? "text-muted-foreground"
                : "text-rose-500"
            }`}
          >
            {item.last_completed_at
              ? formatTimeAgo(item.last_completed_at)
              : "Nunca"}
          </span>
        </div>
      ))}
    </div>
  );
}
