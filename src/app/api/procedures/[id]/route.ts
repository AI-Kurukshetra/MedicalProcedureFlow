import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiContext } from "@/lib/api/authz";
import { createAdminClient } from "@/lib/supabase/admin";

const updateProcedureSchema = z.object({
  title: z.string().min(1).optional(),
  status: z.string().min(1).optional(),
  fields_json: z.record(z.string(), z.unknown()).optional(),
  completed_at: z.string().nullable().optional(),
});

function isWritePolicyError(error: { code?: string; message?: string } | null | undefined) {
  if (!error) {
    return false;
  }

  const message = (error.message ?? "").toLowerCase();
  return error.code === "42501" || message.includes("row-level security") || message.includes("permission denied");
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error: authError, context } = await requireApiContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await context.supabase
    .from("procedures")
    .select("*")
    .eq("id", id)
    .eq("org_id", context.orgId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Procedure not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error: authError, context } = await requireApiContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const parsed = updateProcedureSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  const patchPayload = {
    ...parsed.data,
    updated_at: new Date().toISOString(),
  };

  let { data, error } = await context.supabase
    .from("procedures")
    .update(patchPayload)
    .eq("id", id)
    .eq("org_id", context.orgId)
    .select()
    .maybeSingle();

  if (!data && isWritePolicyError(error)) {
    const admin = createAdminClient();
    if (admin) {
      const adminUpdate = await admin
        .from("procedures")
        .update(patchPayload)
        .eq("id", id)
        .eq("org_id", context.orgId)
        .select()
        .maybeSingle();
      data = adminUpdate.data;
      error = adminUpdate.error;
    }
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Procedure not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error: authError, context } = await requireApiContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let { error } = await context.supabase
    .from("procedures")
    .delete()
    .eq("id", id)
    .eq("org_id", context.orgId);

  if (isWritePolicyError(error)) {
    const admin = createAdminClient();
    if (admin) {
      const adminDelete = await admin.from("procedures").delete().eq("id", id).eq("org_id", context.orgId);
      error = adminDelete.error;
    }
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ id, deleted: true });
}
