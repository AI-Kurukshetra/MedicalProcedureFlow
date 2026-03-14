"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton({
  redirectTo = "/",
  compact = false,
}: {
  redirectTo?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    setIsLoading(true);

    try {
      const supabase = createClient();

      if (supabase) {
        await supabase.auth.signOut();
      }

      router.push(redirectTo);
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant={compact ? "outline" : "soft"}
      size={compact ? "sm" : "default"}
      onClick={handleLogout}
      className={compact ? "rounded-full" : undefined}
      disabled={isLoading}
    >
      <LogOut className="size-4" />
      {isLoading ? "Signing out..." : "Logout"}
    </Button>
  );
}

