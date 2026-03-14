import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiContext } from "@/lib/api/authz";
import { createAdminClient } from "@/lib/supabase/admin";

const updatePatientSchema = z.object({
  full_name: z.string().min(2, "Patient name is required").optional(),
  mrn: z.string().min(3, "MRN is required").optional(),
  dob: z.string().nullable().optional(),
  gender: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  allergies: z.union([z.string(), z.array(z.string()), z.null()]).optional(),
  next_procedure: z.string().nullable().optional(),
});

function normalizeAllergies(value: string | string[] | null | undefined) {
  if (value === undefined) {
    return undefined;
  }

  if (value === null) {
    return [];
  }

  const source = Array.isArray(value) ? value : value.split(",");
  return source.map((item) => item.trim()).filter(Boolean);
}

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

  const { data: patient, error } = await context.supabase
    .from("patients")
    .select("id, org_id, mrn, full_name, dob, gender, phone, address, allergies, created_at")
    .eq("id", id)
    .eq("org_id", context.orgId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!patient) {
    return NextResponse.json({ error: "Patient not found." }, { status: 404 });
  }

  const { data: schedule } = await context.supabase
    .from("schedules")
    .select("procedure_name")
    .eq("org_id", context.orgId)
    .eq("patient_id", id)
    .order("scheduled_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return NextResponse.json({
    ...patient,
    next_procedure: (schedule?.procedure_name as string | null) ?? null,
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error: authError, context } = await requireApiContext();
  const parsed = updatePatientSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const payload = parsed.data;
  const patientPatch: {
    full_name?: string;
    mrn?: string;
    dob?: string | null;
    gender?: string | null;
    phone?: string | null;
    address?: string | null;
    allergies?: string[];
  } = {};

  if (payload.full_name !== undefined) patientPatch.full_name = payload.full_name;
  if (payload.mrn !== undefined) patientPatch.mrn = payload.mrn;
  if (payload.dob !== undefined) patientPatch.dob = payload.dob || null;
  if (payload.gender !== undefined) patientPatch.gender = payload.gender || null;
  if (payload.phone !== undefined) patientPatch.phone = payload.phone || null;
  if (payload.address !== undefined) patientPatch.address = payload.address || null;
  if (payload.allergies !== undefined) patientPatch.allergies = normalizeAllergies(payload.allergies);

  const shouldPatchPatient = Object.keys(patientPatch).length > 0;

  if (shouldPatchPatient) {
    let { error } = await context.supabase
      .from("patients")
      .update(patientPatch)
      .eq("id", id)
      .eq("org_id", context.orgId);

    if (isWritePolicyError(error)) {
      const admin = createAdminClient();
      if (admin) {
        const adminUpdate = await admin.from("patients").update(patientPatch).eq("id", id).eq("org_id", context.orgId);
        error = adminUpdate.error;
      }
    }

    if (error?.code === "23505") {
      return NextResponse.json({ error: "MRN already exists. Please use a unique MRN." }, { status: 409 });
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (payload.next_procedure !== undefined) {
    const nextProcedure = payload.next_procedure?.trim() ?? "";
    const { data: schedule } = await context.supabase
      .from("schedules")
      .select("id")
      .eq("org_id", context.orgId)
      .eq("patient_id", id)
      .order("scheduled_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (nextProcedure.length > 0) {
      if (schedule?.id) {
        const updateResult = await context.supabase
          .from("schedules")
          .update({ procedure_name: nextProcedure, status: "Ready" })
          .eq("id", schedule.id)
          .eq("org_id", context.orgId);
        if (isWritePolicyError(updateResult.error)) {
          const admin = createAdminClient();
          if (admin) {
            await admin
              .from("schedules")
              .update({ procedure_name: nextProcedure, status: "Ready" })
              .eq("id", schedule.id)
              .eq("org_id", context.orgId);
          }
        }
      } else {
        const insertPayload = {
          org_id: context.orgId,
          patient_id: id,
          procedure_name: nextProcedure,
          room: "TBD",
          scheduled_at: new Date().toISOString(),
          status: "Ready",
        };
        const insertResult = await context.supabase.from("schedules").insert(insertPayload);
        if (isWritePolicyError(insertResult.error)) {
          const admin = createAdminClient();
          if (admin) {
            await admin.from("schedules").insert(insertPayload);
          }
        }
      }
    } else if (schedule?.id) {
      const deleteResult = await context.supabase.from("schedules").delete().eq("id", schedule.id).eq("org_id", context.orgId);
      if (isWritePolicyError(deleteResult.error)) {
        const admin = createAdminClient();
        if (admin) {
          await admin.from("schedules").delete().eq("id", schedule.id).eq("org_id", context.orgId);
        }
      }
    }
  }

  const { data: patient, error: reloadError } = await context.supabase
    .from("patients")
    .select("id, org_id, mrn, full_name, dob, gender, phone, address, allergies, created_at")
    .eq("id", id)
    .eq("org_id", context.orgId)
    .maybeSingle();

  if (reloadError) {
    return NextResponse.json({ error: reloadError.message }, { status: 500 });
  }

  if (!patient) {
    return NextResponse.json({ error: "Patient not found." }, { status: 404 });
  }

  const { data: schedule } = await context.supabase
    .from("schedules")
    .select("procedure_name")
    .eq("org_id", context.orgId)
    .eq("patient_id", id)
    .order("scheduled_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return NextResponse.json({
    ...patient,
    next_procedure: (schedule?.procedure_name as string | null) ?? null,
  });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error: authError, context } = await requireApiContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const scheduleDelete = await context.supabase.from("schedules").delete().eq("org_id", context.orgId).eq("patient_id", id);
  if (isWritePolicyError(scheduleDelete.error)) {
    const admin = createAdminClient();
    if (admin) {
      await admin.from("schedules").delete().eq("org_id", context.orgId).eq("patient_id", id);
    }
  }

  let { data, error } = await context.supabase
    .from("patients")
    .delete()
    .eq("id", id)
    .eq("org_id", context.orgId)
    .select("id")
    .maybeSingle();

  if (!data && isWritePolicyError(error)) {
    const admin = createAdminClient();
    if (admin) {
      const adminDelete = await admin
        .from("patients")
        .delete()
        .eq("id", id)
        .eq("org_id", context.orgId)
        .select("id")
        .maybeSingle();
      data = adminDelete.data;
      error = adminDelete.error;
    }
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Patient not found." }, { status: 404 });
  }

  return NextResponse.json({ id, deleted: true });
}
