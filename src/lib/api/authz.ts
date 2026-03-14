import { NextResponse } from "next/server";

import { getApiContext } from "@/lib/api/context";

export function isAdminRole(role: string | null | undefined) {
  return role === "admin";
}

export async function requireApiContext() {
  const context = await getApiContext();

  if (!context) {
    return {
      error: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
      context: null,
    };
  }

  return { error: null, context };
}

export async function requireAdminContext() {
  const { error, context } = await requireApiContext();

  if (error || !context) {
    return { error: error ?? NextResponse.json({ error: "Authentication required." }, { status: 401 }), context: null };
  }

  if (!isAdminRole(context.role)) {
    return {
      error: NextResponse.json({ error: "Admin access required." }, { status: 403 }),
      context: null,
    };
  }

  return { error: null, context };
}
