import { NextResponse } from "next/server";
import { getCartByUserId, clearCart } from "@/lib/storage";
import { appendOrder, appendBuyerLog } from "@/lib/storage";
import { getTokenFromRequest, verifyJwt } from "@/lib/auth";
import { products } from "@/data/products";
import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { createSePayPayment } from "@/lib/sepay";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const token = getTokenFromRequest(request);
  const payload = token ? verifyJwt(token) : null;
  const userId = payload?.sub ? Number(payload.sub) : null;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const buyer = body?.buyer || {};
  const paymentMethod = body?.paymentMethod || "cash"; // 'cash' or 'sepay'

  if (!buyer.name || !buyer.phone || !buyer.address) {
    return NextResponse.json({ error: "buyer.name, buyer.phone, buyer.address required" }, { status: 400 });
  }

  const items = await getCartByUserId(userId);
  if (!items || !items.length) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });

  // Validate stock and compute total
  const productsPath = path.join(process.cwd(), "data/products.js");
  const productsMod = Array.isArray(products) ? products : [];
  const insufficient = [];
  for (const it of items) {
    const product = productsMod.find((p) => p.id === Number(it.productId));
    if (!product) return NextResponse.json({ error: `Product ${it.productId} not found` }, { status: 400 });
    if ((product.stock ?? 0) < Number(it.quantity)) {
      insufficient.push({ id: product.id, name: product.name, stock: product.stock });
    }
  }
  if (insufficient.length) return NextResponse.json({ error: "Out of stock", details: insufficient }, { status: 409 });

  let total = 0;
  for (const it of items) {
    const product = productsMod.find((p) => p.id === Number(it.productId));
    product.stock -= Number(it.quantity);
    total += (product.price || 0) * Number(it.quantity);
  }

  // Persist updated products
  const file = "export const products = " + JSON.stringify(productsMod, null, 2) + ";\n";
  await fs.writeFile(productsPath, file, "utf-8");

  // Create order
  const order = await appendOrder({
    buyer,
    items: items.map((x) => ({ productId: Number(x.productId), quantity: Number(x.quantity) })),
    note: body?.note || "",
    userId,
    total,
    paymentMethod,
    paymentStatus: paymentMethod === "cash" ? "pending" : "pending",
    createdAt: new Date().toISOString(),
  });

  // award points
  if (userId && Number.isFinite(total)) {
    const pointsToAdd = Math.floor(total / 1000);
    try {
      await prisma.user.update({ where: { id: userId }, data: { points: { increment: pointsToAdd } } });
    } catch {}
  }

  await appendBuyerLog({
    email: buyer.email || "",
    name: buyer.name,
    action: "purchase",
    summary: `${items.length} item(s)`,
    createdAt: new Date().toISOString(),
  });

  // If payment via SePay, create payment and return payment URL
  let sepayResponse = null;
  if (paymentMethod === "sepay") {
    try {
      const resp = createSePayForm({ amount: total, orderId: order.id, buyer, description: body?.note || "" });
      sepayResponse = resp; // { formHtml }
    } catch (err) {
      return NextResponse.json({ error: `SePay error: ${err.message}` }, { status: 502 });
    }
  }

  // Clear cart
  try {
    await clearCart(userId);
  } catch {}

  return NextResponse.json({ order, sepay: sepayResponse });
}
