export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#05070A] text-white px-6 py-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-light mb-8">Contact Us</h1>

        <div className="space-y-6 text-lg">
          <div>
            <p className="text-gray-400">Phone</p>
            <p className="text-xl font-medium">
              <a href="tel:+14372635595" className="text-gold underline">
                +1 (437) 263-5595
              </a>
            </p>
          </div>

          <div>
            <p className="text-gray-400">Email</p>
            <p className="text-xl font-medium">
              <a
                href="mailto:mnctoronto@gmail.com"
                className="text-gold underline"
              >
                mnctoronto@gmail.com
              </a>
            </p>
          </div>

          <div>
            <p className="text-gray-400">Hours</p>
            <p className="text-xl font-medium">24 / 7</p>
          </div>

          <div>
            <p className="text-gray-400">Address</p>
            <p className="text-xl font-medium">
              302 Bay St.<br />
              Toronto, ON M5H 0B6<br />
              Unit 211
            </p>
          </div>
        </div>

        <div className="mt-12">
          <a
            href="/"
            className="inline-block px-6 py-3 rounded-xl bg-gold text-black font-medium"
          >
            Back to Home
          </a>
        </div>
      </div>
    </main>
  );
}
