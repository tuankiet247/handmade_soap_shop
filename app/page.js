import Link from "next/link";
import ProductCard from "../components/ProductCard"; // tương đối đến components
import { products } from "../data/products";          // tương đối đến data
import ChatbotPopup from "../components/ChatbotPopup"; // tương đối đến components
export default function HomePage() {
  const featured = products.slice(0, 3);

  return (
  <main className="min-h-screen bg-amber-50">
      <section
          className="relative text-center py-16 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/background/background.png')" }}
        >
          <div className="absolute inset-0 bg-amber-100/70"></div>
          <div className="relative z-10">
            <h1 className="text-4xl font-bold text-amber-700 mb-4">
              Natural Organic Handmade Soap 🌿
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We craft eco-friendly soaps using organic ingredients — gentle on your
              skin and kind to the planet.
            </p>
            <Link
              href="/products"
              className="inline-block mt-6 bg-amber-500 text-white px-6 py-3 rounded-full hover:bg-amber-600 transition"
            >
              Khám Phá Sản Phẩm
            </Link>
          </div>
        </section>


      <section className="px-8 py-12">
        <h2 className="text-2xl font-semibold text-center text-amber-700 mb-8">
          Sản Phẩm Đặc Trưng
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <ChatbotPopup />
    </main>
  );
}
