import { NextResponse } from "next/server";

import { getProcedureById } from "@/lib/data";
import { generateProcedurePdf } from "@/lib/pdf/generator";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { procedure, report } = await getProcedureById(id);
  const pdfBuffer = generateProcedurePdf(procedure.title, report.sections);
  const admin = createAdminClient();

  if (admin) {
    const filePath = `reports/${id}.pdf`;
    const { error: uploadError } = await admin.storage
      .from("reports")
      .upload(filePath, pdfBuffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: publicUrl } = admin.storage.from("reports").getPublicUrl(filePath);

    await admin.from("reports").upsert({
      procedure_id: id,
      pdf_url: publicUrl.publicUrl,
      report_json: {
        summary: report.summary,
        physician: report.physician ?? procedure.attendingPhysician ?? null,
        sections: report.sections,
      },
    });

    return NextResponse.json({
      pdf_url: publicUrl.publicUrl,
      generated_at: new Date().toISOString(),
    });
  }

  return NextResponse.json({
    pdf_url: `memory://reports/${id}.pdf`,
    generated_at: new Date().toISOString(),
    bytes: pdfBuffer.byteLength,
  });
}
