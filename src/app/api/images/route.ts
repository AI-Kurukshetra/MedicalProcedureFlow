import { NextResponse } from "next/server";

import { getApiContext } from "@/lib/api/context";

export async function GET() {
  const context = await getApiContext();

  if (!context) {
    return NextResponse.json({ images: [] });
  }

  const { data, error } = await context.supabase
    .from("procedure_images")
    .select("id, procedure_id, storage_url, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ images: data });
}
