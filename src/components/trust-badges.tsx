export default function TrustBadges() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-sm text-gray-300">
      <Badge text="Licensed & Insured" />
      <Badge text="Professional Chauffeurs" />
      <Badge text="24/7 Availability" />
      <Badge text="Serving GTA & Airports" />
      <Badge text="Fixed Pricing" />
      <Badge text="Secure Payments" />
    </div>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <span className="text-gold">✓</span>
      <span>{text}</span>
    </div>
  );
}
