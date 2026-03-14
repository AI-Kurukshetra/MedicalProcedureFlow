import { BadgeCheck } from "lucide-react";

import type { QualityScore } from "@/lib/mock-data";

export function QualityScoreCard({ score }: { score: QualityScore }) {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Quality Score</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">Procedure documentation grade</h2>
        </div>
        <div className="inline-flex size-16 items-center justify-center rounded-full bg-emerald-50 text-2xl font-bold text-emerald-700">
          {score.grade}
        </div>
      </div>

      <p className="mt-4 text-4xl font-semibold text-slate-950">{score.score}</p>
      <div className="mt-5 space-y-3">
        {score.breakdown.map((item) => (
          <div key={item} className="inline-flex items-center gap-2 text-sm text-slate-600">
            <BadgeCheck className="size-4 text-emerald-600" />
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

