import { formatPoints } from "@/lib/utils";
import { Member } from "@/types";

interface SummaryCardProps {
  label: string;
  total: number;
  byMember: { member: Member; points: number }[];
  emoji: string;
}

export function SummaryCard({ label, total, byMember, emoji }: SummaryCardProps) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-border">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {emoji} {label}
        </span>
        <span className="text-2xl font-bold text-primary">{formatPoints(total)}</span>
      </div>
      {byMember.length > 0 && (
        <div className="space-y-2">
          {byMember.map(({ member, points }) => (
            <div key={member.id} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium">{member.name}</span>
              </div>
              <span className="text-sm font-semibold text-primary">
                {formatPoints(points)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
