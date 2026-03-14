"use client";

import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";

type FormValues = {
  name: string;
  email: string;
  organization: string;
  specialty: string;
  message: string;
};

const initialValues: FormValues = {
  name: "",
  email: "",
  organization: "",
  specialty: "",
  message: "",
};

export function ContactForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      setStatus("error");
      const errorMessage = result.error ?? "Unable to send your inquiry.";
      setMessage(errorMessage);
      toast.error(errorMessage);
      return;
    }

    setStatus("success");
    setMessage("Your inquiry was submitted successfully.");
    toast.success("Inquiry submitted successfully.");
    setValues(initialValues);
  }

  return (
    <form className="glass-panel fade-rise rounded-[2.5rem] p-8" onSubmit={handleSubmit}>
      <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Inquiry Form</p>
      <h2 className="headline-font mt-2 text-2xl font-bold tracking-tight text-slate-950">Request a product walkthrough</h2>
      <p className="mt-2 text-xs text-slate-500">Complete all required fields so our team can respond quickly.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-slate-700">
          Name
          <input
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 outline-none transition focus:border-[#5a6dff] focus:ring-2 focus:ring-[#5a6dff]/20"
            placeholder="Enter full name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            required
          />
        </label>
        <label className="text-sm text-slate-700">
          Email
          <input
            type="email"
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 outline-none transition focus:border-[#5a6dff] focus:ring-2 focus:ring-[#5a6dff]/20"
            placeholder="Enter email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            required
          />
        </label>
        <label className="text-sm text-slate-700">
          Organization
          <input
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 outline-none transition focus:border-[#5a6dff] focus:ring-2 focus:ring-[#5a6dff]/20"
            placeholder="Hospital or clinic"
            value={values.organization}
            onChange={(event) => updateField("organization", event.target.value)}
          />
        </label>
        <label className="text-sm text-slate-700">
          Specialty
          <select
            className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 outline-none transition focus:border-[#5a6dff] focus:ring-2 focus:ring-[#5a6dff]/20"
            value={values.specialty}
            onChange={(event) => updateField("specialty", event.target.value)}
          >
            <option value="">Select specialty</option>
            <option value="Gastroenterology">Gastroenterology</option>
            <option value="Pulmonology">Pulmonology</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Multi-specialty">Multi-specialty</option>
          </select>
        </label>
      </div>
      <label className="mt-4 block text-sm text-slate-700">
        Message
        <textarea
          className="mt-2 min-h-36 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#5a6dff] focus:ring-2 focus:ring-[#5a6dff]/20"
          placeholder="Tell us what workflow you want to implement."
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          required
        />
      </label>
      {message ? (
        <p className={`mt-4 text-sm ${status === "success" ? "text-emerald-700" : "text-rose-600"}`}>
          {message}
        </p>
      ) : null}
      <Button type="submit" className="mt-6 rounded-full" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending..." : "Send inquiry"}
      </Button>
    </form>
  );
}
