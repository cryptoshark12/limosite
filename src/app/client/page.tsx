"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function ClientDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data } = await supabase
        .from("bookings")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      setBookings(data || []);
    })();
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h1>My Rides</h1>

      {bookings.length === 0 && <p>No bookings yet.</p>}

      {bookings.map((b) => (
        <div
          key={b.id}
          style={{
            border: "1px solid #ccc",
            padding: 12,
            marginBottom: 10,
          }}
        >
          <div><b>Pickup:</b> {b.pickup_address}</div>
          <div><b>Dropoff:</b> {b.dropoff_address}</div>
          <div><b>Status:</b> {b.status}</div>
        </div>
      ))}
    </div>
  );
}
