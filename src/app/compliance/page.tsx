import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

const sections = [
  "Consent tracking and signature status",
  "Audit trail aware procedure workflow",
  "Quality metrics and documentation scorecards",
  "Role-based staff access for protected clinical data",
];

export default function CompliancePage() {
  return (
    <main className="min-h-screen">
      <SiteHeader isAuthenticated={false} />
      <section className="hero-mesh mx-auto max-w-[1800px] rounded-[2.5rem] px-6 py-16 lg:px-8 2xl:px-10">
        <div className="fade-rise overflow-hidden rounded-[2.5rem] border border-slate-200 bg-[linear-gradient(128deg,_#0d1f3c_0%,_#112e5a_42%,_#4d2ac2_100%)] p-8 text-white shadow-[0_18px_60px_rgba(15,23,42,0.2)]">
          <p className="text-sm uppercase tracking-[0.18em] text-slate-200">Compliance</p>
          <h1 className="headline-font mt-3 text-4xl font-bold tracking-tight lg:text-5xl">
            Built to support secure clinical operations
          </h1>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {sections.map((item) => (
              <div key={item} className="tile-hover rounded-3xl border border-white/15 bg-white/10 p-5 text-sm text-slate-100">
                {item}
              </div>
            ))}
          </div>
          <Link href="/dashboard/settings" className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100">
            Open admin settings
          </Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
