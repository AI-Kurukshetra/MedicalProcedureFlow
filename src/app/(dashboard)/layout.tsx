import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  if (supabase && !user) {
    redirect("/login");
  }

  const { data: profile } =
    supabase && user
      ? await supabase
          .from("users")
          .select("org_id, role, email")
          .eq("id", user.id)
          .maybeSingle()
      : { data: null };

  const { data: organization } =
    supabase && profile?.org_id
      ? await supabase
          .from("organizations")
          .select("name")
          .eq("id", profile.org_id)
          .maybeSingle()
      : { data: null };

  const userEmail = (profile?.email as string | null) ?? user?.email ?? null;
  const role = (profile?.role as string | null) ?? null;
  const organizationName = (organization?.name as string | null) ?? "Organization";

  return (
    <main className="w-full px-4 py-6 lg:px-6 xl:px-8 2xl:px-10">
      <div className="grid min-h-[calc(100vh-3rem)] gap-4 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <Sidebar userEmail={userEmail} role={role} organizationName={organizationName} />
        <div className="space-y-6">
          <Topbar userEmail={userEmail} organizationName={organizationName} role={role} />
          {children}
        </div>
      </div>
    </main>
  );
}
