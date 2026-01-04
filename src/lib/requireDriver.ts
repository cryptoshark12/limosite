import { supabase } from "@/lib/supabaseClient";

export async function requireDriver() {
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

  if (error || data?.role !== "driver") {
    return { ok: false, reason: "not_driver" as const };
  }

  return { ok: true, user };
}
