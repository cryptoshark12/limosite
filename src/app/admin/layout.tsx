"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/requireAdmin";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await requireAdmin();

      if (!res.ok) {
        router.replace("/login");
        return;
      }

      setAllowed(true);
    })();
  }, [router]);

  if (!allowed) return null;

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        width: "100vw",
        overflow: "hidden",
      }}
    >
      {/* SIDEBAR */}
      <aside
        style={{
          width: 240,
          flexShrink: 0,
          background: "#0f172a",
          color: "#fff",
          padding: 20,
        }}
      >
        <h2 style={{ marginBottom: 24 }}>Admin</h2>

        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/assign-drivers">Assign Drivers</Link>
          <Link href="/admin/fleet">Fleet Map</Link>
          <Link href="/admin/drivers">Create Driver</Link>
        </nav>
      </aside>

      {/* CONTENT AREA — NO BACKGROUND, NO PADDING */}
      <main
        style={{
          flex: 1,
          minWidth: 0, // 🔥 important for maps
          height: "100vh",
          overflow: "auto",
        }}
      >
        {children}
      </main>
    </div>
  );
}
