import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ authenticated: false, needsSetup: false, user: null });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ authenticated: false, needsSetup: false, user: null });
  }

  const { data: profile } = await supabase
    .from("users")
    .select("org_id, role, email")
    .eq("id", user.id)
    .maybeSingle();

  const needsSetup = !profile?.org_id;

  return NextResponse.json({
    authenticated: true,
    needsSetup,
    user: {
      id: user.id,
      email: (profile?.email as string | null) ?? user.email ?? null,
      role: (profile?.role as string | null) ?? null,
      is_admin: profile?.role === "admin",
      org_id: (profile?.org_id as string | null) ?? null,
    },
  });
}
