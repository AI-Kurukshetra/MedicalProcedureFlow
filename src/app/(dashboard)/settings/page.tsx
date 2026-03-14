import { createClient } from "@/lib/supabase/server";
import { ApiControlCenter } from "@/components/admin/api-control-center";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  const { data: profile } =
    supabase && user
      ? await supabase.from("users").select("role").eq("id", user.id).maybeSingle()
      : { data: null };

  const isAdmin = (profile?.role as string | undefined) === "admin";

  return (
    <div className="fade-rise grid gap-6 lg:grid-cols-3">
      {[
        {
          title: "Template management",
          description: "Configure GI, pulmonology, cardiology, and custom templates from one admin panel.",
        },
        {
          title: "Clinical systems",
          description: "Connect clinical messaging, billing handoff, document workflows, and reporting operations.",
        },
        {
          title: "User roles",
          description: "Manage physicians, nurses, technicians, and administrators with hospital-level access control.",
        },
      ].map((item) => (
        <section key={item.title} className="tile-hover rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
          <h2 className="headline-font text-xl font-bold tracking-tight text-slate-950">{item.title}</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
        </section>
      ))}
      {isAdmin ? (
        <ApiControlCenter />
      ) : (
        <section className="rounded-[2rem] border border-amber-200 bg-amber-50 p-6 text-amber-900 shadow-[0_12px_40px_rgba(15,23,42,0.04)] lg:col-span-3">
          <h2 className="headline-font text-xl font-bold tracking-tight">Admin access required</h2>
          <p className="mt-3 text-sm leading-7">
            System health checks and user administration are limited to administrator accounts.
          </p>
        </section>
      )}
    </div>
  );
}
