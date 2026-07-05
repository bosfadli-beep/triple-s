"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Wallet, Bell, Clock, FileSignature, UserPlus, Receipt, UserCog } from "lucide-react";
import { NavigationService } from "@/lib/navigation/navigation-service";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase-client";
import { Role } from "@/lib/permissions/permission-types";
import Link from "next/link";

export default function QuickActions() {
  const [userRole, setUserRole] = useState<Role | undefined>(undefined);

  useEffect(() => {
    async function fetchRole() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: rolesData } = await supabase
          .from("user_roles")
          .select("roles(role_name)")
          .eq("user_id", user.id)
          .single();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (rolesData && rolesData.roles && (rolesData.roles as any).role_name) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setUserRole((rolesData.roles as any).role_name as Role);
        }
      }
    }
    fetchRole();
  }, []);

  const quickActions = NavigationService.getQuickActions(userRole);

  const resolveIcon = (iconName?: string) => {
     if (!iconName) return GraduationCap;
     // eslint-disable-next-line @typescript-eslint/no-explicit-any
     const icons: Record<string, any> = {
        UserPlus, Receipt, FileSignature, GraduationCap, Wallet, Bell, Clock, UserCog
     };
     return icons[iconName] || GraduationCap;
  };

  return (
    <Card className="border-0 shadow-sm bg-gradient-to-br from-slate-900 to-sd-primary overflow-hidden relative">
      <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="text-sm font-bold text-white/90 uppercase tracking-wider">
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3 relative z-10">
        {quickActions.map((action, i) => {
          const Icon = resolveIcon(action.icon);
          return (
            <Link key={i} href={action.href || "#"} className="flex flex-col items-center justify-center p-4 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 transition-all group backdrop-blur-sm">
              <Icon className="w-6 h-6 text-white/80 group-hover:text-white group-hover:scale-110 transition-all mb-3" />
              <span className="text-[11px] font-semibold text-white/90 text-center leading-tight">{action.title}</span>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
