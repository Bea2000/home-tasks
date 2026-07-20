import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const supabase = await createClient();
  const { id } = await params;
  const body = await request.json();
  const { completed_at } = body;

  if (!completed_at) {
    return NextResponse.json(
      { error: "completed_at is required" },
      { status: 400 }
    );
  }

  const date = new Date(completed_at);
  if (Number.isNaN(date.getTime())) {
    return NextResponse.json(
      { error: "completed_at must be a valid date" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("task_completions")
    .update({ completed_at: date.toISOString() })
    .eq("id", id)
    .select(`*, task:tasks(id, name, points), member:members(id, name, phone)`)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(_request: Request, { params }: Params) {
  const supabase = await createClient();
  const { id } = await params;

  const { error } = await supabase
    .from("task_completions")
    .delete()
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return new NextResponse(null, { status: 204 });
}
