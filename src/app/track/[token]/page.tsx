"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { use } from "react";

declare global {
  interface Window {
    google: any;
  }
}

export default function TrackPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);

  const mapRef = useRef<HTMLDivElement | null>(null);
  const map = useRef<any>(null);
  const marker = useRef<any>(null);
  const glowCircle = useRef<any>(null);
  const directionsRenderer = useRef<any>(null);
  const destinationMarker = useRef<any>(null);
  const destinationPulse = useRef<any>(null);

  const lastEtaFetch = useRef<number>(0);
  const prevPosition = useRef<{ lat: number; lng: number } | null>(null);
  const confettiShown = useRef(false);

  const [driverId, setDriverId] = useState<string | null>(null);
  const [location, setLocation] = useState<any>(null);
  const [pickup, setPickup] = useState<string | null>(null);
  const [dropoff, setDropoff] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [eta, setEta] = useState<string | null>(null);
  const [distance, setDistance] = useState<string | null>(null);
  const [phase, setPhase] = useState<"pickup" | "dropoff" | null>(null);

  /* 1️⃣ Load booking */
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("bookings")
        .select("driver_id, pickup_address, dropoff_address, status")
        .eq("tracking_token", token)
        .single();

      if (!data?.driver_id) return;

      setDriverId(data.driver_id);
      setPickup(data.pickup_address);
      setDropoff(data.dropoff_address);
      setStatus(data.status);
    })();
  }, [token]);

  /* 2️⃣ Driver location + realtime */
  useEffect(() => {
    if (!driverId) return;

    (async () => {
      const { data } = await supabase
        .from("driver_locations")
        .select("*")
        .eq("driver_id", driverId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .single();

      if (data) setLocation(data);
    })();

    const channel = supabase
      .channel(`driver-location-${driverId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "driver_locations",
          filter: `driver_id=eq.${driverId}`,
        },
        (payload) => setLocation(payload.new)
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [driverId]);

  /* 3️⃣ Load Google Maps */
  useEffect(() => {
    if (window.google) return;

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`;
    script.async = true;
    document.body.appendChild(script);
  }, []);

  /* 4️⃣ Init map + markers */
  useEffect(() => {
    if (!location || !window.google || map.current) return;

    map.current = new window.google.maps.Map(mapRef.current, {
      center: { lat: location.lat, lng: location.lng },
      zoom: 15,
      styles: darkMapStyle,
      disableDefaultUI: true,
    });

    marker.current = new window.google.maps.Marker({
      map: map.current,
      position: { lat: location.lat, lng: location.lng },
      icon: {
        url: "/vehicle-suv.png",
        scaledSize: new window.google.maps.Size(48, 48),
        anchor: new window.google.maps.Point(24, 24),
      },
    });

    glowCircle.current = new window.google.maps.Circle({
      map: map.current,
      center: { lat: location.lat, lng: location.lng },
      radius: 30,
      strokeOpacity: 0,
      fillColor: "#00ffcc",
      fillOpacity: 0,
    });

    destinationMarker.current = new window.google.maps.Marker({
      map: map.current,
      icon: {
        url: "/destination-flag.png",
        scaledSize: new window.google.maps.Size(40, 40),
        anchor: new window.google.maps.Point(20, 40),
      },
    });

    destinationPulse.current = new window.google.maps.Circle({
      map: map.current,
      radius: 60,
      strokeOpacity: 0,
      fillColor: "#22c55e",
      fillOpacity: 0.25,
    });

    directionsRenderer.current = new window.google.maps.DirectionsRenderer({
      map: map.current,
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: "#8b5cf6",
        strokeWeight: 5,
      },
    });

    prevPosition.current = { lat: location.lat, lng: location.lng };
  }, [location]);

  /* 🎥 Camera follow */
  function smoothPan(to: { lat: number; lng: number }) {
    if (!map.current) return;

    const from = map.current.getCenter();
    if (!from) return;

    const start = { lat: from.lat(), lng: from.lng() };
    const frames = 30;
    let i = 0;

    function step() {
      i++;
      map.current.setCenter({
        lat: start.lat + (to.lat - start.lat) * (i / frames),
        lng: start.lng + (to.lng - start.lng) * (i / frames),
      });
      if (i < frames) requestAnimationFrame(step);
    }

    step();
  }

  /* 🚙 Animate + rotate SUV */
  function animateMarker(to: { lat: number; lng: number }) {
    if (!marker.current || !prevPosition.current) return;

    const from = prevPosition.current;
    const frames = 30;
    let i = 0;

    const angle =
      (Math.atan2(to.lng - from.lng, to.lat - from.lat) * 180) / Math.PI;

    function step() {
      i++;
      const lat = from.lat + (to.lat - from.lat) * (i / frames);
      const lng = from.lng + (to.lng - from.lng) * (i / frames);

      marker.current.setPosition({ lat, lng });
      marker.current.setIcon({
        url: "/vehicle-suv.png",
        scaledSize: new window.google.maps.Size(48, 48),
        anchor: new window.google.maps.Point(24, 24),
        rotation: angle,
      });

      glowCircle.current.setCenter({ lat, lng });
      smoothPan({ lat, lng });

      if (i < frames) {
        requestAnimationFrame(step);
      } else {
        prevPosition.current = to;
      }
    }

    step();
  }

  /* 5️⃣ Route + ETA + effects */
  useEffect(() => {
    if (!location || !pickup || !dropoff || !status || !window.google) return;

    const pos = { lat: location.lat, lng: location.lng };
    animateMarker(pos);

    const pickupPhase = status === "assigned" || status === "accepted";
    setPhase(pickupPhase ? "pickup" : "dropoff");
    const destination = pickupPhase ? pickup : dropoff;

    const now = Date.now();
    if (now - lastEtaFetch.current < 20000) return;
    lastEtaFetch.current = now;

    const directionsService = new window.google.maps.DirectionsService();

    directionsService.route(
      {
        origin: pos,
        destination,
        travelMode: "DRIVING",
        drivingOptions: {
          departureTime: new Date(),
          trafficModel: "bestguess",
        },
      },
      (result: any, status: string) => {
        if (status !== "OK") return;

        directionsRenderer.current.setDirections(result);

        const leg = result.routes[0].legs[0];
        const etaText = leg.duration_in_traffic?.text || leg.duration.text;

        setEta(etaText);
        setDistance(leg.distance.text);

        destinationMarker.current.setPosition(leg.end_location);
        destinationPulse.current.setCenter(leg.end_location);

        const minutes = parseInt(etaText.match(/\d+/)?.[0] || "99");

        glowCircle.current.setOptions({
          fillOpacity: minutes <= 3 ? 0.25 : 0,
          radius: minutes <= 3 ? 80 : 30,
        });

        if (minutes <= 1 && !confettiShown.current) {
          confettiShown.current = true;
          import("canvas-confetti").then((m) =>
            m.default({ particleCount: 200, spread: 80, origin: { y: 0.6 } })
          );
        }
      }
    );
  }, [location, pickup, dropoff, status]);

  if (!location) return <p>Waiting for driver location…</p>;

  return (
    <div>
      <div ref={mapRef} style={{ width: "100%", height: 500 }} />
      <div style={{ padding: 16 }}>
        {eta && (
          <p>
            {phase === "pickup" ? "🧍 ETA to pickup:" : "🏁 ETA to dropoff:"}{" "}
            <b>{eta}</b>
          </p>
        )}
        {distance && <p>📏 Distance: {distance}</p>}
      </div>
    </div>
  );
}

/* 🌙 Dark map style */
const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1f2933" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#111827" }] },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#374151" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0f172a" }],
  },
];
