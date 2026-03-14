import { NextResponse } from "next/server";

import { getApiContext } from "@/lib/api/context";

export async function GET() {
  const context = await getApiContext();

  if (!context) {
    return NextResponse.json({ billing_codes: [] });
  }

  const { data, error } = await context.supabase
    .from("billing_codes")
    .select("id, procedure_id, cpt_code, icd_code, description, confidence");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ billing_codes: data });
}
