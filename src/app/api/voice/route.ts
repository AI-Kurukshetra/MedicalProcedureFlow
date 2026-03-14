import { NextResponse } from "next/server";

import { transcribeAudio } from "@/lib/ai/whisper";

export async function POST(request: Request) {
  const formData = await request.formData();
  const fieldName = String(formData.get("field_name") ?? "findings");
  const audioInput = formData.get("audio");
  const hasAudioInput = audioInput instanceof File && audioInput.size > 0;
  const transcript = await transcribeAudio(hasAudioInput);

  return NextResponse.json({
    transcript,
    field_name: fieldName,
  });
}
