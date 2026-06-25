"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";

type UserInfo = {
  full_name: string;
  role_name: string;
};

export default function UserCard() {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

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
        full_name: profile?.full_name || "",
        role_name:
          (roleData as unknown as { roles: { role_name: string } })?.roles?.role_name || "",
      });
    };

    loadUser();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow p-6 mb-6">
      <h2 className="text-2xl font-bold">
        Welcome 👋
      </h2>

      <p className="text-lg font-semibold">
        {userInfo?.full_name}
      </p>

      <p className="text-slate-500">
        {userInfo?.role_name}
      </p>
    </div>
  );
}