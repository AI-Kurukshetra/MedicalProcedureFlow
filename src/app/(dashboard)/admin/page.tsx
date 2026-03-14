import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, ClipboardList, FileText, Settings, Users } from "lucide-react";

import { ApiControlCenter } from "@/components/admin/api-control-center";
import { AdminCrudPanel } from "@/components/admin/admin-crud-panel";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();

  if (!supabase) {
    return (
      <section className="rounded-[2rem] border border-amber-200 bg-amber-50 p-6 text-amber-900">
        <h1 className="headline-font text-2xl font-bold tracking-tight">Admin Console Unavailable</h1>
        <p className="mt-3 text-sm leading-7">
          Supabase environment variables are missing, so admin data cannot be loaded.
        </p>
      </section>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectTo=/admin");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("org_id, role")
    .eq("id", user.id)
    .maybeSingle();

  const orgId = (profile?.org_id as string | null) ?? null;
  const role = (profile?.role as string | null) ?? null;

  if (!orgId) {
    redirect("/register?redirectTo=/admin");
  }

  if (role !== "admin") {
    redirect("/dashboard/procedures");
  }

  const [usersResult, patientsResult, proceduresResult, templatesResult, notificationsResult] = await Promise.all([
    supabase.from("users").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    supabase.from("patients").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    supabase.from("procedures").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    supabase.from("templates").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("org_id", orgId),
  ]);

  const stats = [
    {
      label: "Users",
      value: usersResult.count ?? 0,
      icon: Users,
      href: "/dashboard/settings",
    },
    {
      label: "Patients",
      value: patientsResult.count ?? 0,
      icon: ClipboardList,
      href: "/dashboard/patients",
    },
    {
      label: "Procedures",
      value: proceduresResult.count ?? 0,
      icon: FileText,
      href: "/dashboard/procedures",
    },
    {
      label: "Templates",
      value: templatesResult.count ?? 0,
      icon: ClipboardList,
      href: "/admin",
    },
    {
      label: "Notifications",
      value: notificationsResult.count ?? 0,
      icon: Bell,
      href: "/dashboard/settings",
    },
  ];

  const dataOverviewRows = [
    { module: "Users", count: usersResult.count ?? 0, path: "/admin" },
    { module: "Patients", count: patientsResult.count ?? 0, path: "/dashboard/patients" },
    { module: "Procedures", count: proceduresResult.count ?? 0, path: "/dashboard/procedures" },
    { module: "Templates", count: templatesResult.count ?? 0, path: "/admin" },
    { module: "Notifications", count: notificationsResult.count ?? 0, path: "/dashboard/settings" },
  ];

  return (
    <div className="fade-rise space-y-6">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Administrator</p>
            <h1 className="headline-font mt-2 text-3xl font-bold tracking-tight text-slate-950">Admin Control Center</h1>
            <p className="mt-2 text-sm text-slate-500">
              Organization-wide controls and service health visibility for administrator accounts.
            </p>
          </div>
          <Link
            href="/dashboard/settings"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <Settings className="size-4" />
            Dashboard Settings
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              className="tile-hover rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.04)]"
            >
              <div className="inline-flex rounded-2xl bg-sky-50 p-3 text-sky-700">
                <Icon className="size-5" />
              </div>
              <div className="mt-3 text-sm uppercase tracking-[0.14em] text-slate-400">{item.label}</div>
              <div className="mt-2 text-3xl font-semibold text-slate-950">{item.value}</div>
            </Link>
          );
        })}
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between">
          <h2 className="headline-font text-2xl font-bold tracking-tight text-slate-950">Organization Data Overview</h2>
          <span className="text-sm text-slate-500">Tabular summary</span>
        </div>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Module</th>
                <th className="px-4 py-3 text-left font-medium">Records</th>
                <th className="px-4 py-3 text-left font-medium">Open</th>
              </tr>
            </thead>
            <tbody>
              {dataOverviewRows.map((row) => (
                <tr key={row.module} className="border-t border-slate-200">
                  <td className="px-4 py-3 text-slate-800">{row.module}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{row.count}</td>
                  <td className="px-4 py-3">
                    <Link href={row.path} className="text-sky-700 hover:text-sky-900">
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdminCrudPanel />

      <ApiControlCenter />
    </div>
  );
}
