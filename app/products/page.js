"use client";
import { useState } from "react";
import ProductCard from "../../components/ProductCard";
import FilterBar from "../../components/FillterBar";
import { products } from "../../data/products";
import ChatbotPopup from "../../components/ChatbotPopup";
import { Menu, X } from "lucide-react";

export default function ProductsPage() {
  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const [selected, setSelected] = useState("All");
  const [showFilter, setShowFilter] = useState(false);

  const filtered =
    selected === "All"
      ? products
      : products.filter((p) => p.category === selected);

  return (
    <main className="relative min-h-screen bg-amber-50 flex flex-col lg:flex-row">
      {/* Sidebar Filter */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-40 transform transition-transform duration-300 
          ${showFilter ? "translate-x-0" : "-translate-x-full"} 
          lg:translate-x-0 lg:static lg:w-1/5 lg:rounded-none`}
      >
        <div className="p-6 h-full overflow-y-auto">
          <h2 className="text-xl font-bold text-amber-700 mb-4">Bộ Lọc</h2>
          <FilterBar
            categories={categories}
            selected={selected}
            onChange={setSelected}
            vertical
          />
        </div>
      </div>

      {/* Toggle Button (Mobile Only) */}
      <button
        onClick={() => setShowFilter(!showFilter)}
        className="lg:hidden fixed bottom-6 right-6 bg-amber-500 text-white p-4 rounded-full shadow-lg hover:bg-amber-600 transition z-50"
      >
        {showFilter ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Overlay when filter is open (for mobile UX) */}
      {showFilter && (
        <div
          onClick={() => setShowFilter(false)}
          className="fixed inset-0 bg-black bg-opacity-40 z-30 lg:hidden"
        ></div>
      )}

      {/* Main Content */}
      <div className="flex-1 px-6 py-12 lg:ml-0">
        <h1 className="text-3xl font-bold text-amber-700 text-center mb-8">
          Tất Cả Sản Phẩm 🧼
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Chatbot is already included globally in layout */}
    </main>
  );
}
