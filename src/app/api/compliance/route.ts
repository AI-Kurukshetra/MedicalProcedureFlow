import { NextResponse } from "next/server";
import { z } from "zod";

import { getApiContext } from "@/lib/api/context";

const complianceSchema = z.object({
  report_type: z.string().min(2, "Report type is required"),
  status: z.string().optional(),
});

export async function GET() {
  const context = await getApiContext();

  if (!context) {
    return NextResponse.json({
      compliance_records: [
        {
          id: "cmp_demo_001",
          report_type: "Daily compliance review",
          status: "open",
          created_at: new Date().toISOString(),
        },
      ],
    });
  }

  const { data, error } = await context.supabase
    .from("compliance_records")
    .select("id, report_type, status, created_at")
    .eq("org_id", context.orgId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ compliance_records: data });
}

export async function POST(request: Request) {
  const context = await getApiContext();
  const parsed = complianceSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid compliance data" }, { status: 400 });
  }

  if (!context) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await context.supabase
    .from("compliance_records")
    .insert({
      org_id: context.orgId,
      report_type: parsed.data.report_type,
      status: parsed.data.status ?? "open",
    })
    .select("id, report_type, status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
