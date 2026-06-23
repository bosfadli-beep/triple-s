import { supabase } from "./supabase-client";

export async function getCurrentUserProfile() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select(`
      id,
      full_name,
      login_identifier,
      user_roles (
        roles (
          role_name
        )
      )
    `)
    .eq("id", user.id)
    .single();

  return data;
}