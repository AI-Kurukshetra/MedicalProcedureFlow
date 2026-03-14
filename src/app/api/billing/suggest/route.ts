import { NextResponse } from "next/server";

import { suggestBillingCodes } from "@/lib/ai/codeSuggestion";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    procedure_id?: string;
    procedure_text?: string;
  };

  const suggestions = await suggestBillingCodes();
  const admin = createAdminClient();

  if (admin && body.procedure_id) {
    await admin.from("billing_codes").delete().eq("procedure_id", body.procedure_id);
    await admin.from("billing_codes").insert(
      suggestions.map((item) => ({
        procedure_id: body.procedure_id,
        ...item,
      })),
    );
  }

  return NextResponse.json(suggestions);
}

