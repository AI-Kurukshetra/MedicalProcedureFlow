import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    integrations: [
      { key: "hl7", label: "HL7 / FHIR", status: "ready", endpoint: "/api/webhooks/hl7" },
      { key: "voice", label: "Voice dictation", status: "ready", endpoint: "/api/voice" },
      { key: "ai", label: "AI insights", status: "ready", endpoint: "/api/ai/insights" },
      { key: "billing", label: "Billing suggestion engine", status: "ready", endpoint: "/api/billing/suggest" },
    ],
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { integration?: string; action?: string } | null;

  return NextResponse.json({
    success: true,
    integration: body?.integration ?? null,
    action: body?.action ?? "test",
    message: "Integration request accepted.",
  });
}
