import { createClient } from "@supabase/supabase-js";

console.log(
  "SUPABASE ENV CHECK",
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "KEY_PRESENT" : "KEY_MISSING"
);

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
