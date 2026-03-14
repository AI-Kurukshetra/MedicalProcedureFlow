import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function resolveRole(input: unknown) {
  const value = typeof input === "string" ? input.trim().toLowerCase() : "";

  if (value === "doctor") return "physician";
  if (value === "user") return "nurse";
  if (value === "physician" || value === "nurse" || value === "tech" || value === "admin") return value;

  return "nurse";
}

function fallbackOrganizationName(email: string | null | undefined) {
  const localPart = email?.split("@")[0] ?? "clinical";
  const normalized = localPart.replace(/[._-]+/g, " ").replace(/\s+/g, " ").trim();
  return normalized ? `${normalized.charAt(0).toUpperCase()}${normalized.slice(1)} Workspace` : "Clinical Workspace";
}

export async function getApiContext() {
  const supabase = await createClient();

  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  let { data: profile } = await supabase.from("users").select("org_id, role, email").eq("id", user.id).maybeSingle();

  if (!profile?.org_id) {
    const role = resolveRole(user.user_metadata?.role);
    const organizationName =
      (typeof user.user_metadata?.organization_name === "string" && user.user_metadata.organization_name.trim()) ||
      fallbackOrganizationName(user.email);

    const organizationInsert = await supabase
      .from("organizations")
      .insert({
        name: organizationName,
        type: "hospital",
      })
      .select("id")
      .single();

    if (!organizationInsert.error) {
      const orgId = organizationInsert.data.id as string;
      await supabase.from("users").upsert(
        {
          id: user.id,
          org_id: orgId,
          role,
          email: user.email ?? null,
        },
        { onConflict: "id" },
      );

      const refreshed = await supabase.from("users").select("org_id, role, email").eq("id", user.id).maybeSingle();
      profile = refreshed.data ?? profile;
    }
  }

  // If policy/bootstrap path above fails for any reason, recover via service-role bootstrap.
  if (!profile?.org_id) {
    const admin = createAdminClient();

    if (admin) {
      const adminProfile = await admin
        .from("users")
        .select("org_id, role, email")
        .eq("id", user.id)
        .maybeSingle();

      let orgId = (adminProfile.data?.org_id as string | null) ?? null;
      const role = resolveRole(user.user_metadata?.role);
      const organizationName =
        (typeof user.user_metadata?.organization_name === "string" && user.user_metadata.organization_name.trim()) ||
        fallbackOrganizationName(user.email);

      if (!orgId) {
        const organizationInsert = await admin
          .from("organizations")
          .insert({
            name: organizationName,
            type: "hospital",
          })
          .select("id")
          .single();

        if (!organizationInsert.error) {
          orgId = organizationInsert.data.id as string;
        }
      }

      if (orgId) {
        await admin.from("users").upsert(
          {
            id: user.id,
            org_id: orgId,
            role: (adminProfile.data?.role as string | null) ?? role,
            email: (adminProfile.data?.email as string | null) ?? user.email ?? null,
          },
          { onConflict: "id" },
        );

        profile = {
          org_id: orgId,
          role: (adminProfile.data?.role as string | null) ?? role,
          email: (adminProfile.data?.email as string | null) ?? user.email ?? null,
        };
      }
    }
  }

  if (!profile?.org_id) {
    return null;
  }

  return {
    supabase,
    user,
    orgId: profile.org_id as string,
    role: (profile.role as string | null) ?? "nurse",
    email: (profile.email as string | null) ?? user.email ?? null,
  };
}
