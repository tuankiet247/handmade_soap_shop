"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function CartClient() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buyer, setBuyer] = useState({ name: "", phone: "", address: "", email: "" });
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [message, setMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCart();
  }, []);

  async function fetchCart() {
    setLoading(true);
    try {
      const res = await fetch("/api/cart", { credentials: "same-origin" });
      if (!res.ok) {
        const d = await res.json();
        setMessage(d?.error || "Cannot load cart");
        setItems([]);
        return;
      }
      const d = await res.json();
      setItems(d.items || []);
    } catch (err) {
      setMessage(err.message || "Error loading cart");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  function totalAmount() {
    return items.reduce((s, it) => s + ((it.product?.price || 0) * (it.quantity || 0)), 0);
  }

  async function handleCheckout(e) {
    e.preventDefault();
    setMessage(null);
    if (!buyer.name || !buyer.phone || !buyer.address) {
      setMessage("Vui lòng điền tên, số điện thoại và địa chỉ");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/cart/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ buyer, paymentMethod }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d?.error || "Checkout failed");
      if (d.sepay && d.sepay.paymentUrl) {
        // redirect to SePay payment page
        window.location.href = d.sepay.paymentUrl;
        return;
      }
      if (d.sepay && d.sepay.formHtml) {
        // open a new window and write the form HTML (auto-submitting)
        const w = window.open('', '_blank');
        if (w) {
          w.document.open();
          w.document.write(d.sepay.formHtml);
          w.document.close();
        } else {
          setMessage('Vui lòng cho phép mở cửa sổ mới để tiếp tục thanh toán');
        }
        return;
      }
      setMessage("Thanh toán thành công. Đơn hàng đã được tạo.");
      // optionally redirect to orders
      setTimeout(() => (window.location.href = "/account/orders"), 1500);
    } catch (err) {
      setMessage(err.message || "Lỗi khi thanh toán");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div>Đang tải giỏ hàng...</div>;

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-semibold mb-4">Giỏ Hàng</h2>
      {items.length === 0 ? (
        <div>
          Giỏ hàng trống. <Link href="/products">Mua sắm ngay</Link>
        </div>
      ) : (
        <div>
          <ul>
            {items.map((it) => (
              <li key={it.productId} className="flex items-center gap-4 py-3 border-b">
                <img src={it.product?.image} alt={it.product?.name} className="w-16 h-16 object-cover rounded" />
                <div className="flex-1">
                  <div className="font-semibold">{it.product?.name}</div>
                  <div className="text-sm text-gray-600">{it.quantity} x {it.product?.price}₫</div>
                </div>
                <div className="font-bold">{(it.product?.price || 0) * (it.quantity || 0)}₫</div>
              </li>
            ))}
          </ul>

          <div className="mt-4 text-right text-xl font-bold">Tổng: {totalAmount()}₫</div>

          <form onSubmit={handleCheckout} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium">Tên người nhận</label>
              <input value={buyer.name} onChange={(e) => setBuyer({ ...buyer, name: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium">Số điện thoại</label>
              <input value={buyer.phone} onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium">Địa chỉ nhận hàng</label>
              <textarea value={buyer.address} onChange={(e) => setBuyer({ ...buyer, address: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium">Email (tùy chọn)</label>
              <input value={buyer.email} onChange={(e) => setBuyer({ ...buyer, email: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>

            <div>
              <div className="font-medium mb-2">Phương thức thanh toán</div>
              <label className="inline-flex items-center mr-4"><input type="radio" name="pm" checked={paymentMethod === "cash"} onChange={() => setPaymentMethod("cash")} /> <span className="ml-2">Tiền mặt</span></label>
              <label className="inline-flex items-center"><input type="radio" name="pm" checked={paymentMethod === "sepay"} onChange={() => setPaymentMethod("sepay")} /> <span className="ml-2">Chuyển khoản (SePay)</span></label>
            </div>

            <div>
              <button disabled={submitting} className="bg-amber-600 text-white px-4 py-2 rounded">
                {submitting ? "Đang xử lý..." : "Thanh toán"}
              </button>
            </div>
          </form>

          {message ? <div className="mt-4 text-sm text-red-600">{message}</div> : null}
        </div>
      )}
    </div>
  );
}
