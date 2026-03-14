import type { BillingSuggestion } from "@/types/procedures";

export function BillingCodeCard({ suggestion }: { suggestion: BillingSuggestion }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            CPT {suggestion.cpt_code} • ICD {suggestion.icd_code}
          </p>
          <p className="mt-1 text-sm text-slate-500">{suggestion.description}</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600">
          {Math.round(suggestion.confidence * 100)}%
        </span>
      </div>
    </div>
  );
}

