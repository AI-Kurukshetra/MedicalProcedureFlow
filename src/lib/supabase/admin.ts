import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { getPublicSupabaseEnv, getServiceRoleKey } from "@/lib/supabase/env";

export function createAdminClient() {
  const env = getPublicSupabaseEnv();
  const serviceRoleKey = getServiceRoleKey();

  if (!env || !serviceRoleKey) {
    return null;
  }

  return createSupabaseClient(env.url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
