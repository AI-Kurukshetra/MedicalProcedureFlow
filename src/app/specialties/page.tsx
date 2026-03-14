import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

const specialties = [
  { title: "Gastroenterology", copy: "Colonoscopy, endoscopy, findings capture, specimen workflow, and procedure reporting." },
  { title: "Pulmonology", copy: "Bronchoscopy notes, sedation review, findings workflow, and image documentation." },
  { title: "Cardiology", copy: "Cath lab documentation, hemodynamics capture, and intervention summaries." },
];

export default function SpecialtiesPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader isAuthenticated={false} />
      <section className="hero-mesh mx-auto max-w-[1800px] rounded-[2.5rem] px-6 py-16 lg:px-8 2xl:px-10">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Specialties</p>
          <h1 className="headline-font mt-3 text-4xl font-bold tracking-tight text-slate-950 lg:text-5xl">
            Specialty-specific workflow kits
          </h1>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {specialties.map((item) => (
            <div key={item.title} className="glass-panel tile-hover fade-rise rounded-[2rem] p-8">
              <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Specialty</p>
              <h2 className="headline-font mt-3 text-2xl font-bold tracking-tight text-slate-950">{item.title}</h2>
              <p className="mt-4 text-sm leading-8 text-slate-600">{item.copy}</p>
              <Link href="/dashboard/procedures" className="brand-gradient mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(53,93,255,0.35)]">
                View workflow
              </Link>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
