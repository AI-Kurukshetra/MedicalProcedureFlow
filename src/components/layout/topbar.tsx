import Link from "next/link";
import { Bell, Building2, ShieldCheck } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";

export function Topbar({
  userEmail,
  organizationName,
  role,
}: {
  userEmail?: string | null;
  organizationName?: string | null;
  role?: string | null;
}) {
  const roleLabel = role ? `${role.charAt(0).toUpperCase()}${role.slice(1)}` : "Staff";

  return (
    <div className="glass-panel fade-rise overflow-hidden rounded-[2rem]">
      <div className="brand-gradient flex items-center justify-between px-5 py-3 text-white">
        <div className="headline-font text-sm font-semibold">ProcedureFlow Clinical Workspace</div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/settings" className="rounded-full bg-white/12 p-2 text-white transition hover:bg-white/20">
            <Bell className="size-4" />
          </Link>
          <LogoutButton redirectTo="/login" compact />
        </div>
      </div>

      <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Dashboard</p>
          <h1 className="headline-font mt-2 text-3xl font-bold tracking-tight text-slate-950">ProcedureFlow Clinical Workspace</h1>
          <p className="mt-2 text-sm text-slate-500">
            Procedure documentation, patient safety, medication review, and compliance in one secure application.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
            <Building2 className="size-4" />
            {organizationName ?? "Organization"}
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm text-emerald-700">
            <ShieldCheck className="size-4" />
            {roleLabel} session
          </div>
          {userEmail ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2 text-sm text-slate-600">
              {userEmail}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
