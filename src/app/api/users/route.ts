import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminContext } from "@/lib/api/authz";
import { createAdminClient } from "@/lib/supabase/admin";

const userSchema = z.object({
  email: z.email("Valid email is required"),
  role: z.enum(["admin", "physician", "nurse", "tech"]),
  specialty: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
});

export async function GET() {
  const { error: authError, context } = await requireAdminContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await context.supabase
    .from("users")
    .select("id, email, role, specialty, created_at")
    .eq("org_id", context.orgId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ users: data });
}

export async function POST(request: Request) {
  const { error: authError, context } = await requireAdminContext();
  const parsed = userSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid user data" }, { status: 400 });
  }

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const admin = createAdminClient();

  if (!admin) {
    return NextResponse.json({ error: "User creation requires service role configuration." }, { status: 503 });
  }

  const createdUser = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password ?? "ChangeMe123!",
    email_confirm: true,
  });

  if (createdUser.error || !createdUser.data.user) {
    return NextResponse.json({ error: createdUser.error?.message ?? "Unable to create auth user." }, { status: 500 });
  }

  const { data, error } = await context.supabase
    .from("users")
    .insert({
      id: createdUser.data.user.id,
      org_id: context.orgId,
      email: parsed.data.email,
      role: parsed.data.role,
      specialty: parsed.data.specialty ?? null,
    })
    .select("id, email, role, specialty")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
