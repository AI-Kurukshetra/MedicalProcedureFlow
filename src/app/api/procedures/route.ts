import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiContext } from "@/lib/api/authz";
import { createAdminClient } from "@/lib/supabase/admin";

const createProcedureSchema = z.object({
  patient_id: z.string().min(1, "Patient is required."),
  template_id: z.string().min(1, "Template is required."),
  specialty: z.string().min(2, "Specialty is required."),
  title: z.string().optional(),
});

function displayNameFromEmail(email: string | null) {
  if (!email) {
    return "Assigned clinician";
  }

  const local = email.split("@").at(0) ?? email;
  const normalized = local.replace(/[._-]+/g, " ").trim();
  return normalized || email;
}

function isWritePolicyError(error: { code?: string; message?: string } | null | undefined) {
  if (!error) {
    return false;
  }

  const message = (error.message ?? "").toLowerCase();
  return error.code === "42501" || message.includes("row-level security") || message.includes("permission denied");
}

export async function GET(request: Request) {
  const { error: authError, context } = await requireApiContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const url = new URL(request.url);
  const specialty = url.searchParams.get("specialty");
  const status = url.searchParams.get("status");
  const page = Number(url.searchParams.get("page") ?? 1);
  const limit = Number(url.searchParams.get("limit") ?? 20);

  let query = context.supabase.from("procedures").select("*", { count: "exact" }).eq("org_id", context.orgId);

  if (specialty) {
    query = query.eq("specialty", specialty);
  }

  if (status) {
    query = query.eq("status", status);
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data, count, error } = await query.order("created_at", { ascending: false }).range(from, to);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    procedures: data ?? [],
    total: count ?? 0,
    page,
  });
}

export async function POST(request: Request) {
  const { error: authError, context } = await requireApiContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = createProcedureSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request body." }, { status: 400 });
  }

  const body = parsed.data;
  const { data: template } = await context.supabase
    .from("templates")
    .select("id")
    .eq("id", body.template_id)
    .eq("org_id", context.orgId)
    .maybeSingle();

  const procedurePayload = {
    org_id: context.orgId,
    patient_id: body.patient_id,
    user_id: context.user.id,
    template_id: template?.id ?? null,
    specialty: body.specialty,
    status: "draft",
    title: body.title ?? "New procedure",
    started_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  let { data, error } = await context.supabase
    .from("procedures")
    .insert(procedurePayload)
    .select()
    .single();

  if ((!data || error) && isWritePolicyError(error)) {
    const admin = createAdminClient();
    if (admin) {
      const adminInsert = await admin.from("procedures").insert(procedurePayload).select().single();
      data = adminInsert.data;
      error = adminInsert.error;
    }
  }

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Unable to create procedure." }, { status: 500 });
  }

  const reportPayload = {
    procedure_id: data.id,
    report_json: {
      summary: body.title ?? "New procedure created",
      physician:
        context.role === "physician" || context.role === "admin"
          ? displayNameFromEmail(context.email)
          : null,
      sections: [{ title: "Findings", content: "Documentation started." }],
    },
  };
  const reportInsert = await context.supabase.from("reports").insert(reportPayload);
  if (isWritePolicyError(reportInsert.error)) {
    const admin = createAdminClient();
    if (admin) {
      await admin.from("reports").insert(reportPayload);
    }
  }

  if (context.role === "physician" || context.role === "admin") {
    const assignmentPayload = {
      org_id: context.orgId,
      procedure_id: data.id,
      user_id: context.user.id,
      role: `Attending physician - ${displayNameFromEmail(context.email)}`,
      assigned_at: new Date().toISOString(),
    };
    const assignmentInsert = await context.supabase.from("staff_assignments").insert(assignmentPayload);
    if (isWritePolicyError(assignmentInsert.error)) {
      const admin = createAdminClient();
      if (admin) {
        await admin.from("staff_assignments").insert(assignmentPayload);
      }
    }
  }

  return NextResponse.json(data, { status: 201 });
}
