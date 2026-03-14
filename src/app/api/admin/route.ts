import { NextResponse } from "next/server";

import { requireAdminContext } from "@/lib/api/authz";

export async function GET() {
  const { error, context } = await requireAdminContext();

  if (error || !context) {
    return error ?? NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const [
    usersResult,
    patientsResult,
    proceduresResult,
    templatesResult,
    notificationsResult,
  ] = await Promise.all([
    context.supabase.from("users").select("id", { count: "exact" }).eq("org_id", context.orgId),
    context.supabase.from("patients").select("id", { count: "exact" }).eq("org_id", context.orgId),
    context.supabase.from("procedures").select("id", { count: "exact" }).eq("org_id", context.orgId),
    context.supabase.from("templates").select("id", { count: "exact" }).eq("org_id", context.orgId),
    context.supabase.from("notifications").select("id", { count: "exact" }).eq("org_id", context.orgId),
  ]);

  return NextResponse.json({
    admin: {
      org_id: context.orgId,
      role: context.role,
      totals: {
        users: usersResult.count ?? 0,
        patients: patientsResult.count ?? 0,
        procedures: proceduresResult.count ?? 0,
        templates: templatesResult.count ?? 0,
        notifications: notificationsResult.count ?? 0,
      },
    },
  });
}
