import { Member, PeriodSummary } from "@/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export async function sendCallMeBot(
  phone: string,
  apikey: string,
  text: string
): Promise<void> {
  const encoded = encodeURIComponent(text);
  const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encoded}&apikey=${apikey}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`CallMeBot error: ${res.status} ${await res.text()}`);
  }
}

export function buildWeeklySummary(
  weekSummary: PeriodSummary,
  weekStart: Date,
  weekEnd: Date
): string {
  const from = format(weekStart, "d MMM", { locale: es });
  const to = format(weekEnd, "d MMM", { locale: es });

  const lines: string[] = [
    `🏠 Resumen semanal (${from} - ${to})`,
    `⭐ Total: ${weekSummary.total_points} puntos`,
    "",
    "👤 Por persona:",
    ...weekSummary.by_member.map(
      ({ member, points }) => `  • ${member.name}: ${points} pts`
    ),
  ];

  if (weekSummary.by_task.length > 0) {
    lines.push("", "✅ Tareas completadas:");
    weekSummary.by_task.slice(0, 5).forEach(({ task, count }) => {
      lines.push(`  • ${task.name} × ${count}`);
    });
  }

  return lines.join("\n");
}

export async function sendWeeklySummaryToAll(
  members: Member[],
  summary: string
): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;

  const eligible = members.filter((m) => m.callmebot_apikey && m.phone);

  await Promise.allSettled(
    eligible.map(async (member) => {
      try {
        await sendCallMeBot(member.phone, member.callmebot_apikey!, summary);
        sent++;
      } catch {
        failed++;
      }
    })
  );

  return { sent, failed };
}
