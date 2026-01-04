"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function BulkSchedule() {
  const [rides, setRides] = useState([
    { pickup: "", dropoff: "", time: "" },
  ]);

  function addRide() {
    setRides([...rides, { pickup: "", dropoff: "", time: "" }]);
  }

  async function submit() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const inserts = rides.map((r) => ({
      pickup_address: r.pickup,
      dropoff_address: r.dropoff,
      pickup_time: r.time || null,
      user_id: user.id,
      status: "pending",
      tracking_token: crypto.randomUUID(),
    }));

    await supabase.from("bookings").insert(inserts);

    alert("Rides scheduled");
    setRides([{ pickup: "", dropoff: "", time: "" }]);
  }

  return (
    <div style={{ padding: 40 }}>
      <h1>Schedule Multiple Rides</h1>

      {rides.map((r, i) => (
        <div key={i} style={{ marginBottom: 20 }}>
          <input
            placeholder="Pickup"
            value={r.pickup}
            onChange={(e) => {
              const copy = [...rides];
              copy[i].pickup = e.target.value;
              setRides(copy);
            }}
          />
          <br />
          <input
            placeholder="Dropoff"
            value={r.dropoff}
            onChange={(e) => {
              const copy = [...rides];
              copy[i].dropoff = e.target.value;
              setRides(copy);
            }}
          />
          <br />
          <input
            type="datetime-local"
            value={r.time}
            onChange={(e) => {
              const copy = [...rides];
              copy[i].time = e.target.value;
              setRides(copy);
            }}
          />
        </div>
      ))}

      <button onClick={addRide}>Add another ride</button>
      <br /><br />
      <button onClick={submit}>Submit</button>
    </div>
  );
}
