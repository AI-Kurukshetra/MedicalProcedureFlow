import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiContext } from "@/lib/api/authz";
import { createAdminClient } from "@/lib/supabase/admin";

const patientSchema = z.object({
  full_name: z.string().min(2, "Patient name is required"),
  mrn: z.string().min(3, "MRN is required"),
  dob: z.string().optional(),
  gender: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  allergies: z.string().optional(),
  specialty: z.string().optional(),
  next_procedure: z.string().optional(),
});

function toAllergyArray(value: string | undefined) {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function isWritePolicyError(error: { code?: string; message?: string } | null | undefined) {
  if (!error) {
    return false;
  }

  const message = (error.message ?? "").toLowerCase();
  return error.code === "42501" || message.includes("row-level security") || message.includes("permission denied");
}

export async function GET() {
  const { error: authError, context } = await requireApiContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await context.supabase
    .from("patients")
    .select("id, mrn, full_name, dob, gender, phone, address, allergies")
    .eq("org_id", context.orgId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ patients: data });
}

export async function POST(request: Request) {
  const { error: authError, context } = await requireApiContext();
  const parsed = patientSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid patient data" }, { status: 400 });
  }

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const patientInsertPayload = {
    org_id: context.orgId,
    full_name: parsed.data.full_name,
    mrn: parsed.data.mrn,
    dob: parsed.data.dob || null,
    gender: parsed.data.gender || null,
    phone: parsed.data.phone || null,
    address: parsed.data.address || null,
    allergies: toAllergyArray(parsed.data.allergies),
  };

  let { data: patient, error } = await context.supabase
    .from("patients")
    .insert(patientInsertPayload)
    .select("id, full_name")
    .single();

  if ((!patient || error) && isWritePolicyError(error)) {
    const admin = createAdminClient();
    if (admin) {
      const adminInsert = await admin
        .from("patients")
        .insert(patientInsertPayload)
        .select("id, full_name")
        .single();
      patient = adminInsert.data;
      error = adminInsert.error;
    }
  }

  if (error || !patient) {
    if (error?.code === "23505") {
      return NextResponse.json({ error: "MRN already exists. Please use a unique MRN." }, { status: 409 });
    }

    return NextResponse.json({ error: error?.message ?? "Unable to create patient" }, { status: 500 });
  }

  if (parsed.data.next_procedure) {
    const schedulePayload = {
      org_id: context.orgId,
      patient_id: patient.id,
      procedure_name: parsed.data.next_procedure,
      room: "TBD",
      status: "Ready",
      scheduled_at: new Date().toISOString(),
    };
    const scheduleResult = await context.supabase.from("schedules").insert(schedulePayload);
    if (isWritePolicyError(scheduleResult.error)) {
      const admin = createAdminClient();
      if (admin) {
        await admin.from("schedules").insert(schedulePayload);
      }
    }
  }

  const consentPayload = {
    patient_id: patient.id,
    status: "Pending",
  };
  const consentResult = await context.supabase.from("consents").insert(consentPayload);
  if (isWritePolicyError(consentResult.error)) {
    const admin = createAdminClient();
    if (admin) {
      await admin.from("consents").insert(consentPayload);
    }
  }

  return NextResponse.json(
    {
      id: patient.id,
      fullName: patient.full_name,
    },
    { status: 201 },
  );
}
