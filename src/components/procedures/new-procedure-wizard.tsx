"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import type { QueuePatient } from "@/lib/mock-data";
import type { ProcedureTemplate } from "@/types/procedures";

export function NewProcedureWizard({
  patients,
  templates,
}: {
  patients: QueuePatient[];
  templates: ProcedureTemplate[];
}) {
  const router = useRouter();
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? "");
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const selectedTemplate = useMemo(
    () => templates.find((item) => item.id === selectedTemplateId) ?? templates[0],
    [selectedTemplateId, templates],
  );

  async function createProcedure() {
    if (!selectedPatientId || !selectedTemplate) {
      const message = "Select both a patient and template.";
      setError(message);
      toast.error(message);
      return;
    }

    setIsSubmitting(true);
    setError("");

    const response = await fetch("/api/procedures", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        patient_id: selectedPatientId,
        template_id: selectedTemplate.id,
        specialty: selectedTemplate.specialty,
        title: selectedTemplate.name,
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = result.error ?? "Unable to create procedure.";
      setError(message);
      toast.error(message);
      setIsSubmitting(false);
      return;
    }

    toast.success("Procedure created successfully.");
    router.push(`/dashboard/procedures/${result.id}`);
    router.refresh();
  }

  return (
    <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
      <p className="text-sm uppercase tracking-[0.18em] text-slate-400">New Procedure Wizard</p>
      <h2 className="mt-2 text-2xl font-semibold text-slate-950">Select specialty, patient, and template</h2>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-lg font-semibold text-slate-900">1. Choose patient</h3>
          <div className="mt-4 space-y-3">
            {patients.map((patient) => (
              <button
                key={patient.id}
                type="button"
                onClick={() => setSelectedPatientId(patient.id)}
                className={`block w-full rounded-2xl border p-3 text-left text-sm transition ${
                  selectedPatientId === patient.id ? "border-slate-950 bg-white" : "border-transparent bg-white hover:bg-slate-100"
                }`}
              >
                <div className="font-medium text-slate-900">{patient.fullName}</div>
                <div className="mt-1 text-slate-500">{patient.nextProcedure}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-lg font-semibold text-slate-900">2. Choose template</h3>
          <div className="mt-4 space-y-3">
            {templates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => setSelectedTemplateId(template.id)}
                className={`block w-full rounded-2xl border p-3 text-left text-sm transition ${
                  selectedTemplateId === template.id ? "border-slate-950 bg-white" : "border-transparent bg-white hover:bg-slate-100"
                }`}
              >
                <div className="font-medium text-slate-900">{template.name}</div>
                <div className="mt-1 text-slate-500">{template.specialty}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-lg font-semibold text-slate-900">3. Begin documentation</h3>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            This creates a real procedure row and opens the documentation workspace immediately.
          </p>
          {selectedTemplate ? (
            <div className="mt-4 rounded-2xl bg-white p-4 text-sm text-slate-700">
              <div className="font-medium text-slate-900">{selectedTemplate.name}</div>
              <div className="mt-1">{selectedTemplate.specialty}</div>
            </div>
          ) : null}
          {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={createProcedure} disabled={isSubmitting || !patients.length || !templates.length}>
              {isSubmitting ? "Creating..." : "Create procedure"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push("/dashboard/patients/new")}>
              Add patient first
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
