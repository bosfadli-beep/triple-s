"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Card, CardContent } from "@/components/ui/card";
import { User, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type UserInfo = {
  full_name: string;
  role_name: string;
};

export default function UserCard() {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setIsLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();

      const { data: roleData } = await supabase
        .from("user_roles")
        .select(`
          roles (
            role_name
          )
        `)
        .eq("user_id", user.id)
        .single();

      setUserInfo({
        full_name: profile?.full_name || "Administrator",
        role_name:
          (roleData as unknown as { roles: { role_name: string } })?.roles?.role_name || "System Admin",
      });
      setIsLoading(false);
    };

    loadUser();
  }, []);

  return (
    <Card className="border-0 shadow-sm bg-gradient-to-br from-sd-primary to-[#1a4b9c] text-white overflow-hidden relative">
      {/* Decorative background pattern */}
      <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>

      <CardContent className="p-6 md:p-8 relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm shrink-0">
            <User className="w-8 h-8 text-white/90" />
          </div>
          <div>
            <h2 className="text-sm font-medium text-white/70 mb-1">Welcome back,</h2>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-7 w-48 bg-white/20" />
                <Skeleton className="h-4 w-24 bg-white/10" />
              </div>
            ) : (
              <>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-1">
                  {userInfo?.full_name}
                </h1>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-sd-accent" />
                  <span className="text-sm font-medium text-white/80 bg-white/10 px-2.5 py-0.5 rounded-full backdrop-blur-sm">
                    {userInfo?.role_name}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 text-right bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
          <span className="text-xs font-medium text-white/70 uppercase tracking-wider">Current Time</span>
          <span className="text-xl font-bold font-mono">
            {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span className="text-sm text-white/80">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}