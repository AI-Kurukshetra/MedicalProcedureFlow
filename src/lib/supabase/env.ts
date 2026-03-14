export function getPublicSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

export function getServiceRoleKey() {
  const value = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!value) {
    return null;
  }

  const normalized = value.toLowerCase();
  const isPlaceholder =
    normalized === "your-service-role-key" ||
    normalized.includes("your-service-role-key") ||
    normalized.includes("change-me") ||
    normalized.includes("placeholder");

  return isPlaceholder ? null : value;
}
