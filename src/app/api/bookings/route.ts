// src/app/api/bookings/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/* =====================
   SUPABASE
===================== */
if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
}
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY");
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

/* =====================
   NODEMAILER (NO TS TYPES)
===================== */
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/* =====================
   POST
===================== */
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      name,
      phone,
      email,
      pickup,
      stops = [],
      dropoff,
      pickupDate,
      pickupTime,
      returnDate = null,
      returnTime = null,
      service,
      vehicle,
      stretchSize = null,
      fare,
      paymentType,
      paymentMethod,
      amountDueNow,
    } = body;

    /* =====================
       VALIDATION (HARD FAIL)
    ===================== */
    if (
      !name ||
      !phone ||
      !email ||
      !pickup ||
      !dropoff ||
      !pickupDate ||
      !pickupTime ||
      !vehicle ||
      !fare
    ) {
      console.error("❌ Missing required booking fields", body);
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    /* =====================
       INSERT BOOKING
    ===================== */
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        name,
        phone,
        email,
        pickup,
        stops,
        dropoff,
        pickup_date: pickupDate,
        pickup_time: pickupTime,
        return_date: returnDate,
        return_time: returnTime,
        service,
        vehicle,
        stretch_size: stretchSize,
        fare,
        payment_type: paymentType,
        payment_method: paymentMethod,
        amount_due_now: amountDueNow,
        status: "new",
        flightNumber: flightNumber || null,
      })
      .select()
      .single();

    if (error || !data) {
      console.error("❌ Supabase insert failed:", error);
      return NextResponse.json(
        { error: "Database insert failed" },
        { status: 500 }
      );
    }

    /* =====================
       EMAILS (NON-BLOCKING)
    ===================== */
    try {
      // ADMIN EMAIL
      await transporter.sendMail({
        from: `"Midnight Chauffeur" <${process.env.SMTP_FROM}>`,
        to: process.env.ADMIN_EMAIL,
        subject: "🚘 New Booking Received",
        html: `
          <h2>New Booking</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Phone:</strong> ${phone}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Pickup:</strong> ${pickup}</p>
          <p><strong>Dropoff:</strong> ${dropoff}</p>
          <p><strong>Date:</strong> ${pickupDate} @ ${pickupTime}</p>
          <p><strong>Vehicle:</strong> ${vehicle}</p>
          <p><strong>Fare:</strong> $${fare}</p>
          <p><strong>Payment:</strong> ${paymentType} / ${paymentMethod}</p>
        `,
      });

      // CUSTOMER EMAIL
      await transporter.sendMail({
        from: `"Midnight Chauffeur" <${process.env.SMTP_FROM}>`,
        to: email,
        subject: "✅ Booking Request Received",
        html: `
          <h2>Thank you for your booking</h2>
          <p>Hi ${name},</p>
          <p>Your booking request has been received.</p>
          <p><strong>Pickup:</strong> ${pickup}</p>
          <p><strong>Dropoff:</strong> ${dropoff}</p>
          <p><strong>Date:</strong> ${pickupDate} @ ${pickupTime}</p>
          <p><strong>Estimated Fare:</strong> $${fare}</p>
          <p>If you chose Interac ETransfer, please transfer the amount to mnlimoservices@gmail.com   We will contact you shortly to confirm.</p>
          <br />
          <p>— Midnight Chauffeur</p>
        `,
      });
    } catch (mailErr) {
      // ❗ DO NOT FAIL BOOKING IF EMAIL FAILS
      console.error("⚠️ Email failed:", mailErr);
    }

    /* =====================
       SUCCESS
    ===================== */
    return NextResponse.json({ id: data.id });
  } catch (err) {
    console.error("❌ Booking API fatal error:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
