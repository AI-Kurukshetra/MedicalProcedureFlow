import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import { updateSession } from "@/lib/supabase/middleware";

function redirectWithSessionCookies(source: NextResponse, url: URL) {
  const redirectResponse = NextResponse.redirect(url);

  source.cookies.getAll().forEach(({ name, value }) => {
    redirectResponse.cookies.set(name, value);
  });

  return redirectResponse;
}

export async function middleware(request: NextRequest) {
  const { response, user, supabase } = await updateSession(request);
  const env = getPublicSupabaseEnv();
  const legacyRedirectPrefixes = ["/procedures", "/patients", "/doctors", "/analytics", "/settings"];
  const protectedPrefixes = ["/dashboard", "/procedures", "/patients", "/doctors", "/analytics", "/settings", "/admin"];
  const isDashboardRoute = protectedPrefixes.some((prefix) =>
    request.nextUrl.pathname.startsWith(prefix),
  );
  const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
  const isLoginRoute = request.nextUrl.pathname.startsWith("/login");
  const isRegisterRoute = request.nextUrl.pathname.startsWith("/register");
  const shouldLookupProfile = Boolean(user) && (isDashboardRoute || isAdminRoute || isLoginRoute || isRegisterRoute);

  if (!env) {
    return response;
  }

  const legacyPrefix = legacyRedirectPrefixes.find(
    (prefix) =>
      request.nextUrl.pathname === prefix ||
      request.nextUrl.pathname.startsWith(`${prefix}/`),
  );

  if (legacyPrefix) {
    const url = request.nextUrl.clone();
    url.pathname = request.nextUrl.pathname.replace(legacyPrefix, `/dashboard${legacyPrefix}`);
    return redirectWithSessionCookies(response, url);
  }

  let hasOrganizationProfile = false;
  let isAdminUser = false;

  if (shouldLookupProfile && supabase && user) {
    const { data: profile, error } = await supabase
      .from("users")
      .select("org_id, role")
      .eq("id", user.id)
      .maybeSingle();

    hasOrganizationProfile = !error && Boolean(profile?.org_id);
    isAdminUser = !error && profile?.role === "admin";
  }

  if (isDashboardRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    const redirectTo = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    url.searchParams.set("redirectTo", redirectTo);
    return redirectWithSessionCookies(response, url);
  }

  if (isDashboardRoute && user && !hasOrganizationProfile) {
    const url = request.nextUrl.clone();
    url.pathname = "/register";
    const redirectTo = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    url.searchParams.set("redirectTo", redirectTo);
    return redirectWithSessionCookies(response, url);
  }

  if (isAdminRoute && user && hasOrganizationProfile && !isAdminUser) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard/procedures";
    return redirectWithSessionCookies(response, url);
  }

  if (isLoginRoute && user) {
    const url = request.nextUrl.clone();
    url.pathname = hasOrganizationProfile ? "/dashboard/procedures" : "/register";
    return redirectWithSessionCookies(response, url);
  }

  if (isRegisterRoute && user && hasOrganizationProfile) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard/procedures";
    return redirectWithSessionCookies(response, url);
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/procedures",
    "/procedures/:path*",
    "/patients",
    "/patients/:path*",
    "/doctors",
    "/doctors/:path*",
    "/analytics",
    "/analytics/:path*",
    "/settings",
    "/settings/:path*",
    "/admin",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
