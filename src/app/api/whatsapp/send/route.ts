import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  buildWeeklySummary,
  sendWeeklySummaryToAll,
} from "@/lib/whatsapp";
import { getWeekRange } from "@/lib/utils";
import { PeriodSummary } from "@/types";

export async function POST() {
  const supabase = await createClient();
  const { from, to } = getWeekRange();
  const fromISO = from.toISOString();
  const toISO = to.toISOString();

  const [membersRes, completionsRes] = await Promise.all([
    supabase.from("members").select("*"),
    supabase
      .from("task_completions")
      .select(`*, task:tasks(id, name, points), member:members(id, name)`)
      .gte("completed_at", fromISO)
      .lte("completed_at", toISO),
  ]);

  if (membersRes.error || completionsRes.error) {
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }

  const members = membersRes.data ?? [];
  const completions = completionsRes.data ?? [];

  // Build period summary
  const byMember = members.map((m) => ({
    member: m,
    points: completions
      .filter((c) => c.member_id === m.id)
      .reduce((sum, c) => sum + c.points_earned, 0),
  }));

  const taskMap = new Map<string, { task: NonNullable<typeof completions[0]["task"]>; points: number; count: number }>();
  completions.forEach((c) => {
    if (!c.task) return;
    const entry = taskMap.get(c.task_id) ?? { task: c.task, points: 0, count: 0 };
    entry.points += c.points_earned;
    entry.count++;
    taskMap.set(c.task_id, entry);
  });

  const summary: PeriodSummary = {
    total_points: completions.reduce((sum, c) => sum + c.points_earned, 0),
    by_member: byMember,
    by_task: Array.from(taskMap.values()).sort((a, b) => b.count - a.count),
  };

  const message = buildWeeklySummary(summary, from, to);
  const result = await sendWeeklySummaryToAll(members, message);

  return NextResponse.json({
    message: "Weekly summary sent",
    ...result,
  });
}
