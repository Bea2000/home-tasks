import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Delegate to the send route logic
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? new URL(request.url).origin
    : "http://localhost:3000";

  const res = await fetch(`${baseUrl}/api/whatsapp/send`, {
    method: "POST",
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
