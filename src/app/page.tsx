import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  Users2,
  Waves,
} from "lucide-react";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { getLandingData } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export default async function LandingPage() {
  const data = await getLandingData();
  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  return (
    <main className="min-h-screen">
      <SiteHeader isAuthenticated={Boolean(user)} />

      <section className="hero-mesh border-b border-white/80 backdrop-blur-xl">
        <div className="mx-auto max-w-[1800px] px-6 py-16 lg:px-8 2xl:px-10">
          <div className="grid gap-10 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
            <div className="fade-rise space-y-6">
              <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-4 py-1 text-sm font-medium text-sky-700">
                ProcedureFlow • Hospital procedure documentation platform
              </span>
              <div className="space-y-4">
                <h1 className="headline-font max-w-3xl text-5xl font-bold tracking-tight text-slate-950 lg:text-7xl">
                  Modern clinical documentation software for high-volume procedure teams.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600">
                  ProcedureFlow brings together structured templates, live documentation, image capture, billing support, quality dashboards, and compliance workflows for gastroenterology, pulmonology, and cardiology.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href={user ? "/dashboard/procedures" : "/login"}>
                  <Button className="rounded-full px-6">
                    {user ? "Open Dashboard" : "Login To Workspace"}
                    <ArrowRight className="size-4" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="outline" className="rounded-full px-6">
                    Create Organization
                  </Button>
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {data.throughput.map((item) => (
                  <div key={item.label} className="tile-hover rounded-[1.75rem] border border-slate-200 bg-white p-5">
                    <div className="text-sm text-slate-500">{item.label}</div>
                    <div className="mt-2 text-3xl font-semibold text-slate-950">{item.value}</div>
                    <div className="mt-2 text-sm text-emerald-600">{item.change}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { icon: Users2, title: "Multi-specialty workflows", copy: "GI, pulmonology, cardiology, and extensible templates for future service lines." },
                  { icon: TrendingUp, title: "Operational visibility", copy: "Procedure throughput, documentation quality, billing readiness, and case status in one place." },
                  { icon: ShieldCheck, title: "Security-minded design", copy: "Role-based staff access, audit trail tracking, and controlled clinical data visibility." },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.title} className="tile-hover rounded-[1.75rem] border border-slate-200 bg-white p-5">
                      <div className="inline-flex rounded-2xl bg-sky-50 p-3 text-sky-700">
                        <Icon className="size-5" />
                      </div>
                      <h2 className="mt-4 text-lg font-semibold text-slate-950">{item.title}</h2>
                      <p className="mt-2 text-sm leading-7 text-slate-500">{item.copy}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="fade-rise rounded-[2rem] border border-slate-200 bg-[linear-gradient(180deg,_#0f1f35_0%,_#173667_65%,_#28306f_100%)] p-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-sky-200/80">Today&apos;s Active Procedures</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Live nursing station view</h2>
                </div>
                <div className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-300">
                  Live sync enabled
                </div>
              </div>
              <div className="mt-6 space-y-4">
                {data.procedures.map((procedure) => (
                  <Link
                    key={procedure.id}
                    href="/dashboard/procedures"
                    className="tile-hover block rounded-3xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold">{procedure.patientName}</h3>
                        <p className="mt-1 text-sm text-slate-300">{procedure.title}</p>
                      </div>
                      <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-300">
                        {procedure.status.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-slate-300">
                      {procedure.room} • {procedure.startedAt}
                    </p>
                  </Link>
                ))}
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {[
                  { label: "Open cases", value: "12" },
                  { label: "Signed reports", value: "9" },
                  { label: "Pending reviews", value: "3" },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.label === "Signed reports" ? "/dashboard/procedures" : "/dashboard/analytics"}
                    className="tile-hover rounded-3xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="text-xs uppercase tracking-[0.18em] text-slate-400">{item.label}</div>
                    <div className="mt-2 text-2xl font-semibold text-white">{item.value}</div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1800px] px-6 py-10 lg:px-8 2xl:px-10">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ClipboardList,
              title: "Dynamic specialty templates",
              description: "Configurable forms for GI, pulmonology, cardiology, and future specialties.",
            },
            {
              icon: Stethoscope,
              title: "Real-time clinical workspace",
              description: "Voice-ready note capture, image review, medications, equipment, and billing in one screen.",
            },
            {
              icon: ShieldCheck,
              title: "Compliance-first operations",
              description: "Consent status, audit trails, and quality reporting built into the core workflow.",
            },
          ].map((feature) => {
            const Icon = feature.icon;

            return (
              <div key={feature.title} className="tile-hover rounded-[2rem] border border-slate-200 bg-white p-6">
                <div className="inline-flex rounded-2xl bg-sky-50 p-3 text-sky-700">
                  <Icon className="size-5" />
                </div>
                <h2 className="mt-4 text-xl font-semibold text-slate-950">{feature.title}</h2>
                <p className="mt-2 text-sm leading-7 text-slate-500">{feature.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="tile-hover rounded-[2rem] border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-950 p-2 text-white">
                <Waves className="size-5" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Procedure Schedule</p>
                <h2 className="mt-1 text-2xl font-semibold text-slate-950">Auto-populated case queue</h2>
              </div>
            </div>
            <div className="mt-5 space-y-4">
              {data.schedules.map((item) => (
                <Link
                  key={item.id}
                  href="/dashboard/patients"
                  className="block rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-slate-100"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{item.patientName}</div>
                      <div className="mt-1 text-sm text-slate-500">{item.procedureName}</div>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600">{item.status}</span>
                  </div>
                  <div className="mt-3 text-sm text-slate-600">
                    {item.specialty} • {item.room} • {item.scheduledAt}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="tile-hover rounded-[2rem] border border-slate-200 bg-white p-6">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Consent Status</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Digital consent management</h2>
            <div className="mt-5 space-y-4">
              {data.consents.map((item) => (
                <Link
                  key={item.id}
                  href="/dashboard/patients"
                  className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-slate-100"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{item.patientName}</div>
                    <div className="mt-1 text-sm text-slate-500">{item.formName}</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-semibold ${item.status === "Signed" ? "text-emerald-700" : "text-amber-700"}`}>{item.status}</div>
                    <div className="mt-1 text-xs text-slate-500">{item.signedAt}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6">
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">What Teams Get</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              "Voice-to-text integration",
              "Medical image capture",
              "Automated PDF reports",
              "Billing code suggestions",
              "Quality metrics dashboards",
              "Procedure history timeline",
              "Role-based workflows",
              "EMR integration readiness",
            ].map((item) => (
              <Link
                key={item}
                href="/dashboard/procedures"
                className="tile-hover inline-flex items-center gap-2 rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-700"
              >
                <CheckCircle2 className="size-4 text-emerald-600" />
                {item}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <Link href="/dashboard/analytics" className="tile-hover block rounded-[2rem] border border-slate-200 bg-[linear-gradient(120deg,_#0f1f35,_#2d2f74)] p-6 text-white">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-300">Analytics</p>
            <h2 className="headline-font mt-2 text-3xl font-bold">Open quality and throughput dashboard</h2>
            <p className="mt-3 text-sm text-slate-300">View enterprise metrics, documentation quality score, and workflow readiness in the dashboard.</p>
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
