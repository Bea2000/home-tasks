import { Task } from "@/types";
import { formatPoints } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface TaskFrequencyItem {
  task: Task;
  count: number;
  total_points: number;
}

interface TaskFrequencyListProps {
  items: TaskFrequencyItem[];
}

export function TaskFrequencyList({ items }: TaskFrequencyListProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-border text-center">
        <p className="text-sm text-muted-foreground">Sin datos para el período</p>
      </div>
    );
  }

  const maxCount = items[0]?.count ?? 1;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
          <TrendingUp className="w-3.5 h-3.5" /> Más hechas
        </span>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-rose-500">
          Menos hechas <TrendingDown className="w-3.5 h-3.5" />
        </span>
      </div>
      {items.map((item, idx) => (
        <div
          key={item.task.id}
          className={`px-4 py-3 ${idx < items.length - 1 ? "border-b border-border" : ""}`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium">{item.task.name}</span>
            <div className="flex items-center gap-2 flex-shrink-0 ml-2">
              <span className="text-xs text-muted-foreground">×{item.count}</span>
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                {formatPoints(item.total_points)}
              </span>
            </div>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${(item.count / maxCount) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
