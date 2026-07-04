"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase-client";
import { Loader2 } from "lucide-react";
import { PermissionService } from "@/lib/permissions/permission-service";
import { Action, Role } from "@/lib/permissions/permission-types";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: string[];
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

        const userRole = (roleData as unknown as { roles: { role_name: string } })?.roles?.role_name as Role;

        if (userRole === PermissionService.ROLES.SUPER_ADMIN) {
          setStatus("authorized");
          return;
        }

        let isAuthorized = false;

        if (allowedRoles && allowedRoles.length > 0) {
          if (allowedRoles.includes(userRole)) {
            isAuthorized = true;
          }
        } else if (requiredAction) {
          if (PermissionService.hasPermission(userRole, requiredAction)) {
            isAuthorized = true;
          }
        } else {
          // If neither allowedRoles nor requiredAction is provided, but we got here, just authorize
          // This allows using RoleGuard just to ensure *any* valid role exists, though usually one prop is provided.
          isAuthorized = true;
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
