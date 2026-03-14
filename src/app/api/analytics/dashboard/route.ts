import { NextResponse } from "next/server";

import { analyticsSummary } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json({
    procedure_volume_by_day: analyticsSummary.chart.map((item) => ({ day: item.day, value: item.volume })),
    average_documentation_time: "7.4 min",
    quality_score_distribution: analyticsSummary.qualityScore,
    completion_rate_by_specialty: [
      { specialty: "Gastroenterology", rate: 97 },
      { specialty: "Pulmonology", rate: 94 },
      { specialty: "Cardiology", rate: 96 },
    ],
    billing_code_acceptance_rate: 91,
  });
}

