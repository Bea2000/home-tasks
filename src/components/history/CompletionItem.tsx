import { TaskCompletion } from "@/types";
import { formatTimeAgo, formatDate, formatPoints } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

interface CompletionItemProps {
  completion: TaskCompletion;
  showDate?: boolean;
}

export function CompletionItem({ completion, showDate }: CompletionItemProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">{completion.task?.name}</p>
        <p className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground/70">{completion.member?.name}</span>
          {" · "}
          {showDate
            ? formatDate(completion.completed_at)
            : formatTimeAgo(completion.completed_at)}
        </p>
      </div>
      <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full flex-shrink-0">
        +{formatPoints(completion.points_earned)}
      </span>
    </div>
  );
}
