"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;
const sessionCheckAttempts = 8;
const sessionCheckDelayMs = 250;
const registerPrefillKey = "procedureflow_register_prefill";
type RegisterPrefill = {
  organizationName?: string;
  email?: string;
  role?: "physician" | "nurse";
};

function mapLoginErrorMessage(message: string) {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Invalid email or password.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Email confirmation is required. A fresh confirmation email has been sent. Confirm it, then sign in again.";
  }

  return message;
}

function resolveRedirectPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/dashboard/procedures";
  }

  if (value.startsWith("/login") || value.startsWith("/register")) {
    return "/dashboard/procedures";
  }

  return value;
}

function deriveOrganizationName(email: string) {
  const localPart = email.split("@")[0] ?? "clinical";
  const normalized = localPart
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    return "Clinical Workspace";
  }

  return `${normalized.charAt(0).toUpperCase()}${normalized.slice(1)} Workspace`;
}

type SessionData = {
  authenticated?: boolean;
  needsSetup?: boolean;
};

function readRegisterPrefill() {
  try {
    const raw = window.localStorage.getItem(registerPrefillKey);

    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as RegisterPrefill;
  } catch {
    return null;
  }
}

async function readSessionStatus() {
  const response = await fetch("/api/auth/session", { cache: "no-store" });
  const data = (await response.json().catch(() => ({}))) as SessionData;
  return data;
}

async function waitForSession() {
  let latest: SessionData = { authenticated: false, needsSetup: false };

  for (let attempt = 0; attempt < sessionCheckAttempts; attempt += 1) {
    latest = await readSessionStatus();

    if (latest.authenticated) {
      return latest;
    }

    await new Promise((resolve) => {
      window.setTimeout(resolve, sessionCheckDelayMs);
    });
  }

  return latest;
}

async function bootstrapProfileFromLogin(options: {
  email: string;
  organizationName?: string;
  role?: "physician" | "nurse";
}) {
  const organizationName = options.organizationName?.trim() || deriveOrganizationName(options.email);
  const role = options.role ?? "nurse";
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      organizationName,
      adminEmail: options.email,
      role,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    success?: boolean;
    error?: string;
  };

  return {
    ok: response.ok && Boolean(data.success),
    error: data.error ?? "Unable to complete account setup.",
  };
}

export default function LoginPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const supabase = createClient();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginValues) {
    setErrorMessage("");
    const targetPath = resolveRedirectPath(new URLSearchParams(window.location.search).get("redirectTo"));

    if (!supabase) {
      toast.success("Login successful.");
      router.replace(targetPath);
      router.refresh();
      return;
    }

    const { error } = await supabase.auth.signInWithPassword(values);

    if (error) {
      const normalized = error.message.toLowerCase();

      if (normalized.includes("email not confirmed")) {
        await supabase.auth.resend({
          type: "signup",
          email: values.email,
        });
      }

      const mappedError = mapLoginErrorMessage(error.message);
      setErrorMessage(mappedError);
      toast.error(mappedError);
      return;
    }

    const sessionData = await waitForSession();

    if (!sessionData.authenticated) {
      const msg = "Login succeeded, but session is not ready yet. Please retry once.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    let destinationPath = targetPath;
    if (sessionData.needsSetup) {
      const prefill = readRegisterPrefill();
      const normalizedPrefillEmail = prefill?.email?.trim().toLowerCase();
      const matchedPrefill = normalizedPrefillEmail === values.email.trim().toLowerCase() ? prefill : null;
      const setupResult = await bootstrapProfileFromLogin({
        email: values.email,
        organizationName: matchedPrefill?.organizationName,
        role: matchedPrefill?.role,
      });

      if (!setupResult.ok) {
        destinationPath = "/register";
        setErrorMessage(setupResult.error);
        toast.error(setupResult.error);
      } else {
        window.localStorage.removeItem(registerPrefillKey);
      }
    } else {
      window.localStorage.removeItem(registerPrefillKey);
    }

    toast.success("Login successful.");

    router.replace(destinationPath);
    router.refresh();
  }

  return (
    <main className="hero-mesh mx-auto flex min-h-screen max-w-[1800px] items-center px-6 py-12 lg:px-8 2xl:px-10">
      <div className="grid w-full gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="fade-rise rounded-[2.25rem] border border-slate-200 bg-[linear-gradient(180deg,_#0f1f35_0%,_#173667_62%,_#2d2f74_100%)] p-8 text-white shadow-[0_24px_80px_rgba(15,23,42,0.14)]">
          <p className="text-sm uppercase tracking-[0.2em] text-sky-200/80">Secure Login</p>
          <h1 className="headline-font mt-4 text-5xl font-bold leading-tight">Access your hospital clinical workspace.</h1>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            Sign in to manage procedure notes, reports, images, billing suggestions, and patient workflows across your organization.
          </p>
          <div className="mt-8 space-y-4">
            {[
              "Session-based login and logout",
              "Department-aware dashboard access",
              "Secure staff authentication records",
            ].map((item) => (
              <div key={item} className="rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel fade-rise mx-auto w-full max-w-lg rounded-[2rem] p-8">
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Sign In</p>
          <h2 className="headline-font mt-3 text-4xl font-bold text-slate-950">Access your clinical workspace</h2>
          <form className="mt-8 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 focus:border-[#3659da] focus:outline-none"
                placeholder="name@hospital.org"
                {...form.register("email")}
              />
              <p className="mt-1 text-xs text-rose-600">{form.formState.errors.email?.message}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Password</label>
              <input
                type="password"
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 focus:border-[#3659da] focus:outline-none"
                placeholder="Enter your password"
                {...form.register("password")}
              />
              <p className="mt-1 text-xs text-slate-500">Use the same credentials created during organization registration.</p>
              <p className="mt-1 text-xs text-rose-600">{form.formState.errors.password?.message}</p>
            </div>
            {errorMessage ? <p className="text-sm text-rose-600">{errorMessage}</p> : null}
            <Button type="submit" className="w-full rounded-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          <p className="mt-6 text-sm text-slate-500">
            Need an organization account?{" "}
            <Link href="/register" className="font-medium text-sky-700">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
