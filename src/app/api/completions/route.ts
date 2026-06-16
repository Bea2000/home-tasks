import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? 20);
  const offset = Number(searchParams.get("offset") ?? 0);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  let query = supabase
    .from("task_completions")
    .select(
      `*, task:tasks(id, name, points), member:members(id, name, phone)`
    )
    .order("completed_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (from) query = query.gte("completed_at", from);
  if (to) query = query.lte("completed_at", to);

  const { data, error } = await query;

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();
  const { task_id, member_id } = body;

  if (!task_id || !member_id) {
    return NextResponse.json(
      { error: "task_id and member_id are required" },
      { status: 400 }
    );
  }

  // Fetch current task points to snapshot
  const { data: task, error: taskError } = await supabase
    .from("tasks")
    .select("points")
    .eq("id", task_id)
    .single();

  if (taskError || !task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const { data, error } = await supabase
    .from("task_completions")
    .insert({
      task_id,
      member_id,
      points_earned: task.points,
    })
    .select(`*, task:tasks(id, name, points), member:members(id, name, phone)`)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
