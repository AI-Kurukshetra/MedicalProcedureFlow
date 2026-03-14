import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { Button } from "@/components/ui/button";

export function SiteHeader({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const navItems = [
    { label: "Platform", href: "/platform" },
    { label: "Specialties", href: "/specialties" },
    { label: "Compliance", href: "/compliance" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-[1800px] items-center justify-between gap-4 px-6 py-4 lg:px-8 2xl:px-10">
        <Link href="/" className="fade-rise flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-[linear-gradient(140deg,_#0f58ad_10%,_#6e43ff_100%)] text-white shadow-[0_10px_26px_rgba(57,87,174,0.35)]">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <div className="headline-font text-lg font-bold tracking-tight text-slate-950">ProcedureFlow</div>
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">
              Clinical Operations Platform
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => (
            <Link key={item.label} href={item.href} className="text-sm font-semibold text-slate-600 transition hover:text-[#3659da]">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link href="/dashboard/procedures">
                <Button variant="outline" className="rounded-full">
                  Open Workspace
                  <ChevronRight className="size-4" />
                </Button>
              </Link>
              <LogoutButton compact />
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="outline" className="rounded-full">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button className="rounded-full">Request Access</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
