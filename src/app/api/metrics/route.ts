import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { format, eachDayOfInterval, parseISO } from "date-fns";
import { MetricsResult, PointsByDayRow, Task } from "@/types";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const from = searchParams.get("from") ?? format(new Date(), "yyyy-MM-01");
  const to =
    searchParams.get("to") ?? format(new Date(), "yyyy-MM-dd");

  const fromISO = `${from}T00:00:00.000Z`;
  const toISO = `${to}T23:59:59.999Z`;

  const [completionsRes, membersRes, tasksRes, lastCompletionsRes] =
    await Promise.all([
      supabase
        .from("task_completions")
        .select(`*, task:tasks(id, name, points), member:members(id, name)`)
        .gte("completed_at", fromISO)
        .lte("completed_at", toISO),
      supabase.from("members").select("*").order("name"),
      supabase.from("tasks").select("*").order("name"),
      supabase
        .from("task_completions")
        .select("task_id, completed_at")
        .order("completed_at", { ascending: false }),
    ]);

  if (completionsRes.error) {
    return NextResponse.json({ error: completionsRes.error.message }, { status: 500 });
  }
  if (membersRes.error) {
    return NextResponse.json({ error: membersRes.error.message }, { status: 500 });
  }
  if (tasksRes.error) {
    return NextResponse.json({ error: tasksRes.error.message }, { status: 500 });
  }
  if (lastCompletionsRes.error) {
    return NextResponse.json({ error: lastCompletionsRes.error.message }, { status: 500 });
  }

  const completions = completionsRes.data ?? [];
  const members = membersRes.data ?? [];
  const tasks = (tasksRes.data ?? []) as Task[];
  const lastCompletions = lastCompletionsRes.data ?? [];

  // Points by day per member
  const days = eachDayOfInterval({
    start: parseISO(from),
    end: parseISO(to),
  });

  const pointsByDay: PointsByDayRow[] = days.map((day) => {
    const dayStr = format(day, "yyyy-MM-dd");
    const row: PointsByDayRow = { date: dayStr };
    members.forEach((m) => {
      row[m.name] = completions
        .filter(
          (c) =>
            c.member?.id === m.id &&
            format(new Date(c.completed_at), "yyyy-MM-dd") === dayStr
        )
        .reduce((sum, c) => sum + c.points_earned, 0);
    });
    return row;
  });

  // Completions per member in range
  const byMember = members.map((member) => {
    const memberCompletions = completions.filter(
      (c) => c.member_id === member.id
    );
    return {
      member,
      count: memberCompletions.length,
      points: memberCompletions.reduce((sum, c) => sum + c.points_earned, 0),
    };
  }).sort((a, b) => b.count - a.count);

  // Last completion per task (all time)
  const lastDoneMap = new Map<string, string>();
  for (const row of lastCompletions) {
    if (!lastDoneMap.has(row.task_id)) {
      lastDoneMap.set(row.task_id, row.completed_at);
    }
  }

  const tasksLastDone = tasks
    .map((task) => ({
      task,
      last_completed_at: lastDoneMap.get(task.id) ?? null,
    }))
    .sort((a, b) => {
      if (a.last_completed_at === null && b.last_completed_at === null) {
        return a.task.name.localeCompare(b.task.name);
      }
      if (a.last_completed_at === null) return -1;
      if (b.last_completed_at === null) return 1;
      return (
        new Date(a.last_completed_at).getTime() -
        new Date(b.last_completed_at).getTime()
      );
    });

  const result: MetricsResult = {
    points_by_day: pointsByDay,
    members,
    by_member: byMember,
    tasks_last_done: tasksLastDone,
    total_completions: completions.length,
    total_points: completions.reduce((sum, c) => sum + c.points_earned, 0),
  };

  return NextResponse.json(result);
}
