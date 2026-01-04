import "./globals.css";
import Header from "@/components/header";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`}
          async
        />
      </head>

      <body className="bg-[#05070A] text-white">
        {/* GLOBAL NAVIGATION */}
        <Header />

        {/* OFFSET FOR FIXED HEADER */}
        <div className="pt-16">
          {children}
        </div>
      </body>
    </html>
  );
}
