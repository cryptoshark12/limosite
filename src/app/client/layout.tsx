"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { requireClient } from "@/lib/requireClient";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await requireClient();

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
