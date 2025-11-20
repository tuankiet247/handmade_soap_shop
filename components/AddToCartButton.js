"use client";
import { useState } from "react";

export default function AddToCartButton({ productId }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  async function handleAdd(e) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to add to cart");
      setMessage("Đã thêm vào giỏ hàng");
    } catch (err) {
      setMessage(err.message || "Lỗi khi thêm vào giỏ hàng");
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  }

  return (
    <div>
      <button
        onClick={handleAdd}
        disabled={loading}
        className="bg-amber-500 text-white px-6 py-3 rounded-full hover:bg-amber-600 transition disabled:opacity-60"
      >
        {loading ? "Đang thêm..." : "Thêm Vào Giỏ Hàng"}
      </button>
      {message ? <div className="mt-2 text-sm text-gray-700">{message}</div> : null}
    </div>
  );
}
