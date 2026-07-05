"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase-client";
import { Loader2 } from "lucide-react";
import { PermissionService } from "@/lib/permissions/permission-service";
import { Role, Action } from "@/lib/permissions/permission-types";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
  requiredAction?: Action;
}

export function RoleGuard({ children, allowedRoles, requiredAction }: RoleGuardProps) {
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

        const userRoleStr = (roleData as unknown as { roles: { role_name: string } })?.roles?.role_name;
        const userRole = userRoleStr as Role;

        let isAuthorized = false;

        if (userRole) {
          if (requiredAction && allowedRoles) {
            isAuthorized = PermissionService.hasPermission(userRole, requiredAction) && allowedRoles.includes(userRole);
          } else if (requiredAction) {
            isAuthorized = PermissionService.hasPermission(userRole, requiredAction);
          } else if (allowedRoles) {
            isAuthorized = allowedRoles.includes(userRole);
          } else {
            // Default to authorized if no explicit rules are set
            isAuthorized = true;
          }
        }

        if (isAuthorized) {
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
  }, [allowedRoles, requiredAction, router]);

  if (status !== "authorized") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
