"use client";

import { useState } from "react";
import Link from "next/link";

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#05070A]/90 backdrop-blur border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* LOGO */}
        <Link href="/" className="text-xl font-light tracking-wide">
          24/7Limo <span className="text-gold">Toronto</span>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-8 text-sm">
          <Link href="/booking" className="hover:text-gold transition">
            Book
          </Link>
          <Link href="/airport-transfers" className="hover:text-gold transition">
            Airport Transfers
          </Link>
          <Link href="/faq" className="hover:text-gold transition">
            FAQ
          </Link>
          <Link href="/contact" className="hover:text-gold transition">
            Contact
          </Link>

          <Link
            href="/booking"
            className="ml-4 px-5 py-2 rounded-xl bg-gold text-black font-medium"
          >
            Get Quote
          </Link>
        </nav>

        {/* MOBILE BUTTON */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-2xl"
          aria-label="Menu"
        >
          ☰
        </button>
      </div>

      {/* MOBILE MENU */}
      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#05070A]">
          <nav className="px-6 py-6 flex flex-col gap-5 text-sm">
            <Link href="/booking" onClick={() => setOpen(false)}>
              Book
            </Link>
            <Link href="/airport-transfers" onClick={() => setOpen(false)}>
              Airport Transfers
            </Link>
            <Link href="/faq" onClick={() => setOpen(false)}>
              FAQ
            </Link>
            <Link href="/contact" onClick={() => setOpen(false)}>
              Contact
            </Link>

            <Link
              href="/booking"
              onClick={() => setOpen(false)}
              className="mt-4 text-center px-6 py-3 rounded-xl bg-gold text-black font-medium"
            >
              Get Quote
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
