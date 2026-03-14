import { NextResponse } from "next/server";

import { analyticsSummary } from "@/lib/mock-data";
import { getApiContext } from "@/lib/api/context";

export async function GET() {
  const context = await getApiContext();

  if (!context) {
    return NextResponse.json({
      throughput: analyticsSummary.throughput,
      quality_score: analyticsSummary.qualityScore,
      chart: analyticsSummary.chart,
    });
  }

  const [proceduresResult, qualityResult, billingResult] = await Promise.all([
    context.supabase.from("procedures").select("id, specialty, status", { count: "exact" }).eq("org_id", context.orgId),
    context.supabase.from("quality_metrics").select("score, grade"),
    context.supabase.from("billing_codes").select("id", { count: "exact" }),
  ]);

  return NextResponse.json({
    totals: {
      procedures: proceduresResult.count ?? 0,
      billing_codes: billingResult.count ?? 0,
      quality_records: qualityResult.data?.length ?? 0,
    },
    quality_score: qualityResult.data ?? [],
    procedures: proceduresResult.data ?? [],
  });
}
