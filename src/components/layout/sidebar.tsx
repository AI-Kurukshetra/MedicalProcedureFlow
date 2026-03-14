"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, CalendarRange, ClipboardList, FileText, Home, LogOut, Settings, ShieldCheck } from "lucide-react";

const items = [
  { href: "/dashboard/procedures", label: "Procedure Log", icon: FileText },
  { href: "/dashboard/patients", label: "Intake Form", icon: ClipboardList },
  { href: "/dashboard/analytics", label: "Analytics", icon: Activity },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  userEmail,
  role,
  organizationName,
}: {
  userEmail?: string | null;
  role?: string | null;
  organizationName?: string | null;
}) {
  const pathname = usePathname();
  const roleLabel = role ? `${role.charAt(0).toUpperCase()}${role.slice(1)}` : "Staff";
  const roleBadgeClass = role === "admin" ? "text-emerald-300" : "text-sky-100/80";

  return (
    <aside className="w-full overflow-hidden rounded-[2rem] bg-[linear-gradient(190deg,_#0f58ad_0%,_#19449e_45%,_#572ec8_100%)] text-white shadow-[0_24px_70px_rgba(28,49,109,0.26)] lg:min-h-[calc(100vh-4rem)] lg:w-72">
      <Link href="/" className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-white text-[#19449e]">
          <Home className="size-5" />
        </div>
        <div>
          <div className="headline-font text-sm font-bold">ProcedureFlow</div>
          <div className="text-xs uppercase tracking-[0.18em] text-sky-100/80">Hospital Care Suite</div>
        </div>
      </Link>

      <div className="px-5 py-5">
        <div className="rounded-3xl border border-white/10 bg-white/8 p-4">
          <div className="text-xs uppercase tracking-[0.18em] text-sky-100/70">Signed in user</div>
          <div className="mt-2 text-sm font-medium text-white">{userEmail ?? "clinical.user@citycarehospital.org"}</div>
          <div className="mt-1 text-xs text-sky-100/80">{organizationName ?? "Organization"}</div>
        </div>
      </div>

      <nav className="grid gap-1 px-2 py-1 sm:grid-cols-2 lg:grid-cols-1">
        <div className="mb-2 rounded-xl border border-white/10 bg-white/8 px-4 py-2 text-xs uppercase tracking-[0.16em] text-sky-100/70 sm:col-span-2 lg:col-span-1">
          Navigation Role:
          <span className={`ml-2 font-semibold normal-case tracking-normal ${roleBadgeClass}`}>{roleLabel}</span>
        </div>
        {items.map((item, index) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white transition ${
                isActive || (!pathname && index === 0) ? "bg-white/20" : "hover:bg-white/10"
              }`}
            >
              <div className="inline-flex size-8 items-center justify-center rounded-lg border border-white/20 bg-white/10">
                <Icon className="size-4" />
              </div>
              <span className="font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 px-5 py-5">
        <div className="rounded-3xl border border-white/10 bg-white/8 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <CalendarRange className="size-4" />
            Procedure readiness
          </div>
          <div className="mt-4 grid gap-3">
            {[
              { label: "Cases in queue", value: "28" },
              { label: "Open rooms", value: "6" },
              { label: "Pending consent", value: "1" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between text-sm">
                <span className="text-sky-100/80">{item.label}</span>
                <span className="font-semibold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
        <Link href="/contact" className="mt-4 inline-flex items-center gap-2 text-sm text-sky-100/80 transition hover:text-white">
          <LogOut className="size-4" />
          Support and contact page
        </Link>
      </div>
    </aside>
  );
}
