"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { z } from "zod";

import { Button } from "@/components/ui/button";

const patientFormSchema = z.object({
  full_name: z.string().min(2, "Patient name is required."),
  mrn: z.string().min(3, "MRN must be at least 3 characters."),
  dob: z.string().min(1, "Date of birth is required."),
  gender: z.string().min(1, "Gender is required."),
  phone: z.string().optional(),
  address: z.string().optional(),
  specialty: z.string().min(1, "Specialty is required."),
  next_procedure: z.string().min(2, "Next procedure is required."),
});

export function CreatePatientForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      full_name: String(formData.get("full_name") ?? ""),
      mrn: String(formData.get("mrn") ?? ""),
      dob: String(formData.get("dob") ?? ""),
      gender: String(formData.get("gender") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      address: String(formData.get("address") ?? ""),
      specialty: String(formData.get("specialty") ?? ""),
      next_procedure: String(formData.get("next_procedure") ?? ""),
    };

    const parsed = patientFormSchema.safeParse(payload);

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Please fill all required fields.";
      setError(message);
      toast.error(message);
      setIsSubmitting(false);
      return;
    }

    const response = await fetch("/api/patients", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parsed.data),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = result.error ?? "Unable to create patient.";
      setError(message);
      toast.error(message);
      setIsSubmitting(false);
      return;
    }

    toast.success("Patient created successfully.");
    router.push(`/dashboard/patients/${result.id}`);
    router.refresh();
  }

  return (
    <form className="glass-panel fade-rise rounded-[2rem] p-6" onSubmit={handleSubmit}>
      <p className="text-sm uppercase tracking-[0.18em] text-slate-400">New Patient</p>
      <h1 className="headline-font mt-2 text-3xl font-bold tracking-tight text-slate-950">Create intake-ready patient record</h1>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm text-slate-700">
          Full name
          <input
            name="full_name"
            required
            placeholder="e.g. Maya Thompson"
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4"
          />
          <span className="mt-1 block text-xs text-slate-500">Use legal name as on hospital records.</span>
        </label>
        <label className="text-sm text-slate-700">
          MRN
          <input
            name="mrn"
            required
            placeholder="e.g. GI-10288"
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4"
          />
          <span className="mt-1 block text-xs text-slate-500">Medical Record Number from your EMR.</span>
        </label>
        <label className="text-sm text-slate-700">
          Date of birth
          <input name="dob" type="date" className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4" />
        </label>
        <label className="text-sm text-slate-700">
          Gender
          <select name="gender" defaultValue="" className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4">
            <option value="" disabled>
              Select gender
            </option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </label>
        <label className="text-sm text-slate-700">
          Phone
          <input
            name="phone"
            placeholder="e.g. +1 (555) 123-4567"
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4"
          />
        </label>
        <label className="text-sm text-slate-700">
          Specialty
          <select name="specialty" defaultValue="" className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4">
            <option value="" disabled>
              Select specialty
            </option>
            <option value="Gastroenterology">Gastroenterology</option>
            <option value="Pulmonology">Pulmonology</option>
            <option value="Cardiology">Cardiology</option>
            <option value="General Surgery">General Surgery</option>
          </select>
        </label>
        <label className="text-sm text-slate-700 md:col-span-2">
          Address
          <input
            name="address"
            placeholder="Street, City, State, ZIP"
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4"
          />
        </label>
        <label className="text-sm text-slate-700 md:col-span-2">
          Next procedure
          <input
            name="next_procedure"
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4"
            placeholder="e.g. Screening colonoscopy"
          />
        </label>
      </div>

      {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}

      <div className="mt-6 flex gap-3">
        <Button type="submit" className="rounded-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create patient"}
        </Button>
        <Button type="button" variant="outline" className="rounded-full" onClick={() => router.push("/dashboard/patients")}>
          Back to patients
        </Button>
      </div>
    </form>
  );
}
