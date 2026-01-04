// src/components/booking/service-select.tsx
"use client";

export default function ServiceSelect({
  service,
  setService,
}: {
  service: "one-way" | "round-trip";
  setService: (v: "one-way" | "round-trip") => void;
}) {
  return (
    <div className="flex gap-4">
      <label className="flex items-center gap-2">
        <input
          type="radio"
          value="one-way"
          checked={service === "one-way"}
          onChange={() => setService("one-way")}
        />
        One Way
      </label>
      <label className="flex items-center gap-2">
        <input
          type="radio"
          value="round-trip"
          checked={service === "round-trip"}
          onChange={() => setService("round-trip")}
        />
        Round Trip
      </label>
    </div>
  );
}
