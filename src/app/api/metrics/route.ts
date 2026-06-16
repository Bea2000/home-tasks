import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { format, eachDayOfInterval, parseISO } from "date-fns";
import { MetricsResult, PointsByDayRow } from "@/types";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const from = searchParams.get("from") ?? format(new Date(), "yyyy-MM-01");
  const to =
    searchParams.get("to") ?? format(new Date(), "yyyy-MM-dd");

  const fromISO = `${from}T00:00:00.000Z`;
  const toISO = `${to}T23:59:59.999Z`;

  const [completionsRes, membersRes] = await Promise.all([
    supabase
      .from("task_completions")
      .select(`*, task:tasks(id, name, points), member:members(id, name)`)
      .gte("completed_at", fromISO)
      .lte("completed_at", toISO),
    supabase.from("members").select("*").order("name"),
  ]);

  if (completionsRes.error) {
    return NextResponse.json({ error: completionsRes.error.message }, { status: 500 });
  }
  if (membersRes.error) {
    return NextResponse.json({ error: membersRes.error.message }, { status: 500 });
  }

  const completions = completionsRes.data ?? [];
  const members = membersRes.data ?? [];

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

  // Task frequency
  const taskMap = new Map<
    string,
    { task: (typeof completions)[0]["task"]; count: number; total_points: number }
  >();

  completions.forEach((c) => {
    if (!c.task) return;
    const entry = taskMap.get(c.task_id) ?? {
      task: c.task,
      count: 0,
      total_points: 0,
    };
    entry.count++;
    entry.total_points += c.points_earned;
    taskMap.set(c.task_id, entry);
  });

  const taskFrequency = Array.from(taskMap.values()).sort(
    (a, b) => b.count - a.count
  );

  const result: MetricsResult = {
    points_by_day: pointsByDay,
    task_frequency: taskFrequency,
    members,
  };

  return NextResponse.json(result);
}
