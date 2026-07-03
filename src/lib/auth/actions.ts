"use server";

import { createClient } from "@/lib/supabase-server";

export async function getUserRole() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  try {
    const { data: roleData } = await supabase
      .from("user_roles")
      .select(`
        roles (
          role_name
        )
      `)
      .eq("user_id", user.id)
      .single();

    return (roleData as unknown as { roles: { role_name: string } })?.roles?.role_name || null;
  } catch {
    return null;
  }
}
