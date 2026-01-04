"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { requireDriver } from "@/lib/requireDriver";

export default function DriverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await requireDriver();

      if (!res.ok) {
        router.replace("/login");
        return;
      }

      setAllowed(true);
    })();
  }, [router]);

  if (!allowed) return null;

  return <>{children}</>;
}
