// src/components/booking/address-autocomplete.tsx
"use client";

import { useEffect, useRef } from "react";

// Tell TypeScript about the google namespace on window
declare global {
  interface Window {
    google: any;
  }
}

export default function AddressAutocomplete({
  label,
  onSelect,
}: {
  label: string;
  onSelect: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !window.google ||
      !window.google.maps?.places ||
      !inputRef.current
    ) {
      return;
    }

    const autocomplete = new window.google.maps.places.Autocomplete(
      inputRef.current,
      {
        types: ["geocode"],
        componentRestrictions: { country: ["ca"] }, // bias suggestions to Canada
      }
    );

    autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (place.formatted_address) {
        onSelect(place.formatted_address);
      }
    });
  }, [onSelect]);

  return (
    <div className="space-y-2">
      <label className="block text-sm text-gray-400">{label}</label>
      <input
        ref={inputRef}
        type="text"
        placeholder={label}
        className="w-full rounded-xl bg-black border border-white/10 px-4 py-3 outline-none focus:border-gold"
      />
    </div>
  );
}
