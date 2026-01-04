"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function DriverDashboard() {
  const [rides, setRides] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  // Load driver + assigned rides
  useEffect(() => {
    loadRides();
  }, []);

  async function loadRides() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    setUserId(user.id);

    const { data } = await supabase
      .from("bookings")
      .select("*")
      .eq("driver_id", user.id)
      .order("created_at", { ascending: false });

    setRides(data || []);
  }

  // Accept / Reject / Status updates
  async function updateStatus(rideId: string, status: string) {
    await supabase.from("bookings").update({ status }).eq("id", rideId);
    loadRides();
  }

  // =========================
  // GLOBAL LIVE TRACKING
  // =========================
  function startTracking() {
    if (!userId || tracking) return;

    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        await fetch("/api/driver/location", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            driver_id: userId,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          }),
        });
      },
      (err) => alert("Location error: " + err.message),
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 10000,
      }
    );

    watchIdRef.current = watchId;
    setTracking(true);
  }

  function stopTracking() {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTracking(false);
  }

  // ✅ COMPLETE RIDE (ADDED)
  async function completeRide(rideId: string) {
    // Stop tracking when ride is completed
    stopTracking();

    await supabase
      .from("bookings")
      .update({ status: "completed" })
      .eq("id", rideId);

    loadRides();
  }

  // Cleanup
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h1>Driver Dashboard</h1>

      {/* 🔴 GLOBAL TRACKING CONTROLS */}
      <div style={{ marginBottom: 20 }}>
        {!tracking ? (
          <button onClick={startTracking}>▶️ Start Live Tracking</button>
        ) : (
          <button onClick={stopTracking}>⏹ Stop Live Tracking</button>
        )}
      </div>

      {rides.length === 0 && <p>No assigned rides.</p>}

      {rides.map((ride) => (
        <div
          key={ride.id}
          style={{
            border: "1px solid #ccc",
            padding: 12,
            marginBottom: 12,
          }}
        >
          <div><b>Pickup:</b> {ride.pickup_address}</div>
          <div><b>Dropoff:</b> {ride.dropoff_address}</div>
          <div><b>Status:</b> {ride.status}</div>

          {/* ACCEPT / REJECT */}
          {ride.status === "assigned" && (
            <div style={{ marginTop: 10 }}>
              <button onClick={() => updateStatus(ride.id, "accepted")}>
                ✅ Accept
              </button>{" "}
              <button onClick={() => updateStatus(ride.id, "rejected")}>
                ❌ Reject
              </button>
            </div>
          )}

          {/* MARK EN ROUTE */}
          {ride.status === "accepted" && (
            <div style={{ marginTop: 10 }}>
              <button onClick={() => updateStatus(ride.id, "en_route")}>
                🚗 Mark En Route
              </button>
            </div>
          )}

          {/* ✅ COMPLETE RIDE BUTTON (ADDED) */}
          {ride.status === "en_route" && (
            <div style={{ marginTop: 10 }}>
              <button onClick={() => completeRide(ride.id)}>
                🏁 Complete Ride
              </button>
            </div>
          )}

          {/* TRACKING LINK */}
          {ride.tracking_token && (
            <div style={{ marginTop: 8 }}>
              <b>Tracking link:</b>{" "}
              <a
                href={`/track/${ride.tracking_token}`}
                target="_blank"
                rel="noreferrer"
              >
                View customer tracking
              </a>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
