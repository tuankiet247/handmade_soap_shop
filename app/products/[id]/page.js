import { products } from "../../../data/products";
import ChatbotPopup from "../../../components/ChatbotPopup";
import AddToCartButton from "../../../components/AddToCartButton";
import Link from "next/link";

export default async function ProductDetail({ params }) {
  const { id } = await params;
  const product = products.find((p) => p.id === parseInt(id));

  if (!product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-amber-700">
          Product not found 😢
        </h2>
        <Link
          href="/products"
          className="mt-4 inline-block bg-amber-500 text-white px-4 py-2 rounded-lg"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-amber-50 px-8 py-16">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-lg grid md:grid-cols-2 gap-8">
        <img
          src={product.image}
          alt={product.name}
          className="rounded-xl w-full object-cover"
        />
        <div>
          <h1 className="text-3xl font-semibold text-amber-700 mb-3">
            {product.name}
          </h1>
          <p className="text-gray-600 mb-4">{product.description}</p>
          <span className="text-2xl font-bold text-amber-600 mb-6 block">
            {product.price}₫
          </span>
          <AddToCartButton productId={product.id} />
        </div>
      </div>

      <ChatbotPopup />
    </main>
  );
}
