import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;

  if (key !== process.env.ADMIN_SECRET) {
    notFound();
  }

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#05070A] text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-light mb-8">Bookings</h1>

        {!bookings || bookings.length === 0 ? (
          <p className="text-gray-400">No bookings yet.</p>
        ) : (
          <div className="space-y-6">
            {bookings.map((b: any) => (
              <div
                key={b.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <div className="flex justify-between mb-2">
                  <h3 className="font-medium">{b.name}</h3>
                  <span className="text-xs uppercase text-gray-400">
                    {b.status ?? "new"}
                  </span>
                </div>

                <p className="text-sm text-gray-300">{b.phone}</p>
                <p className="text-sm text-gray-300">{b.email}</p>

                <div className="mt-3 text-sm text-gray-400">
                  <p><strong>Pickup:</strong> {b.pickup}</p>
                  <p><strong>Dropoff:</strong> {b.dropoff}</p>
                  <p><strong>Fare:</strong> ${b.fare}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
