import ChatbotPopup from "../../components/ChatbotPopup";


export default function AboutPage() {
  return (
    <main className="min-h-screen bg-amber-50 px-6 py-12">
      <section className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-amber-700 mb-6 text-center">
          About Our Handmade Soap Brand 🌿
        </h1>

        <p className="text-gray-700 mb-4">
          Our mission is to bring nature closer to your daily skincare routine.
          Each bar of soap is handcrafted using organic ingredients, ensuring
          both safety and sustainability.
        </p>

        <p className="text-gray-700 mb-4">
          We also value our customers’ trust. You can scan the QR code on every
          package to see the product’s origin, COA certificate, and expiry date.
        </p>

        <p className="text-gray-700 mb-4">
          Join our <span className="font-semibold">Loyalty Program</span> to
          earn points with every purchase and redeem them for discounts or
          gifts. Together, we can make skincare more sustainable 🌱.
        </p>

        <p className="text-center text-amber-600 font-semibold mt-6">
          “Clean skin, clean planet.”
        </p>
      </section>

      <ChatbotPopup />
    </main>
  );
}
