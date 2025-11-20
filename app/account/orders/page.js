"use client";
import { useEffect, useState } from "react";

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/orders/mine", { cache: "no-store" });
        const data = await res.json();
        if (res.ok) setOrders(data.orders || []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-amber-700 mb-4">My Orders</h1>
      {loading ? (
        <p>Loading...</p>
      ) : orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="bg-white rounded-xl p-4 shadow">
              <div className="flex justify-between text-sm text-gray-600">
                <span>#{o.id}</span>
                <span>{new Date(o.createdAt).toLocaleString()}</span>
              </div>
              <div className="mt-2 text-sm">
                <p className="font-medium">Items:</p>
                <ul className="list-disc ml-6">
                  {o.items.map((it, idx) => (
                    <li key={idx}>Product {it.productId} × {it.quantity}</li>
                  ))}
                </ul>
                {Number.isFinite(o.total) && (
                  <p className="mt-2 font-semibold text-amber-700">Total: {new Intl.NumberFormat("vi-VN").format(o.total)}₫</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


