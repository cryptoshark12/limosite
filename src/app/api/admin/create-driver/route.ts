import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const { email, password, name, vehicle, license_plate } = await req.json();

  if (!email || !password || !name) {
    return NextResponse.json(
      { error: "Email, password, and name are required" },
      { status: 400 }
    );
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // 1️⃣ Create auth user
  const { data: user, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error || !user.user) {
    return NextResponse.json(
      { error: error?.message || "Failed to create user" },
      { status: 500 }
    );
  }

  // 2️⃣ Create profile
  const { error: profileError } = await supabase
  .from("profiles")
  .upsert(
    {
      id: user.user.id,
      email,
      role: "driver",
      name,
      vehicle,
      license_plate,
    },
    { onConflict: "id" }
  );

if (profileError) {
  return NextResponse.json(
    { error: profileError.message },
    { status: 500 }
  );
}


  return NextResponse.json({ success: true });
}
