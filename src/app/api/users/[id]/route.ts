import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminContext } from "@/lib/api/authz";
import { createAdminClient } from "@/lib/supabase/admin";

const updateUserSchema = z.object({
  email: z.email("Valid email is required").optional(),
  role: z.enum(["admin", "physician", "nurse", "tech"]).optional(),
  specialty: z.string().nullable().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error: authError, context } = await requireAdminContext();
  const parsed = updateUserSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid user update payload." }, { status: 400 });
  }

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  if (Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "At least one field is required." }, { status: 400 });
  }

  const { data: existingUser, error: existingError } = await context.supabase
    .from("users")
    .select("id, email, role, specialty")
    .eq("id", id)
    .eq("org_id", context.orgId)
    .maybeSingle();

  if (existingError) {
    return NextResponse.json({ error: existingError.message }, { status: 500 });
  }

  if (!existingUser) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const patchPayload: {
    email?: string;
    role?: "admin" | "physician" | "nurse" | "tech";
    specialty?: string | null;
  } = {};

  if (parsed.data.email !== undefined) {
    patchPayload.email = parsed.data.email;
  }
  if (parsed.data.role !== undefined) {
    patchPayload.role = parsed.data.role;
  }
  if (parsed.data.specialty !== undefined) {
    patchPayload.specialty = parsed.data.specialty || null;
  }

  const emailChanged =
    typeof parsed.data.email === "string" &&
    parsed.data.email.toLowerCase() !== String(existingUser.email ?? "").toLowerCase();

  if (emailChanged) {
    const admin = createAdminClient();

    if (!admin) {
      return NextResponse.json(
        { error: "Updating email requires SUPABASE_SERVICE_ROLE_KEY configuration." },
        { status: 503 },
      );
    }

    const authUpdate = await admin.auth.admin.updateUserById(id, {
      email: parsed.data.email,
      email_confirm: true,
    });

    if (authUpdate.error) {
      return NextResponse.json({ error: authUpdate.error.message }, { status: 500 });
    }
  }

  const { data, error } = await context.supabase
    .from("users")
    .update(patchPayload)
    .eq("id", id)
    .eq("org_id", context.orgId)
    .select("id, email, role, specialty, created_at")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { error: authError, context } = await requireAdminContext();

  if (authError || !context) {
    return authError ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  if (id === context.user.id) {
    return NextResponse.json({ error: "You cannot delete your own admin account." }, { status: 400 });
  }

  const { data: deletedProfile, error: deleteProfileError } = await context.supabase
    .from("users")
    .delete()
    .eq("id", id)
    .eq("org_id", context.orgId)
    .select("id")
    .maybeSingle();

  if (deleteProfileError) {
    return NextResponse.json({ error: deleteProfileError.message }, { status: 500 });
  }

  if (!deletedProfile) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const admin = createAdminClient();

  if (admin) {
    const authDelete = await admin.auth.admin.deleteUser(id);

    if (authDelete.error) {
      return NextResponse.json(
        {
          id,
          deleted: true,
          warning: `Profile deleted, but auth user deletion failed: ${authDelete.error.message}`,
        },
        { status: 207 },
      );
    }
  }

  return NextResponse.json({ id, deleted: true });
}
