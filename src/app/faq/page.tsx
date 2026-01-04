export default function FAQPage() {
  return (
    <main className="min-h-screen bg-midnight text-white px-6 py-20">
      <div className="max-w-5xl mx-auto space-y-16">

        {/* HEADER */}
        <section className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-light">
            Frequently Asked Questions
          </h1>
          <p className="text-gray-300 max-w-3xl mx-auto">
            Everything you need to know about booking with 24/7 Limo Toronto.
          </p>
        </section>

        {/* FAQ LIST */}
        <section className="space-y-6">
          <FAQ
            q="How do airport pickups work?"
            a="We track your flight in real time. Your chauffeur adjusts for delays or early arrivals and will be waiting when you land. No extra charge for reasonable delays."
          />

          <FAQ
            q="Do you offer flat pricing to the airport?"
            a="Yes. All airport transfers are quoted upfront with transparent pricing. No surge pricing and no surprises."
          />

          <FAQ
            q="Which airports do you serve?"
            a="We provide transfers to and from Toronto Pearson International Airport (YYZ) and Billy Bishop Toronto City Airport (YTZ)."
          />

          <FAQ
            q="What vehicles are available?"
            a="Our fleet includes luxury sedans, SUVs, luxury SUVs, stretch limousines, and limo buses. Vehicle availability depends on your group size and service type."
          />

          <FAQ
            q="Can I make multiple stops?"
            a="Yes. Multiple stops are supported during booking. Additional stop fees may apply depending on the vehicle selected."
          />

          <FAQ
            q="How far in advance should I book?"
            a="We recommend booking as early as possible, especially for airport pickups, late-night service, or special events. Same-day bookings are subject to availability."
          />

          <FAQ
            q="Do you operate 24/7?"
            a="Yes. 24/7 Limo Toronto operates 24 hours a day, 7 days a week, including holidays."
          />

          <FAQ
            q="What payment methods do you accept?"
            a="We accept cash,credit cards, Apple Pay, Google Pay, and Interac e-Transfer. You can pay in full or place a deposit depending on your booking."
          />

          <FAQ
            q="Is a deposit required?"
            a="For most bookings, a deposit is NOT required to secure your reservation. If deposit is required, the remaining balance is payable at the start of service. Cash, E-Transfer and credit card payments are accepted."
          />

          <FAQ
            q="Can I cancel or modify my booking?"
            a="Yes. Please contact us as soon as possible if you need to modify or cancel your booking. Cancellation policies vary based on service type and notice period."
          />

          <FAQ
            q="What areas do you serve?"
            a="We serve Toronto and the Greater Toronto Area (GTA), including Mississauga, Brampton, Vaughan, Markham, Richmond Hill, Oakville, and surrounding areas."
          />
        </section>

        {/* CTA */}
        <section className="text-center pt-10 space-y-4">
          <p className="text-gray-300">
            Still have questions?
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="/booking"
              className="px-8 py-4 rounded-2xl bg-gold text-black font-medium"
            >
              Get Instant Quote
            </a>
            <a
              href="tel:+14372635595"
              className="px-8 py-4 rounded-2xl border border-white/20"
            >
              Call +1 437-263-5595
            </a>
          </div>
        </section>

      </div>
    </main>
  );
}

/* =====================
   FAQ ITEM
===================== */
function FAQ({
  q,
  a,
}: {
  q: string;
  a: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
      <h3 className="text-lg font-medium mb-2">{q}</h3>
      <p className="text-gray-300 leading-relaxed">{a}</p>
    </div>
  );
}
