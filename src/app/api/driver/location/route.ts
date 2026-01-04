import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const body = await req.json();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  await supabase
    .from("driver_locations")
    .upsert({
      driver_id: body.driver_id,
      lat: body.lat,
      lng: body.lng,
      updated_at: new Date().toISOString(),
    });

  return NextResponse.json({ success: true });
}
