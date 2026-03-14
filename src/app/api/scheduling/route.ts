import { NextResponse } from "next/server";
import { z } from "zod";

import { getApiContext } from "@/lib/api/context";
import { schedules } from "@/lib/mock-data";

const scheduleSchema = z.object({
  patient_id: z.string().min(2, "Patient is required"),
  procedure_name: z.string().min(2, "Procedure name is required"),
  room: z.string().optional(),
  scheduled_at: z.string().optional(),
  status: z.string().optional(),
});

export async function GET() {
  const context = await getApiContext();

  if (!context) {
    return NextResponse.json({ schedules });
  }

  const { data, error } = await context.supabase
    .from("schedules")
    .select("id, patient_id, procedure_name, room, scheduled_at, status")
    .eq("org_id", context.orgId)
    .order("scheduled_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ schedules: data });
}

export async function POST(request: Request) {
  const context = await getApiContext();
  const parsed = scheduleSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid schedule data" }, { status: 400 });
  }

  if (!context) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await context.supabase
    .from("schedules")
    .insert({
      org_id: context.orgId,
      patient_id: parsed.data.patient_id,
      procedure_name: parsed.data.procedure_name,
      room: parsed.data.room ?? null,
      scheduled_at: parsed.data.scheduled_at ?? new Date().toISOString(),
      status: parsed.data.status ?? "Ready",
    })
    .select("id, patient_id, procedure_name, room, scheduled_at, status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
