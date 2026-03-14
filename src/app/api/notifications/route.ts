import { NextResponse } from "next/server";
import { z } from "zod";

import { getApiContext } from "@/lib/api/context";

const notificationSchema = z.object({
  title: z.string().min(2, "Title is required"),
  message: z.string().min(2, "Message is required"),
  user_id: z.string().optional(),
});

export async function GET() {
  const context = await getApiContext();

  if (!context) {
    return NextResponse.json({
      notifications: [
        {
          id: "ntf_demo_001",
          title: "Procedure ready",
          message: "Maya Thompson is ready for documentation.",
          status: "unread",
          created_at: new Date().toISOString(),
        },
      ],
    });
  }

  const { data, error } = await context.supabase
    .from("notifications")
    .select("id, title, message, status, created_at")
    .eq("org_id", context.orgId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ notifications: data });
}

export async function POST(request: Request) {
  const context = await getApiContext();
  const parsed = notificationSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid notification data" }, { status: 400 });
  }

  if (!context) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await context.supabase
    .from("notifications")
    .insert({
      org_id: context.orgId,
      user_id: parsed.data.user_id ?? context.user.id,
      title: parsed.data.title,
      message: parsed.data.message,
      status: "unread",
    })
    .select("id, title, message, status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
