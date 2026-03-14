import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

const modules = [
  "Structured procedure documentation",
  "Patient intake and consent tracking",
  "Image capture and review workflow",
  "Procedure report generation",
  "Billing support and coding review",
  "Quality analytics and audit readiness",
];

export default function PlatformPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader isAuthenticated={false} />
      <section className="hero-mesh mx-auto max-w-[1800px] rounded-[2.5rem] px-6 py-16 lg:px-8 2xl:px-10">
        <div className="glass-panel fade-rise rounded-[2rem] p-8 lg:p-10">
          <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Platform</p>
          <h1 className="headline-font mt-3 text-4xl font-bold tracking-tight text-slate-950 lg:text-5xl">
            One connected workspace for clinical teams
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
            ProcedureFlow brings patient details, live procedure notes, media capture, reporting, and compliance tracking into one connected hospital workflow.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {modules.map((item) => (
              <div key={item} className="tile-hover rounded-3xl border border-slate-200 bg-white/90 p-5 text-sm font-semibold text-slate-700">
                {item}
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dashboard/procedures" className="brand-gradient rounded-full px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(53,93,255,0.35)]">
              Open product
            </Link>
            <Link href="/contact" className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900">
              Contact sales
            </Link>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
