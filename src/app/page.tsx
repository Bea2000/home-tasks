import { createClient } from "@/lib/supabase/server";
import { getWeekRange, getMonthRange } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { SummaryCard } from "@/components/dashboard/WeekMonthSummary";
import { RecentCompletions } from "@/components/dashboard/RecentCompletions";
import { QuickComplete } from "@/components/dashboard/QuickComplete";
import { Member, Task, TaskCompletion } from "@/types";

async function getDashboardData() {
  const supabase = await createClient();
  const { from: weekFrom, to: weekTo } = getWeekRange();
  const { from: monthFrom, to: monthTo } = getMonthRange();

  const [membersRes, tasksRes, weekRes, monthRes, recentRes] = await Promise.all([
    supabase.from("members").select("*").order("name"),
    supabase.from("tasks").select("*").order("name"),
    supabase
      .from("task_completions")
      .select("*, member:members(id, name, phone, callmebot_apikey, created_at)")
      .gte("completed_at", weekFrom.toISOString())
      .lte("completed_at", weekTo.toISOString()),
    supabase
      .from("task_completions")
      .select("*, member:members(id, name, phone, callmebot_apikey, created_at)")
      .gte("completed_at", monthFrom.toISOString())
      .lte("completed_at", monthTo.toISOString()),
    supabase
      .from("task_completions")
      .select("*, task:tasks(id, name, points, created_at, updated_at), member:members(id, name, phone, callmebot_apikey, created_at)")
      .order("completed_at", { ascending: false })
      .limit(5),
  ]);

  const members: Member[] = membersRes.data ?? [];
  const tasks: Task[] = tasksRes.data ?? [];

  function buildByMember(completions: TaskCompletion[]) {
    return members.map((m) => ({
      member: m,
      points: completions
        .filter((c) => c.member_id === m.id)
        .reduce((sum, c) => sum + c.points_earned, 0),
    }));
  }

  const weekCompletions: TaskCompletion[] = weekRes.data ?? [];
  const monthCompletions: TaskCompletion[] = monthRes.data ?? [];

  return {
    members,
    tasks,
    week: {
      total: weekCompletions.reduce((s, c) => s + c.points_earned, 0),
      byMember: buildByMember(weekCompletions),
    },
    month: {
      total: monthCompletions.reduce((s, c) => s + c.points_earned, 0),
      byMember: buildByMember(monthCompletions),
    },
    recent: (recentRes.data ?? []) as TaskCompletion[],
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <>
      <PageHeader
        title="🏠 Home Tasks"
        subtitle={new Date().toLocaleDateString("es", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
      />

      <QuickComplete tasks={data.tasks} members={data.members} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
        <SummaryCard
          label="Esta semana"
          total={data.week.total}
          byMember={data.week.byMember}
          emoji="📅"
        />
        <SummaryCard
          label="Este mes"
          total={data.month.total}
          byMember={data.month.byMember}
          emoji="🗓️"
        />
      </div>

      <div className="mt-5">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Últimas acciones
        </h2>
        <RecentCompletions completions={data.recent} />
      </div>
    </>
  );
}
