export const runtime = "nodejs";

import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16",
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      bookingId,
      amount,      // amount user should pay NOW
      email,
    } = body;

    if (!bookingId || !amount || !email) {
      return NextResponse.json(
        { error: "Missing required payment data" },
        { status: 400 }
      );
    }

    // Create Stripe Checkout session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: "cad",
            product_data: {
              name: "Midnight Chauffeur Booking",
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/booking/success?booking=${bookingId}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/booking/cancelled`,
      metadata: {
        bookingId,
      },
    });

    // Optional: mark booking as payment-started
    await supabase
      .from("bookings")
      .update({ status: "payment_pending" })
      .eq("id", bookingId);

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error("❌ Stripe checkout error:", err);
    return NextResponse.json(
      { error: err.message ?? "Stripe error" },
      { status: 500 }
    );
  }
}
