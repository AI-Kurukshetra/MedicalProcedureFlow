import { NextResponse } from "next/server";

import { mapFhirPatient } from "@/lib/fhir/mapper";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const payload = await request.json();
  const patient = mapFhirPatient(payload);
  const admin = createAdminClient();

  if (admin) {
    const { data, error } = await admin
      .from("patients")
      .upsert(patient, {
        onConflict: "mrn",
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      patient_id: data.id,
      action: "upserted",
    });
  }

  return NextResponse.json({
    patient_id: `mock-${patient.mrn}`,
    action: "created",
  });
}

