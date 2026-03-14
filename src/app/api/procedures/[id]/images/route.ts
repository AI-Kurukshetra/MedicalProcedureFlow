import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json()) as {
    filename?: string;
    storageUrl?: string;
  };

  if (!body.storageUrl) {
    return NextResponse.json({ error: "Image payload is required." }, { status: 400 });
  }

  const supabase = await createClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("procedure_images")
      .insert({
        procedure_id: id,
        storage_url: body.storageUrl,
      })
      .select("id, storage_url")
      .single();

    if (!error) {
      return NextResponse.json(
        {
          id: data.id,
          procedureId: id,
          filename: body.filename ?? "procedure-image.png",
          storageUrl: data.storage_url,
        },
        { status: 201 },
      );
    }
  }

  return NextResponse.json(
    {
      id: `${id}-${Date.now()}`,
      procedureId: id,
      filename: body.filename ?? "procedure-image.png",
      storageUrl: body.storageUrl,
    },
    { status: 201 },
  );
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(request.url);
  const imageId = url.searchParams.get("imageId");

  if (!imageId) {
    return NextResponse.json({ error: "imageId is required." }, { status: 400 });
  }

  const supabase = await createClient();

  if (supabase) {
    const { error } = await supabase.from("procedure_images").delete().eq("procedure_id", id).eq("id", imageId);

    if (!error) {
      return NextResponse.json({ ok: true, id: imageId });
    }
  }

  return NextResponse.json({ ok: true, id: imageId });
}
