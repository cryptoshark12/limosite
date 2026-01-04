export default function Testimonials() {
  return (
    <section className="px-6 py-20">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-light text-center mb-12">
          Trusted by Clients Across Toronto & GTA
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          <Card
            name="Sarah M."
            location="Toronto"
            text="Impeccable service. The driver was early, professional, and the vehicle was spotless. Worth every dollar."
          />
          <Card
            name="Daniel R."
            location="Mississauga"
            text="Booked an airport transfer to Pearson at 4am. Smooth, stress-free, and on time. Highly recommend."
          />
          <Card
            name="Ayesha K."
            location="Downtown Toronto"
            text="Luxury experience from start to finish. Clear pricing, no surprises, and excellent communication."
          />
        </div>

        <div className="mt-12 text-center text-sm text-gray-400">
          ★★★★★ Rated service · Professional chauffeurs · Premium vehicles
        </div>
      </div>
    </section>
  );
}

function Card({
  name,
  location,
  text,
}: {
  name: string;
  location: string;
  text: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
      <p className="text-gray-200 leading-relaxed mb-6">“{text}”</p>

      <div className="flex items-center justify-between text-sm">
        <div>
          <p className="font-medium text-white">{name}</p>
          <p className="text-gray-400">{location}</p>
        </div>

        <div className="text-gold text-lg">★★★★★</div>
      </div>
    </div>
  );
}
