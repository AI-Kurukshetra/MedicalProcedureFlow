"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, FileText, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import type { QueuePatient } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";

export function PatientDirectory({ patients }: { patients: QueuePatient[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(patients);
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    setRows(patients);
  }, [patients]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return rows;
    }

    return rows.filter((patient) => {
      return (
        patient.fullName.toLowerCase().includes(normalized) ||
        patient.mrn.toLowerCase().includes(normalized) ||
        patient.specialty.toLowerCase().includes(normalized)
      );
    });
  }, [query, rows]);

  async function handleDelete(id: string) {
    const proceed = window.confirm("Delete this patient? This action cannot be undone.");

    if (!proceed) {
      return;
    }

    setDeletingId(id);

    try {
      const response = await fetch(`/api/patients/${id}`, { method: "DELETE" });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        toast.error(result.error ?? "Unable to delete patient.");
        return;
      }

      setRows((current) => current.filter((patient) => patient.id !== id));
      toast.success("Patient deleted.");
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="enterprise-card fade-rise overflow-hidden rounded-[2rem]">
      <div className="brand-gradient px-6 py-4 text-white">
        <p className="text-sm uppercase tracking-[0.18em] text-white/80">Intake Form</p>
        <h1 className="headline-font mt-2 text-3xl font-bold tracking-tight">Patient directory and EMR sync state</h1>
      </div>
      <div className="p-6">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <label className="inline-flex w-full max-w-md items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600">
            <Search className="size-4" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full bg-transparent outline-none"
              placeholder="Search by patient name, MRN, or specialty"
            />
          </label>
          <Link href="/dashboard/patients/new">
            <Button className="rounded-full">Add patient</Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="tile-hover rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <CalendarDays className="size-4 text-[#7b1cff]" />
              Upcoming appointments
            </div>
            <p className="mt-2">Patients scheduled today are pre-filled and ready for intake review.</p>
          </div>
          <div className="tile-hover rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <FileText className="size-4 text-[#7b1cff]" />
              Intake completion
            </div>
            <p className="mt-2">Track chart readiness, consent progress, and procedure preparation state.</p>
          </div>
          <div className="tile-hover rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <div className="font-semibold text-slate-900">Workflow style</div>
            <p className="mt-2">This page follows the intake-first navigation pattern shown in your reference images.</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {filtered.length ? (
            filtered.map((patient) => (
              <div key={patient.id} className="tile-hover rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <Link href={`/dashboard/patients/${patient.id}`} className="block">
                    <div className="text-lg font-semibold text-slate-900 hover:text-[#7b1cff]">{patient.fullName}</div>
                    <div className="mt-1 text-sm text-slate-500">
                      {patient.mrn} • {patient.specialty} • {patient.nextProcedure}
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600">
                      {patient.emrSyncStatus}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(patient.id)}
                      disabled={deletingId === patient.id}
                      className="inline-flex items-center gap-1 rounded border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" />
                      {deletingId === patient.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-500">
              No patients found.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
