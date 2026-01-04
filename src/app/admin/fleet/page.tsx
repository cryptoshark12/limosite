"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

declare global {
  interface Window {
    google: any;
  }
}

type DriverLocation = {
  driver_id: string;
  lat: number;
  lng: number;
  profiles: {
    name: string;
    vehicle: string;
    active: boolean;
  };
};

type Booking = {
  id: string;
  pickup_address: string;
  dropoff_address: string;
};

export default function AdminFleetPage() {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const map = useRef<any>(null);
  const markers = useRef<Record<string, any>>({});
  const infoWindows = useRef<Record<string, any>>({});

  const [drivers, setDrivers] = useState<DriverLocation[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Load Google Maps
  useEffect(() => {
    if (window.google) return;
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`;
    script.async = true;
    document.body.appendChild(script);
  }, []);

  // Init map
  useEffect(() => {
    if (!window.google || map.current) return;
    map.current = new window.google.maps.Map(mapRef.current, {
      center: { lat: 43.6532, lng: -79.3832 },
      zoom: 12,
      styles: darkMapStyle,
      disableDefaultUI: true,
    });
  }, []);

  // Load unassigned bookings
  useEffect(() => {
    fetch("/api/admin/unassigned-bookings")
      .then((res) => res.json())
      .then(setBookings);
  }, []);

  // Load + subscribe driver locations (ACTIVE ONLY)
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("driver_locations")
        .select(`
          driver_id,
          lat,
          lng,
          profiles (
            name,
            vehicle,
            active
          )
        `)
        .eq("profiles.active", true);

      setDrivers((data as DriverLocation[]) || []);
    })();

    const channel = supabase
      .channel("fleet-map")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "driver_locations" },
        async (payload) => {
          const { data } = await supabase
            .from("driver_locations")
            .select(`
              driver_id,
              lat,
              lng,
              profiles (
                name,
                vehicle,
                active
              )
            `)
            .eq("driver_id", payload.new.driver_id)
            .single();

          if (!data || data.profiles?.active === false) return;

          setDrivers((prev) => {
            const copy = [...prev];
            const idx = copy.findIndex(
              (d) => d.driver_id === data.driver_id
            );
            if (idx >= 0) copy[idx] = data as DriverLocation;
            else copy.push(data as DriverLocation);
            return copy;
          });
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  // Render markers + assign UI
  useEffect(() => {
    if (!map.current || !window.google) return;

    drivers.forEach((d) => {
      if (!markers.current[d.driver_id]) {
        markers.current[d.driver_id] = new window.google.maps.Marker({
          map: map.current,
          position: { lat: d.lat, lng: d.lng },
          icon: {
            url: "/vehicle-suv.png",
            scaledSize: new window.google.maps.Size(40, 40),
            anchor: new window.google.maps.Point(20, 20),
          },
        });

        const container = document.createElement("div");
        const select = document.createElement("select");
        const button = document.createElement("button");

        select.innerHTML = `<option value="">Assign booking</option>`;
        bookings.forEach((b) => {
          const opt = document.createElement("option");
          opt.value = b.id;
          opt.text = `${b.pickup_address} → ${b.dropoff_address}`;
          select.appendChild(opt);
        });

        button.innerText = "Assign";
        button.onclick = async () => {
          if (!select.value) return;
          await fetch("/api/admin/assign-booking", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              booking_id: select.value,
              driver_id: d.driver_id,
            }),
          });
          alert("Booking assigned");
        };

        container.innerHTML = `<b>${d.profiles.name}</b><br/>🚗 ${d.profiles.vehicle}<br/>`;
        container.appendChild(select);
        container.appendChild(document.createElement("br"));
        container.appendChild(button);

        infoWindows.current[d.driver_id] =
          new window.google.maps.InfoWindow({ content: container });

        markers.current[d.driver_id].addListener("click", () => {
          infoWindows.current[d.driver_id].open(
            map.current,
            markers.current[d.driver_id]
          );
        });
      } else {
        markers.current[d.driver_id].setPosition({
          lat: d.lat,
          lng: d.lng,
        });
      }
    });
  }, [drivers, bookings]);

  return (
    <div>
      <h1 style={{ padding: 16 }}>Fleet Map</h1>
      <div ref={mapRef} style={{ height: "600px", width: "100%" }} />
    </div>
  );
}

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1f2933" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#111827" }] },
];
