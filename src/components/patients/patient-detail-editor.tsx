"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import type { QueuePatient } from "@/lib/mock-data";

type PatientDetailEditorProps = {
  patient: QueuePatient;
};

type PatientForm = {
  full_name: string;
  mrn: string;
  dob: string;
  gender: string;
  phone: string;
  address: string;
  next_procedure: string;
};

function normalizeDate(value: string) {
  if (!value || value === "Not available") {
    return "";
  }

  return value.slice(0, 10);
}

export function PatientDetailEditor({ patient }: PatientDetailEditorProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<PatientForm>({
    full_name: patient.fullName,
    mrn: patient.mrn,
    dob: normalizeDate(patient.dob),
    gender: patient.gender === "Unknown" ? "" : patient.gender,
    phone: "",
    address: "",
    next_procedure: patient.nextProcedure === "No procedure scheduled" ? "" : patient.nextProcedure,
  });

  useEffect(() => {
    async function loadPatientDetails() {
      const response = await fetch(`/api/patients/${patient.id}`, { cache: "no-store" });

      if (!response.ok) {
        return;
      }

      const data = (await response.json()) as {
        full_name?: string;
        mrn?: string;
        dob?: string | null;
        gender?: string | null;
        phone?: string | null;
        address?: string | null;
        next_procedure?: string | null;
      };

      setForm((current) => ({
        ...current,
        full_name: data.full_name ?? current.full_name,
        mrn: data.mrn ?? current.mrn,
        dob: normalizeDate(data.dob ?? current.dob),
        gender: data.gender ?? current.gender,
        phone: data.phone ?? "",
        address: data.address ?? "",
        next_procedure: data.next_procedure ?? current.next_procedure,
      }));
    }

    void loadPatientDetails();
  }, [patient.id]);

  function update<K extends keyof PatientForm>(key: K, value: PatientForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveChanges() {
    if (!form.full_name.trim()) {
      toast.error("Patient name is required.");
      return;
    }

    if (!form.mrn.trim()) {
      toast.error("MRN is required.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`/api/patients/${patient.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        toast.error(result.error ?? "Unable to update patient.");
        return;
      }

      toast.success("Patient updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function deletePatient() {
    const proceed = window.confirm("Delete this patient? This action cannot be undone.");

    if (!proceed) {
      return;
    }

    setDeleting(true);

    try {
      const response = await fetch(`/api/patients/${patient.id}`, {
        method: "DELETE",
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        toast.error(result.error ?? "Unable to delete patient.");
        return;
      }

      toast.success("Patient deleted.");
      router.push("/dashboard/patients");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Edit Patient</p>
          <h2 className="headline-font mt-2 text-2xl font-bold tracking-tight text-slate-950">Update demographics and schedule</h2>
        </div>
        <div className="flex gap-2">
          <Button type="button" onClick={saveChanges} disabled={saving || deleting}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
          <Button type="button" variant="outline" className="border-rose-300 text-rose-700" onClick={deletePatient} disabled={saving || deleting}>
            {deleting ? "Deleting..." : "Delete patient"}
          </Button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="text-sm text-slate-700">
          Full name
          <input
            value={form.full_name}
            onChange={(event) => update("full_name", event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3"
          />
        </label>
        <label className="text-sm text-slate-700">
          MRN
          <input
            value={form.mrn}
            onChange={(event) => update("mrn", event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3"
          />
        </label>
        <label className="text-sm text-slate-700">
          DOB
          <input
            type="date"
            value={form.dob}
            onChange={(event) => update("dob", event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3"
          />
        </label>
        <label className="text-sm text-slate-700">
          Gender
          <input
            value={form.gender}
            onChange={(event) => update("gender", event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3"
            placeholder="Female, Male, Other"
          />
        </label>
        <label className="text-sm text-slate-700">
          Phone
          <input
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3"
            placeholder="+1-555-100-1001"
          />
        </label>
        <label className="text-sm text-slate-700">
          Next procedure
          <input
            value={form.next_procedure}
            onChange={(event) => update("next_procedure", event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3"
            placeholder="Screening colonoscopy"
          />
        </label>
        <label className="text-sm text-slate-700 md:col-span-2">
          Address
          <input
            value={form.address}
            onChange={(event) => update("address", event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3"
            placeholder="Street, City, State, ZIP"
          />
        </label>
      </div>
    </section>
  );
}
