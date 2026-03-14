"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const registerSchema = z.object({
  organizationName: z.string().min(2, "Organization name is required"),
  adminEmail: z.email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["physician", "nurse"]),
});

type RegisterValues = z.infer<typeof registerSchema>;
const registerPrefillKey = "procedureflow_register_prefill";
type RegisterPrefill = {
  organizationName?: string;
  email?: string;
  password?: string;
  role?: RegisterValues["role"];
};
const autoRetryDelaySeconds = 62;

function mapAuthErrorMessage(message: string) {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("rate limit") ||
    normalized.includes("security purposes") ||
    normalized.includes("too many requests")
  ) {
    return "Signup is temporarily unavailable. Try signing in with the same email and password to continue setup.";
  }

  if (normalized.includes("database error saving new user")) {
    return "Signup could not be completed right now. Try signing in with the same credentials and complete setup.";
  }

  return message;
}

export default function RegisterPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isWorking, setIsWorking] = useState(false);
  const [retryCountdown, setRetryCountdown] = useState<number | null>(null);
  const supabase = createClient();
  const lastSubmittedValuesRef = useRef<RegisterValues | null>(null);
  const runAutoRetry = useEffectEvent(() => {
    if (lastSubmittedValuesRef.current) {
      void submitRegistration(lastSubmittedValuesRef.current, { isAutoRetry: true });
    }
  });

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      organizationName: "",
      adminEmail: "",
      password: "",
      role: "physician",
    },
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(registerPrefillKey);

      if (!raw) {
        return;
      }

      const value = JSON.parse(raw) as RegisterPrefill;

      if (value.email) {
        form.setValue("adminEmail", value.email);
      }

      if (value.organizationName) {
        form.setValue("organizationName", value.organizationName);
      }

      if (value.password) {
        form.setValue("password", value.password);
      }

      if (value.role) {
        form.setValue("role", value.role);
      }
    } catch {
      // noop
    }
  }, [form]);

  async function completeOrganizationSetup(values: RegisterValues, adminEmail: string) {
    const completeResponse = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        organizationName: values.organizationName,
        adminEmail,
        role: values.role,
      }),
    });

    const completeData = (await completeResponse.json().catch(() => ({}))) as {
      success?: boolean;
      error?: string;
    };

    return {
      ok: completeResponse.ok && Boolean(completeData.success),
      error: completeData.error ?? "Unable to complete organization setup.",
    };
  }

  function savePrefill(values: RegisterValues) {
    const payload: RegisterPrefill = {
      organizationName: values.organizationName,
      email: values.adminEmail,
      password: values.password,
      role: values.role,
    };
    window.localStorage.setItem(registerPrefillKey, JSON.stringify(payload));
  }

  function clearPrefill() {
    window.localStorage.removeItem(registerPrefillKey);
  }

  useEffect(() => {
    if (retryCountdown === null) {
      return;
    }

    if (retryCountdown <= 0) {
      setRetryCountdown(null);
      runAutoRetry();
      return;
    }

    const timer = window.setTimeout(() => {
      setRetryCountdown((current) => (current === null ? null : current - 1));
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [retryCountdown]);

  async function redirectToDashboardWithSuccess(msg: string) {
    clearPrefill();
    setMessage(msg);
    toast.success(msg);
    router.replace("/dashboard/procedures");
    router.refresh();
  }

  async function completeSetupForAuthenticatedUser(values: RegisterValues, email: string) {
    const setupResult = await completeOrganizationSetup(values, email);

    if (setupResult.ok) {
      await redirectToDashboardWithSuccess("Registration completed successfully. Redirecting to dashboard.");
      return true;
    }

    setMessage(setupResult.error);
    toast.error(setupResult.error);
    return false;
  }

  async function submitRegistration(values: RegisterValues, options?: { isAutoRetry?: boolean }) {
    setMessage("");
    savePrefill(values);
    lastSubmittedValuesRef.current = values;

    if (!options?.isAutoRetry) {
      setRetryCountdown(null);
    }

    if (!supabase) {
      const msg = "Supabase is not configured. Please set project URL and anon key.";
      setMessage(msg);
      toast.error(msg);
      return;
    }

    setIsWorking(true);

    try {
      const {
        data: { user: signedInUser },
      } = await supabase.auth.getUser();

      if (signedInUser) {
        await completeSetupForAuthenticatedUser(values, signedInUser.email ?? values.adminEmail);
        return;
      }

      const signInFirst = await supabase.auth.signInWithPassword({
        email: values.adminEmail,
        password: values.password,
      });

      if (!signInFirst.error) {
        await completeSetupForAuthenticatedUser(values, values.adminEmail);
        return;
      }

      const signUp = await supabase.auth.signUp({
        email: values.adminEmail,
        password: values.password,
        options: {
          data: {
            organization_name: values.organizationName,
            role: values.role,
          },
        },
      });

      if (signUp.error) {
        const normalized = signUp.error.message.toLowerCase();
        const isAlreadyRegistered =
          normalized.includes("already registered") || normalized.includes("already been registered");
        const isRateLimited =
          normalized.includes("rate limit") ||
          normalized.includes("security purposes") ||
          normalized.includes("too many requests");

        const signInFallback = await supabase.auth.signInWithPassword({
          email: values.adminEmail,
          password: values.password,
        });

        if (!signInFallback.error) {
          await completeSetupForAuthenticatedUser(values, values.adminEmail);
          return;
        }

        if (isAlreadyRegistered) {
          const msg = "Account already exists. Redirecting to sign in.";
          setMessage(msg);
          toast(msg);
          router.push("/login");
          return;
        }

        if (isRateLimited) {
          if (!options?.isAutoRetry) {
            setRetryCountdown(autoRetryDelaySeconds);
            const msg = `Signup gateway is busy. Retrying automatically in ${autoRetryDelaySeconds} seconds...`;
            setMessage(msg);
            toast.error(msg);
            return;
          }

          const msg = "Signup is still busy. Please click Create organization once again.";
          setMessage(msg);
          toast.error(msg);
          return;
        }

        const msg = mapAuthErrorMessage(signUp.error.message);
        setMessage(msg);
        toast.error(msg);
        return;
      }

      if (signUp.data.session && signUp.data.user) {
        await completeSetupForAuthenticatedUser(values, signUp.data.user.email ?? values.adminEmail);
        return;
      }

      const msg = "Registration submitted. Confirm your email, then sign in to complete setup.";
      setMessage(msg);
      toast.success(msg);
      router.push("/login");
    } finally {
      setIsWorking(false);
    }
  }

  async function onSubmit(values: RegisterValues) {
    await submitRegistration(values);
  }

  return (
    <main className="hero-mesh mx-auto flex min-h-screen max-w-[1800px] items-center px-6 py-12 lg:px-8 2xl:px-10">
      <div className="grid w-full gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="glass-panel fade-rise rounded-[2.25rem] p-8">
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Organization Setup</p>
          <h1 className="headline-font mt-4 text-5xl font-bold leading-tight text-slate-950">
            Create a branded workspace for your clinical team.
          </h1>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            Register an organization, create the first admin account, and prepare your ProcedureFlow environment for physicians, nurses, and technicians.
          </p>
        </div>

        <div className="glass-panel fade-rise mx-auto w-full max-w-lg rounded-[2rem] p-8">
          <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Register</p>
          <h2 className="headline-font mt-3 text-4xl font-bold text-slate-950">Create your organization workspace</h2>
          <form className="mt-8 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div>
              <label className="text-sm font-medium text-slate-700">Organization name</label>
              <input
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 focus:border-[#3659da] focus:outline-none"
                placeholder="e.g. CityCare Medical Center"
                {...form.register("organizationName")}
              />
              <p className="mt-1 text-xs text-rose-600">{form.formState.errors.organizationName?.message}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Admin email</label>
              <input
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 focus:border-[#3659da] focus:outline-none"
                placeholder="admin@hospital.org"
                {...form.register("adminEmail")}
              />
              <p className="mt-1 text-xs text-rose-600">{form.formState.errors.adminEmail?.message}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Password</label>
              <input
                type="password"
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 focus:border-[#3659da] focus:outline-none"
                placeholder="Minimum 6 characters"
                {...form.register("password")}
              />
              <p className="mt-1 text-xs text-slate-500">Choose a strong password for the first admin user.</p>
              <p className="mt-1 text-xs text-rose-600">{form.formState.errors.password?.message}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Account role</label>
              <select
                className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 focus:border-[#3659da] focus:outline-none"
                {...form.register("role")}
              >
                <option value="physician">Doctor</option>
                <option value="nurse">User</option>
              </select>
              <p className="mt-1 text-xs text-slate-500">This role is saved during registration.</p>
            </div>
            {message ? <p className="text-sm text-slate-600">{message}</p> : null}
            <Button type="submit" className="w-full rounded-full" disabled={form.formState.isSubmitting || isWorking || retryCountdown !== null}>
              {isWorking
                ? "Creating..."
                : retryCountdown !== null
                  ? `Retrying in ${retryCountdown}s`
                  : "Create organization"}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
