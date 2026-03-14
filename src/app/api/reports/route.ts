import { NextResponse } from "next/server";

import { getApiContext } from "@/lib/api/context";

export async function GET() {
  const context = await getApiContext();

  if (!context) {
    return NextResponse.json({ reports: [] });
  }

  const { data, error } = await context.supabase
    .from("reports")
    .select("id, procedure_id, pdf_url, report_json, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reports: data });
}
