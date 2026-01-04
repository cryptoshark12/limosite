import Hero from "@/components/hero";
import FleetSection from "@/components/fleet-section";
import BookingCTA from "@/components/booking-cta";
import TrustBadges from "@/components/trust-badges";
import Testimonials from "@/components/testimonials";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-midnight text-white relative">
      {/* GOLD GLOW BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-[900px] h-[900px] rounded-full bg-gold/10 blur-[180px]" />
      </div>

      <div className="relative z-10">
        {/* EXISTING SECTIONS — UNCHANGED */}
        <Hero />

        <section className="px-6 mt-10">
          <div className="max-w-6xl mx-auto">
            <TrustBadges />
          </div>
        </section>

        <FleetSection />
        <Testimonials />
        <BookingCTA />

        {/* 🔽 FAQ CTA SECTION (ADDED — NOTHING REMOVED) */}
        <section className="px-6 py-20 border-t border-white/10">
          <div className="max-w-5xl mx-auto text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-light">
              Frequently Asked Questions
            </h2>

            <p className="text-gray-400 max-w-2xl mx-auto">
              Learn more about airport transfers, pricing, vehicles, deposits,
              cancellations, and how Midnight Chauffeur works.
            </p>

            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <a
                href="/faq"
                className="px-8 py-4 rounded-2xl bg-gold text-black font-medium"
              >
                View FAQs
              </a>

              <a
                href="/booking"
                className="px-8 py-4 rounded-2xl border border-white/20 hover:border-white/40 transition"
              >
                Get Instant Quote
              </a>
            </div>
          </div>
        </section>

        {/* 🔽 CONTACT SECTION (UNCHANGED) */}
        <section className="px-6 py-20 border-t border-white/10">
          <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-4xl font-light mb-6">Contact Us</h2>

            <p className="text-gray-400 mb-10">
              Available 24/7 for bookings, inquiries, and custom requests.
            </p>

            <div className="grid md:grid-cols-3 gap-8 text-lg">
              {/* PHONE */}
              <div>
                <p className="text-gray-400 mb-1">Phone</p>
                <a
                  href="tel:+14372635595"
                  className="text-gold font-medium underline"
                >
                  +1 (437) 263-5595
                </a>
              </div>

              {/* EMAIL */}
              <div>
                <p className="text-gray-400 mb-1">Email</p>
                <a
                  href="mailto:mnctoronto@gmail.com"
                  className="text-gold font-medium underline"
                >
                  mnctoronto@gmail.com
                </a>
              </div>

              {/* ADDRESS */}
              <div>
                <p className="text-gray-400 mb-1">Address</p>
                <p>
                  302 Bay St.
                  <br />
                  Toronto, ON M5H 0B6
                  <br />
                  Unit 211
                </p>
              </div>
            </div>

            {/* CONTACT PAGE BUTTON */}
            <div className="mt-12">
              <a
                href="/contact"
                className="inline-block px-8 py-4 rounded-2xl bg-gold text-black font-medium"
              >
                Go to Contact Page
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
