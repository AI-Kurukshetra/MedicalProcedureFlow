import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function resolveRole(input: string | undefined) {
  const value = (input ?? "").trim().toLowerCase();

  if (value === "doctor") return "physician";
  if (value === "user") return "nurse";
  if (value === "physician" || value === "nurse" || value === "tech" || value === "admin") return value;

  return "admin";
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    organizationName?: string;
    adminEmail?: string;
    password?: string;
    role?: string;
  };

  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authenticated session not found. Sign in first." }, { status: 401 });
  }

  const role = resolveRole(
    body.role ??
      (typeof user.user_metadata?.role === "string" ? user.user_metadata.role : undefined),
  );
  const organizationNameFromBody = body.organizationName?.trim() ?? "";
  const organizationNameFromMeta =
    typeof user.user_metadata?.organization_name === "string"
      ? user.user_metadata.organization_name.trim()
      : "";
  const fallbackOrganizationName = `${(user.email?.split("@")[0] ?? "clinical").replace(/[._-]+/g, " ")} Workspace`;
  const organizationName =
    organizationNameFromBody || organizationNameFromMeta || fallbackOrganizationName;

  const { data: existingProfile } = await supabase
    .from("users")
    .select("org_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (existingProfile?.org_id) {
    if (!existingProfile.role) {
      await supabase.from("users").update({ role }).eq("id", user.id);
    }

    return NextResponse.json({
      success: true,
      userId: user.id,
      organizationId: existingProfile.org_id,
    });
  }

  let organizationInsert = await supabase
    .from("organizations")
    .insert({
      name: organizationName,
      type: "hospital",
    })
    .select("id")
    .single();

  if (organizationInsert.error) {
    const admin = createAdminClient();
    if (admin) {
      const adminInsert = await admin
        .from("organizations")
        .insert({
          name: organizationName,
          type: "hospital",
        })
        .select("id")
        .single();
      if (!adminInsert.error) {
        organizationInsert = adminInsert;
      }
    }
  }

  if (organizationInsert.error) {
    return NextResponse.json({ error: organizationInsert.error.message }, { status: 500 });
  }

  const profilePayload = {
    id: user.id,
    org_id: organizationInsert.data.id,
    role,
    email: user.email ?? body.adminEmail ?? null,
  };
  let profileUpsert = await supabase.from("users").upsert(profilePayload, { onConflict: "id" });

  if (profileUpsert.error) {
    const admin = createAdminClient();
    if (admin) {
      profileUpsert = await admin.from("users").upsert(profilePayload, { onConflict: "id" });
    }
  }

  if (profileUpsert.error) {
    return NextResponse.json({ error: profileUpsert.error.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    userId: user.id,
    organizationId: organizationInsert.data.id,
  });
}
