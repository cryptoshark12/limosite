import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const origin = searchParams.get("origin");
  const destination = searchParams.get("destination");

  if (!origin || !destination) {
    return NextResponse.json(
      { error: "Missing origin or destination" },
      { status: 400 }
    );
  }

  const key = process.env.GOOGLE_MAPS_API_KEY;

  if (!key) {
    return NextResponse.json(
      { error: "Missing GOOGLE_MAPS_API_KEY" },
      { status: 500 }
    );
  }

  const url =
    `https://maps.googleapis.com/maps/api/directions/json` +
    `?origin=${encodeURIComponent(origin)}` +
    `&destination=${encodeURIComponent(destination)}` +
    `&key=${key}`;

  const res = await fetch(url);
  const data = await res.json();

  const leg = data.routes?.[0]?.legs?.[0];

  if (!leg) {
    return NextResponse.json(
      { error: "No route found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    eta: leg.duration.text,
    distance: leg.distance.text,
  });
}
