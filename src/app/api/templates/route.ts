import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminContext, requireApiContext } from "@/lib/api/authz";

const templateSchema = z.object({
  name: z.string().min(2, "Template name is required"),
  specialty: z.string().min(2, "Specialty is required"),
  fields_json: z.array(z.record(z.string(), z.unknown())).optional(),
});

export async function GET() {
  const { error: authError, context } = await requireApiContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await context.supabase
    .from("templates")
    .select("id, name, specialty, fields_json, created_at")
    .eq("org_id", context.orgId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ templates: data });
}

export async function POST(request: Request) {
  const { error: authError, context } = await requireAdminContext();
  const parsed = templateSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid template data" }, { status: 400 });
  }

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await context.supabase
    .from("templates")
    .insert({
      org_id: context.orgId,
      name: parsed.data.name,
      specialty: parsed.data.specialty,
      fields_json: parsed.data.fields_json ?? [],
    })
    .select("id, name, specialty, fields_json")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
