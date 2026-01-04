"use client";

import { useEffect, useState } from "react";

type Driver = {
  id: string;
  email: string | null;
  role?: string | null;
  name: string | null;
  vehicle: string | null;
  license_plate: string | null;
  active: boolean | null;
};

export default function AdminDriversPage() {
  // ✅ your create-driver fields (kept)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [licensePlate, setLicensePlate] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ list/edit
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [editing, setEditing] = useState<Driver | null>(null);

  useEffect(() => {
    loadDrivers();
  }, []);

  async function loadDrivers() {
    setListLoading(true);
    try {
      // expects /api/admin/drivers to return drivers (profiles) with fields below
      const res = await fetch("/api/admin/drivers");
      const data = await res.json();
      setDrivers(data || []);
    } finally {
      setListLoading(false);
    }
  }

  // ✅ your create driver (kept exactly, only added refresh after success)
  async function createDriver() {
    setLoading(true);

    const res = await fetch("/api/admin/create-driver", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        name,
        vehicle,
        license_plate: licensePlate,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      alert(data.error);
    } else {
      alert("Driver created");
      setEmail("");
      setPassword("");
      setName("");
      setVehicle("");
      setLicensePlate("");

      // refresh list
      loadDrivers();
    }
  }

  async function saveEdits() {
    if (!editing?.id) return;

    const res = await fetch("/api/admin/update-driver", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        name: editing.name,
        vehicle: editing.vehicle,
        license_plate: editing.license_plate,
        active: editing.active,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    setEditing(null);
    loadDrivers();
  }

  async function toggleActive(driver: Driver) {
    const res = await fetch("/api/admin/update-driver", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: driver.id,
        active: !(driver.active ?? true),
        name: driver.name,
        vehicle: driver.vehicle,
        license_plate: driver.license_plate,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.error);
      return;
    }

    loadDrivers();
  }

  return (
    <div style={{ padding: 40, maxWidth: 900 }}>
      {/* ✅ CREATE DRIVER (YOUR ORIGINAL FORM) */}
      <div style={{ maxWidth: 420 }}>
        <h1>Create Driver</h1>

        <input
          placeholder="Driver Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <br />

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <br />

        <input
          type="password"
          placeholder="Temporary Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <br />

        <input
          placeholder="Vehicle (e.g. SUV, Escalade)"
          value={vehicle}
          onChange={(e) => setVehicle(e.target.value)}
        />
        <br />

        <input
          placeholder="License Plate"
          value={licensePlate}
          onChange={(e) => setLicensePlate(e.target.value)}
        />
        <br />

        <button onClick={createDriver} disabled={loading}>
          {loading ? "Creating..." : "Create Driver"}
        </button>
      </div>

      <hr style={{ margin: "30px 0" }} />

      {/* ✅ DRIVER LIST */}
      <h2>Drivers</h2>
      {listLoading && <p>Loading drivers…</p>}
      {!listLoading && drivers.length === 0 && <p>No drivers found.</p>}

      {!listLoading &&
        drivers.map((d) => (
          <div
            key={d.id}
            style={{
              border: "1px solid #ddd",
              padding: 12,
              marginBottom: 10,
              borderRadius: 8,
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              alignItems: "center",
            }}
          >
            <div>
              <div>
                <b>{d.name || "Unnamed Driver"}</b>{" "}
                {d.active === false ? (
                  <span style={{ color: "crimson" }}>(Disabled)</span>
                ) : (
                  <span style={{ color: "green" }}>(Active)</span>
                )}
              </div>
              <div style={{ fontSize: 13, opacity: 0.8 }}>
                {d.email || "(no email)"} • {d.vehicle || "(no vehicle)"} •{" "}
                {d.license_plate || "(no plate)"}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setEditing(d)}>Edit</button>
              <button onClick={() => toggleActive(d)}>
                {d.active === false ? "Enable" : "Disable"}
              </button>
            </div>
          </div>
        ))}

      {/* ✅ EDIT MODAL (simple inline) */}
      {editing && (
        <div
          style={{
            marginTop: 20,
            border: "1px solid #ccc",
            padding: 16,
            borderRadius: 10,
            maxWidth: 520,
          }}
        >
          <h3>Edit Driver</h3>

          <input
            placeholder="Name"
            value={editing.name || ""}
            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
          />
          <br />

          <input
            placeholder="Vehicle"
            value={editing.vehicle || ""}
            onChange={(e) =>
              setEditing({ ...editing, vehicle: e.target.value })
            }
          />
          <br />

          <input
            placeholder="License Plate"
            value={editing.license_plate || ""}
            onChange={(e) =>
              setEditing({ ...editing, license_plate: e.target.value })
            }
          />
          <br />

          <label style={{ display: "inline-flex", gap: 8, marginTop: 8 }}>
            <input
              type="checkbox"
              checked={editing.active !== false}
              onChange={(e) =>
                setEditing({ ...editing, active: e.target.checked })
              }
            />
            Active
          </label>

          <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
            <button onClick={saveEdits}>Save</button>
            <button onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
