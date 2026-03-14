"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

type EndpointStatus = {
  path: string;
  method: "GET" | "POST";
  ok: boolean;
  status: number;
  detail: string;
};

const getEndpoints: string[] = [
  "/api/auth/session",
  "/api/users",
  "/api/patients",
  "/api/procedures",
  "/api/templates",
  "/api/reports",
  "/api/images",
  "/api/integrations",
  "/api/analytics",
  "/api/analytics/dashboard",
  "/api/compliance",
  "/api/billing",
  "/api/scheduling",
  "/api/notifications",
  "/api/admin",
];

const postChecks: Array<{ path: string; body: Record<string, unknown> }> = [
  {
    path: "/api/contact",
    body: {
      name: "QA Test",
      email: "qa@procedureflow.local",
      organization: "CityCare Hospital",
      specialty: "Gastroenterology",
      message: "System health test submission from dashboard.",
    },
  },
  {
    path: "/api/compliance",
    body: {
      report_type: "Smoke Test Report",
      status: "open",
    },
  },
  {
    path: "/api/notifications",
    body: {
      title: "Smoke test",
      message: "Notification route check.",
    },
  },
];

function summarize(body: unknown) {
  if (!body || typeof body !== "object") {
    return "No JSON body";
  }

  const keys = Object.keys(body as Record<string, unknown>);
  return keys.length ? `keys: ${keys.slice(0, 6).join(", ")}` : "Empty JSON object";
}

export function ApiControlCenter() {
  const [loading, setLoading] = useState(false);
  const [statuses, setStatuses] = useState<EndpointStatus[]>([]);
  const [lastRun, setLastRun] = useState<string>("");

  async function runGetChecks() {
    setLoading(true);
    const results: EndpointStatus[] = [];

    for (const path of getEndpoints) {
      try {
        const response = await fetch(path, { cache: "no-store" });
        const body = await response.json().catch(() => null);
        results.push({
          path,
          method: "GET",
          ok: response.ok,
          status: response.status,
          detail: summarize(body),
        });
      } catch (error) {
        results.push({
          path,
          method: "GET",
          ok: false,
          status: 0,
          detail: error instanceof Error ? error.message : "Unknown fetch failure",
        });
      }
    }

    setStatuses(results);
    setLastRun(new Date().toLocaleTimeString());
    setLoading(false);
  }

  async function runPostChecks() {
    setLoading(true);
    const results: EndpointStatus[] = [];

    for (const check of postChecks) {
      try {
        const response = await fetch(check.path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(check.body),
        });
        const body = await response.json().catch(() => null);
        results.push({
          path: check.path,
          method: "POST",
          ok: response.ok,
          status: response.status,
          detail: summarize(body),
        });
      } catch (error) {
        results.push({
          path: check.path,
          method: "POST",
          ok: false,
          status: 0,
          detail: error instanceof Error ? error.message : "Unknown fetch failure",
        });
      }
    }

    setStatuses(results);
    setLastRun(new Date().toLocaleTimeString());
    setLoading(false);
  }

  const okCount = statuses.filter((item) => item.ok).length;

  return (
    <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)] lg:col-span-3">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">System Health Center</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">Run service connectivity checks</h2>
          <p className="mt-2 text-sm text-slate-500">Use this panel to confirm all clinical modules are reachable and responding correctly.</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={runGetChecks} disabled={loading}>
            {loading ? "Running..." : "Run GET checks"}
          </Button>
          <Button variant="outline" onClick={runPostChecks} disabled={loading}>
            {loading ? "Running..." : "Run POST checks"}
          </Button>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        Last run: {lastRun || "not yet"} | Passed: {okCount}/{statuses.length || 0}
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Method</th>
              <th className="px-4 py-3 text-left font-medium">Endpoint</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Details</th>
            </tr>
          </thead>
          <tbody>
            {statuses.length ? (
              statuses.map((item) => (
                <tr key={`${item.method}-${item.path}`} className="border-t border-slate-200">
                  <td className="px-4 py-3 font-medium text-slate-700">{item.method}</td>
                  <td className="px-4 py-3 text-slate-800">{item.path}</td>
                  <td className={`px-4 py-3 font-medium ${item.ok ? "text-emerald-700" : "text-rose-600"}`}>
                    {item.status || "ERR"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.detail}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={4}>
                  No checks run yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
