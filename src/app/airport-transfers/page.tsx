import BookingCTA from "@/components/booking-cta";

export default function AirportTransfersPage() {
  return (
    <main className="min-h-screen bg-midnight text-white px-6 py-20">
      <div className="max-w-6xl mx-auto space-y-20">

        {/* HERO */}
        <section className="text-center space-y-6">
          <h1 className="text-4xl md:text-5xl font-light">
            Toronto Airport Chauffeur Service
          </h1>
          <p className="text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Reliable, luxury airport transfers to and from{" "}
            <strong>Pearson (YYZ)</strong> and{" "}
            <strong>Billy Bishop (YTZ)</strong>.  
            Flat pricing. Professional chauffeurs. 24/7 availability.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mt-6">
            <a
              href="/booking"
              className="px-8 py-4 rounded-2xl bg-gold text-black font-medium"
            >
              Get Instant Quote
            </a>

            <a
              href="/faq"
              className="px-8 py-4 rounded-2xl border border-gold/40 text-gold hover:bg-gold/10 transition"
            >
              View FAQ
            </a>

            <a
              href="tel:+14372635595"
              className="px-8 py-4 rounded-2xl border border-white/20"
            >
              Call +1 437-263-5595
            </a>
          </div>
        </section>

        {/* AIRPORTS */}
        <section className="grid md:grid-cols-2 gap-10">
          <AirportCard
            title="Toronto Pearson International Airport (YYZ)"
            bullets={[
              "Terminal 1 & Terminal 3 pickups",
              "Real-time flight tracking",
              "Meet & greet available",
              "Early morning & late-night service",
            ]}
          />

          <AirportCard
            title="Billy Bishop Toronto City Airport (YTZ)"
            bullets={[
              "Downtown Toronto convenience",
              "Island airport transfers",
              "Business & executive travel",
              "Fast curbside pickups",
            ]}
          />
        </section>

        {/* WHY US */}
        <section className="space-y-8">
          <h2 className="text-3xl font-light text-center">
            Why Choose 24/7 Limo Toronto
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            <Feature
              title="Always On Time"
              text="We track your flight and adjust automatically for delays or early arrivals."
            />
            <Feature
              title="Luxury Fleet"
              text="Late-model sedans, SUVs, stretch limos, and limo buses — immaculately maintained."
            />
            <Feature
              title="Transparent Pricing"
              text="No surge pricing. No surprises. Know your cost before you book."
            />
          </div>
        </section>

        {/* SERVICE AREAS */}
        <section className="space-y-6">
          <h2 className="text-3xl font-light text-center">
            Service Areas
          </h2>

          <p className="text-gray-300 text-center max-w-4xl mx-auto">
            We provide airport transfers across Toronto and the GTA including:
          </p>

          <div className="flex flex-wrap justify-center gap-3 text-sm">
            {[
              "Downtown Toronto",
              "Mississauga",
              "Brampton",
              "Vaughan",
              "Richmond Hill",
              "Markham",
              "Oakville",
              "Scarborough",
              "North York",
            ].map((area) => (
              <span
                key={area}
                className="px-4 py-2 rounded-full border border-white/10 bg-white/[0.03]"
              >
                {area}
              </span>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="pt-10">
          <BookingCTA />
        </section>

      </div>
    </main>
  );
}

/* =====================
   COMPONENTS
===================== */

function AirportCard({
  title,
  bullets,
}: {
  title: string;
  bullets: string[];
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
      <h3 className="text-xl font-medium mb-4">{title}</h3>
      <ul className="space-y-2 text-gray-300">
        {bullets.map((b) => (
          <li key={b}>• {b}</li>
        ))}
      </ul>
    </div>
  );
}

function Feature({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
      <h3 className="text-lg font-medium mb-2">{title}</h3>
      <p className="text-gray-300 leading-relaxed">{text}</p>
    </div>
  );
}
