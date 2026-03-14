import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminContext } from "@/lib/api/authz";

const updateTemplateSchema = z.object({
  name: z.string().min(2, "Template name is required").optional(),
  specialty: z.string().min(2, "Specialty is required").optional(),
  fields_json: z.array(z.record(z.string(), z.unknown())).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error: authError, context } = await requireAdminContext();
  const parsed = updateTemplateSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid template payload." }, { status: 400 });
  }

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  if (Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "At least one field is required." }, { status: 400 });
  }

  const { data, error } = await context.supabase
    .from("templates")
    .update(parsed.data)
    .eq("id", id)
    .eq("org_id", context.orgId)
    .select("id, name, specialty, fields_json, created_at")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error: authError, context } = await requireAdminContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await context.supabase
    .from("templates")
    .delete()
    .eq("id", id)
    .eq("org_id", context.orgId)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  return NextResponse.json({ id, deleted: true });
}
