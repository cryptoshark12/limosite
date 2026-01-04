"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Booking = {
  id: string;
  pickup_address: string;
  dropoff_address: string;
  driver_id: string | null;
};

type Driver = {
  id: string;
  email: string;
};

export default function AssignDriversPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    const { data: bookingsData } = await supabase
      .from("bookings")
      .select("id, pickup_address, dropoff_address, driver_id")
      .order("created_at", { ascending: false });

      const { data: driversData } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("role", "driver");

    setBookings(bookingsData || []);
    setDrivers(driversData || []);
    setLoading(false);
  }

  async function assignDriver(bookingId: string, driverId: string) {
    await supabase
  .from("bookings")
  .update({
    driver_id: driverId,
    status: "assigned",
  })
  .eq("id", bookingId);

    loadData();
  }

  if (loading) return <p style={{ padding: 40 }}>Loading…</p>;

  return (
    <div style={{ padding: 40 }}>
      <h1>Assign Drivers</h1>

      {bookings.map((b) => (
        <div
          key={b.id}
          style={{
            border: "1px solid #ccc",
            padding: 12,
            marginBottom: 12,
          }}
        >
          <div><b>Pickup:</b> {b.pickup_address}</div>
          <div><b>Dropoff:</b> {b.dropoff_address}</div>

          <select
            value={b.driver_id || ""}
            onChange={(e) => assignDriver(b.id, e.target.value)}
          >
            <option value="">— Unassigned —</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.email}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
