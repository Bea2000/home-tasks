import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const supabase = await createClient();
  const { id } = await params;
  const body = await request.json();
  const { name, phone, callmebot_apikey } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  if (!phone?.trim()) {
    return NextResponse.json({ error: "Phone is required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("members")
    .update({
      name: name.trim(),
      phone: phone.trim(),
      callmebot_apikey: callmebot_apikey?.trim() || null,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(_request: Request, { params }: Params) {
  const supabase = await createClient();
  const { id } = await params;

  const { error } = await supabase.from("members").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return new NextResponse(null, { status: 204 });
}
