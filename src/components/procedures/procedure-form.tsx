"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Save } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";

import { VoiceButton } from "@/components/procedures/voice-button";
import { Button } from "@/components/ui/button";
import type { ProcedureTemplate, TemplateField } from "@/types/procedures";

const baseSchema = z.object({
  fields: z.record(z.string(), z.string().or(z.number()).optional()),
});

type ProcedureFormValues = z.infer<typeof baseSchema>;

async function saveProcedureFields(
  procedureId: string,
  fields: Record<string, string | number | undefined>,
) {
  const response = await fetch(`/api/procedures/${procedureId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields_json: fields,
      status: "in_progress",
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to save procedure notes.");
  }
}

function getDefaultValues(fields: TemplateField[]) {
  return fields.reduce<Record<string, string>>((accumulator, field) => {
    accumulator[field.name] = "";
    return accumulator;
  }, {});
}

export function ProcedureForm({
  procedureId,
  template,
  initialFields = {},
  onNotesChange,
}: {
  procedureId: string;
  template: ProcedureTemplate;
  initialFields?: Record<string, string>;
  onNotesChange?: (text: string) => void;
}) {
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [lastVoiceTranscript, setLastVoiceTranscript] = useState("");
  const [lastSavedNoteText, setLastSavedNoteText] = useState("");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const defaultValues = useMemo(
    () => ({
      fields: {
        ...getDefaultValues(template.fields_json),
        ...initialFields,
      },
    }),
    [initialFields, template.fields_json],
  );

  const form = useForm<ProcedureFormValues>({
    resolver: zodResolver(baseSchema),
    defaultValues,
  });

  useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  const values = useWatch({
    control: form.control,
  });

  const previewText = useMemo(() => {
    const fields = values.fields ?? {};
    const preferredKeys = ["findings", "impression", "interventions", "hemodynamics", "specimens", "indication"];

    for (const key of preferredKeys) {
      const value = fields[key];
      if (typeof value === "string" && value.trim().length > 0) {
        return value.trim();
      }
    }

    const firstFilled = Object.values(fields).find((value) => typeof value === "string" && value.trim().length > 0);
    return typeof firstFilled === "string" ? firstFilled.trim() : "";
  }, [values.fields]);

  useEffect(() => {
    if (!onNotesChange) {
      return;
    }

    onNotesChange(previewText);
  }, [onNotesChange, previewText]);

  const voiceTargetField = useMemo(() => {
    const findingsField = template.fields_json.find((field) => field.name === "findings");

    if (findingsField) {
      return findingsField.name;
    }

    const textAreaField = template.fields_json.find((field) => field.type === "textarea");

    if (textAreaField) {
      return textAreaField.name;
    }

    return template.fields_json[0]?.name ?? "findings";
  }, [template.fields_json]);

  async function saveFields(fields: Record<string, string | number | undefined>) {
    setSaveState("saving");
    await saveProcedureFields(procedureId, fields);
    const savedText = String(fields[voiceTargetField] ?? "").trim();
    if (savedText) {
      setLastSavedNoteText(savedText);
    }

    setSaveState("saved");
  }

  useEffect(() => {
    if (!values.fields) {
      return;
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(async () => {
      setSaveState("saving");
      try {
        await saveProcedureFields(procedureId, values.fields ?? {});
        const autoSavedText = String((values.fields ?? {})[voiceTargetField] ?? "").trim();
        if (autoSavedText) {
          setLastSavedNoteText(autoSavedText);
        }
        setSaveState("saved");
      } catch {
        setSaveState("idle");
        toast.error("Auto-save failed. Use Save Notes.");
      }
    }, 2000);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [procedureId, values.fields, voiceTargetField]);

  function updateField(name: string, value: string) {
    form.setValue(`fields.${name}`, value, { shouldDirty: true });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const currentValues = form.getValues().fields ?? {};

    try {
      await saveFields(currentValues);
      toast.success("Procedure notes saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save procedure notes.");
    }
  }

  return (
    <form className="space-y-5 rounded-none border border-slate-200 bg-white p-5" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Procedure Notes</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">{template.name}</h2>
          <p className="mt-1 text-xs text-slate-500">Fields marked with * are clinically required before report sign-off.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded bg-slate-100 px-4 py-2 text-sm text-slate-600">
          {saveState === "saved" ? <CheckCircle2 className="size-4 text-emerald-600" /> : <Save className="size-4" />}
          {saveState === "saved" ? "Saved" : saveState === "saving" ? "Saving..." : "Ready"}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {template.fields_json.map((field) => (
          <FieldRenderer key={field.name} field={field} value={String(values.fields?.[field.name] ?? "")} onChange={updateField} />
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <VoiceButton
          fieldName={voiceTargetField}
          onTranscript={(text, fieldName) => {
            const currentValue = String(form.getValues(`fields.${fieldName}`) ?? "");
            const nextValue = currentValue ? `${currentValue}\n${text}` : text;

            setLastVoiceTranscript(text);
            updateField(fieldName, nextValue);
            form.setFocus(`fields.${fieldName}`);
          }}
        />
        <Button type="button" variant="outline" className="rounded-md">
          Request billing suggestions
        </Button>
        <Button type="submit" className="rounded-md" disabled={saveState === "saving"}>
          {saveState === "saving" ? "Saving..." : "Save Notes"}
        </Button>
      </div>

      {(lastVoiceTranscript || lastSavedNoteText) ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Saved Voice Note Text</div>
          <div className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
            {lastSavedNoteText || lastVoiceTranscript}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {saveState === "saved" ? "Saved to chart" : "Will be saved on Save Notes or auto-save"}
          </div>
        </div>
      ) : null}
    </form>
  );
}

function FieldRenderer({
  field,
  value,
  onChange,
}: {
  field: TemplateField;
  value: string;
  onChange: (name: string, value: string) => void;
}) {
  const label = (
    <label className="text-sm font-medium text-slate-700">
      {field.label}
      {field.required ? <span className="ml-1 text-rose-600">*</span> : null}
    </label>
  );

  if (field.type === "textarea") {
    return (
      <div className="space-y-2 md:col-span-2">
        {label}
        <textarea
          rows={4}
          value={value}
          onChange={(event) => onChange(field.name, event.target.value)}
          placeholder={`Enter ${field.label.toLowerCase()}`}
          className="w-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none"
        />
        <p className="text-xs text-slate-500">Dictation is supported for this field using Voice Note.</p>
      </div>
    );
  }

  if (field.type === "select") {
    return (
      <div className="space-y-2">
        {label}
        <select
          value={value}
          onChange={(event) => onChange(field.name, event.target.value)}
          className="h-12 w-full border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none"
        >
          <option value="">{`Select ${field.label}`}</option>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {label}
      <input
        type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
        value={value}
        onChange={(event) => onChange(field.name, event.target.value)}
        placeholder={field.type === "number" ? `Enter ${field.label.toLowerCase()}` : field.type === "date" ? "" : `Enter ${field.label.toLowerCase()}`}
        className="h-12 w-full border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none"
      />
    </div>
  );
}
