// src/components/booking/booking-form.tsx
"use client";

import { useState, useRef } from "react";
import ServiceSelect from "./service-select";
import VehicleSelect from "./vehicle-select";
import AddressAutocomplete from "./address-autocomplete";
import { usePricing } from "@/hooks/usePricing";
import TrustBadges from "@/components/trust-badges";
import { useEffect } from "react";



export default function BookingForm() {
  const { pricing } = usePricing();

  /* =====================
     CORE BOOKING STATE
  ===================== */
  const [service, setService] = useState<"one-way" | "round-trip">("one-way");
  const [vehicle, setVehicle] = useState("");
  const [stretchSize, setStretchSize] = useState("");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [stops, setStops] = useState<string[]>([]);
  const [fare, setFare] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);

  /* =====================
     AUTO SCROLL TARGET
  ===================== */
  const quoteRef = useRef<HTMLDivElement | null>(null);

  /* =====================
     MODAL + PAYMENT
  ===================== */
  const [showModal, setShowModal] = useState(false);
  const [paymentType, setPaymentType] = useState<"full" | "deposit" | "pay_later">("deposit");
const [paymentMethod, setPaymentMethod] = useState<"card" | "etransfer">("card");

useEffect(() => {
  if (paymentType === "pay_later") {
    setPaymentMethod("card"); // reset so Stripe/etransfer never triggers
  }
}, [paymentType]);

  const [showTransferInfo, setShowTransferInfo] = useState(false);
  // Optional flight number (airport arrivals)
  const [flightNumber, setFlightNumber] = useState("");


  /* =====================
     CUSTOMER DETAILS
  ===================== */
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [returnTime, setReturnTime] = useState("");

  /* =====================
     UI WARNINGS
  ===================== */
  const [warn, setWarn] = useState<string>("");

  /* =====================
     DERIVED VALUES
  ===================== */
  const canQuote =
    !!pickup && !!dropoff && !!vehicle && (vehicle !== "stretch" || !!stretchSize);

  const depositAmount =
    fare !== null ? Math.round(fare * pricing.depositPercent) : 0;

  const payableNow =
    paymentType === "pay_later"
      ? 0
      : paymentType === "full"
      ? fare ?? 0
      : depositAmount;

  /* =====================
     STOPS HELPERS
  ===================== */
  function addStop() {
    setStops((prev) => [...prev, ""]);
  }

  function updateStop(i: number, value: string) {
    setStops((prev) => prev.map((s, idx) => (idx === i ? value : s)));
  }

  function removeStop(i: number) {
    setStops((prev) => prev.filter((_, idx) => idx !== i));
  }

  /* =====================
     CALCULATE FARE
  ===================== */
  async function computeFare() {
    setWarn("");

    if (!canQuote) {
      setWarn("Please select pickup, dropoff, and vehicle to calculate an estimate.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/distance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pickup, stops, dropoff }),
      });

      const data = await res.json();
      const meters = data?.meters;

      setDistanceMeters(typeof meters === "number" ? meters : null);

      if (!meters || typeof meters !== "number") {
        setWarn("Unable to calculate distance. Please re-select the addresses from the suggestions.");
        setLoading(false);
        return;
      }

      const km = meters / 1000;

      let rate = pricing.perKm.sedan;
      let minimum = pricing.minimum.sedan;

      if (vehicle === "suv") {
        rate = pricing.perKm.suv;
        minimum = pricing.minimum.suv;
      }

      if (vehicle === "lux-suv") {
        rate = pricing.perKm.luxSuv;
        minimum = pricing.minimum.luxSuv;
      }

      if (vehicle === "bus") {
        rate = pricing.perKm.bus30;
        minimum = pricing.minimum.bus30;
      }

      if (vehicle === "stretch") {
        if (stretchSize === "8") {
          rate = pricing.perKm.stretch8;
          minimum = pricing.minimum.stretch8;
        } else if (stretchSize === "14") {
          rate = pricing.perKm.stretch14;
          minimum = pricing.minimum.stretch14;
        } else {
          rate = pricing.perKm.stretch22;
          minimum = pricing.minimum.stretch22;
        }
      }

      let total = Math.max(minimum, km * rate);

      if (service === "round-trip") total *= 2;

      if (stops.length > 0) {
        const stopFee =
          vehicle === "stretch" || vehicle === "bus"
            ? pricing.stopFees.premium
            : pricing.stopFees.standard;

        total += stopFee * stops.length;
      }

      setFare(Math.round(total));

      // ✅ AUTO SCROLL TO QUOTE
      setTimeout(() => {
        quoteRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);

    } catch {
      setWarn("Unable to calculate estimate right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  /* =====================
     SUBMIT + STRIPE
  ===================== */
  async function submitBooking() {
    setWarn("");

    if (!name || !phone || !email || !pickupDate || !pickupTime) {
      setWarn("Please complete all required fields.");
      return;
    }

    if (fare === null || !distanceMeters) {
      setWarn("Please calculate an estimate before booking.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          pickup,
          stops,
          dropoff,
          pickupDate,
          pickupTime,
          returnDate: service === "round-trip" ? returnDate : null,
          returnTime: service === "round-trip" ? returnTime : null,
          service,
          vehicle,
          stretchSize,
          fare,
          paymentType,
          paymentMethod,
          amountDueNow: payableNow,
          meters: distanceMeters,
          stopsCount: stops.length,
          flightNumber: flightNumber || null,
        }),
      });

      const booking = await res.json();

      if (!res.ok || !booking?.id) {
        setWarn("Booking failed. Please try again.");
        setLoading(false);
        return;
      }

      if (paymentMethod === "etransfer") {
        setShowTransferInfo(true);
        setLoading(false);
        return;
      }

      const stripeRes = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          amount: payableNow,
          email,
        }),
      });

      const stripeData = await stripeRes.json();

      if (!stripeRes.ok || !stripeData?.url) {
        setWarn("Unable to start payment. Please try again.");
        setLoading(false);
        return;
      }

      window.location.assign(stripeData.url);
    } catch {
      setWarn("Unable to start payment. Please try again.");
      setLoading(false);
    }
  }

  /* =====================
     JSX
  ===================== */
  return (
    <div className="space-y-10">
      <ServiceSelect service={service} setService={setService as any} />

      {warn && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-amber-200">
          {warn}
        </div>
      )}

      <AddressAutocomplete label="Pickup Address" onSelect={setPickup} />

      {stops.map((_, i) => (
        <div key={i} className="relative">
          <AddressAutocomplete
            label={`Stop ${i + 1}`}
            onSelect={(value) => updateStop(i, value)}
          />
          <button
            type="button"
            onClick={() => removeStop(i)}
            className="absolute top-0 right-0 text-xs text-red-400"
          >
            Remove
          </button>
        </div>
      ))}

      <button type="button" onClick={addStop} className="text-sm text-gold underline">
        + Add Stop
      </button>

      <AddressAutocomplete label="Dropoff Address" onSelect={setDropoff} />

      <VehicleSelect
        vehicle={vehicle}
        setVehicle={setVehicle}
        stretchSize={stretchSize}
        setStretchSize={setStretchSize}
      />
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
  <TrustBadges />
</div>


      <button
        type="button"
        onClick={computeFare}
        disabled={!canQuote || loading}
        className="w-full py-4 rounded-xl bg-white text-black font-medium disabled:opacity-50"
      >
        {loading ? "Calculating..." : "Calculate Fare"}
      </button>
      <p className="text-center text-xs text-gray-400 mt-3">
  Taxes included · No surge pricing · No hidden fees · Secure checkout
</p>


      {fare !== null && (
        <div ref={quoteRef} className="text-center space-y-4 scroll-mt-32">
          <p className="text-gray-400">Estimated Fare</p>
          <p className="text-4xl font-light">${fare}</p>

          <button
            type="button"
            onClick={() => {
              setWarn("");
              setShowModal(true);
            }}
            className="px-8 py-4 rounded-2xl bg-gold text-black font-medium"
          >
            Book Now
          </button>
          <p className="text-xs text-gray-500">
  No obligation · Free cancellation with notice
</p>

        </div>
      )}

      {/* Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="bg-[#05070A] border border-white/10 rounded-3xl p-6 md:p-8 max-w-xl w-full text-white relative">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4"
            >
              ✕
            </button>

            <h2 className="text-2xl font-light mb-6">Complete Your Booking</h2>

            {warn && (
              <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-amber-200">
                {warn}
              </div>
            )}

            <div className="space-y-4">
              <input
                className="w-full rounded-xl bg-black border border-white/10 px-4 py-3 outline-none focus:border-gold"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                className="w-full rounded-xl bg-black border border-white/10 px-4 py-3 outline-none focus:border-gold"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <input
                className="w-full rounded-xl bg-black border border-white/10 px-4 py-3 outline-none focus:border-gold"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
    className="w-full rounded-xl bg-black border border-white/10 px-4 py-3 outline-none focus:border-gold"
    placeholder="Arriving Flight Number (optional)"
    value={flightNumber}
    onChange={(e) => setFlightNumber(e.target.value)}
  />

              <div>
                <p className="text-sm text-gray-400 mb-2">Pickup Date &amp; Time</p>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="rounded-xl bg-black border border-white/10 px-4 py-3 outline-none focus:border-gold"
                  />
                  <input
                    type="time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="rounded-xl bg-black border border-white/10 px-4 py-3 outline-none focus:border-gold"
                  />
                </div>
              </div>

              {service === "round-trip" && (
                <div>
                  <p className="text-sm text-gray-400 mb-2">
                    Return Pickup Date &amp; Time
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="rounded-xl bg-black border border-white/10 px-4 py-3 outline-none focus:border-gold"
                    />
                    <input
                      type="time"
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="rounded-xl bg-black border border-white/10 px-4 py-3 outline-none focus:border-gold"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3">
              <label className="block">
                <input
                  type="radio"
                  checked={paymentType === "full"}
                  onChange={() => setPaymentType("full")}
                />{" "}
                Pay in full now
              </label>

              <label className="block">
                <input
                  type="radio"
                  checked={paymentType === "deposit"}
                  onChange={() => setPaymentType("deposit")}
                />{" "}
                Pay {Math.round(pricing.depositPercent * 100)}% deposit now
              </label>
              <label className="block">
                <input
                  type="radio"
                  checked={paymentType === "pay_later"}
                  onChange={() => setPaymentType("pay_later")}
                />{" "}
                Pay later (pay driver on arrival)
              </label>

              {paymentType !== "pay_later" && (
  <>
    <label className="block mt-3">
      <input
        type="radio"
        checked={paymentMethod === "card"}
        onChange={() => setPaymentMethod("card")}
      />{" "}
      Credit / Apple Pay / Google Pay
    </label>

    <label className="block">
      <input
        type="radio"
        checked={paymentMethod === "etransfer"}
        onChange={() => setPaymentMethod("etransfer")}
      />{" "}
      Interac e-Transfer
    </label>
  </>
)}

            </div>
<p className="text-xs text-gray-400 text-center mt-4">
  🔒 Payments secured by Stripe · Apple Pay & Google Pay supported
</p>

            <button
              type="button"
              onClick={submitBooking}
              disabled={loading}
              className="mt-6 w-full py-4 rounded-2xl bg-gold text-black font-medium disabled:opacity-50"
            >
              {loading
                ? "Starting payment..."
                : paymentMethod === "etransfer"
                ? "Submit Booking & Get e-Transfer Instructions"
                : "Proceed to Secure Payment"}
            </button>
          </div>
        </div>
      )}

      {/* E-transfer instructions modal */}
      {showTransferInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="bg-[#05070A] border border-white/10 rounded-3xl p-8 max-w-md text-center">
            <h3 className="text-2xl mb-4">Booking Received</h3>
            <p>Please send ${payableNow} to</p>
            <p className="font-medium mt-2">
              mnctoronto@gmail.com
              <br />
              You will receive a confirmation email upon receipt.
            </p>
            <button
              type="button"
              onClick={() => {
                setShowTransferInfo(false);
                setShowModal(false);
              }}
              className="mt-6 w-full py-3 rounded-xl bg-gold text-black"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
