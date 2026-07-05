"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase-client";
import { Loader2 } from "lucide-react";
import { PermissionService } from "@/lib/permissions/permission-service";
import { Action, Role } from "@/lib/permissions/permission-types";

interface RoleGuardProps {
  children: React.ReactNode;
  requiredAction: Action;
}

export function RoleGuard({ children, requiredAction }: RoleGuardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "authorized" | "unauthorized">("loading");

  useEffect(() => {
    let active = true;

    const evaluate = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) {
        router.replace("/");
        return;
      }

      try {
        const { data: roleData, error } = await supabase
          .from("user_roles")
          .select(`roles ( role_name )`)
          .eq("user_id", user.id)
          .single();

        if (!active) return;
        if (error) {
          // Fail closed: cannot determine role.
          router.replace("/forbidden");
          return;
        }

        const userRole = (roleData as unknown as { roles: { role_name: string } })?.roles?.role_name as Role;
        if (userRole && PermissionService.hasPermission(userRole, requiredAction)) {
          setStatus("authorized");
        } else {
          router.replace("/forbidden");
        }
      } catch {
        if (!active) return;
        router.replace("/forbidden");
      }
    };

    evaluate();

    // Re-evaluate immediately when the auth state changes (login/logout/refresh).
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      if (active) setStatus("loading");
      evaluate();
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [requiredAction, router]);

  if (status !== "authorized") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
