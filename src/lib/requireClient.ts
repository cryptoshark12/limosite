import { supabase } from "@/lib/supabaseClient";

export async function requireClient() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, reason: "not_logged_in" as const };
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || data?.role !== "client") {
    return { ok: false, reason: "not_client" as const };
  }

  return { ok: true, user };
}
