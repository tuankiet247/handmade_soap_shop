import { NextResponse } from "next/server";
import { appendOrder, getAllOrders, appendBuyerLog } from "@/lib/storage";
import { prisma } from "@/lib/prisma";
import { verifyJwt, getTokenFromRequest } from "@/lib/auth";
import { products } from "@/data/products";
import fs from "fs/promises";
import path from "path";

// GET /api/orders -> list all orders (simple view)
export async function GET() {
  const orders = await getAllOrders();
  return NextResponse.json({ count: orders.length, orders });
}

// POST /api/orders -> { buyer: {name,email,phone,address}, items: [{productId, quantity}], note? }
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const buyer = body?.buyer || {};
  const items = Array.isArray(body?.items) ? body.items : [];
  const note = body?.note || "";

  if (!buyer.name || !buyer.email || !items.length) {
    return NextResponse.json({ error: "buyer.name, buyer.email, items[] required" }, { status: 400 });
  }

  for (const it of items) {
    if (!Number.isFinite(Number(it?.productId)) || !Number.isFinite(Number(it?.quantity)) || Number(it.quantity) <= 0) {
      return NextResponse.json({ error: "Invalid item: productId and positive quantity required" }, { status: 400 });
    }
  }

  const token = getTokenFromRequest(request);
  const payload = token ? verifyJwt(token) : null;
  const userId = payload?.sub ? Number(payload.sub) : null;

  // Find product and check stock
  const productDataPath = path.join(process.cwd(), "data/products.js");
  const productsMod = Array.isArray(products) ? products : [];
  const insufficient = [];
  for (const it of items) {
    const product = productsMod.find((p) => p.id === Number(it.productId));
    if (!product) return NextResponse.json({ error: `Product ${it.productId} not found` }, { status: 400 });
    if ((product.stock ?? 0) < Number(it.quantity)) {
      insufficient.push({ id: product.id, name: product.name, stock: product.stock });
    }
  }
  if (insufficient.length) {
    return NextResponse.json({ error: "Out of stock", details: insufficient }, { status: 409 });
  }
  // Deduct stock and compute total
  let total = 0;
  for (const it of items) {
    const product = productsMod.find((p) => p.id === Number(it.productId));
    product.stock -= Number(it.quantity);
    total += (product.price || 0) * Number(it.quantity);
  }
  // Write products.js (auto format)
  const file =
    "export const products = " + JSON.stringify(productsMod, null, 2) + ";\n";
  await fs.writeFile(productDataPath, file, "utf-8");

  // Persist order to file; also award points if user logged in
  const order = await appendOrder({
    buyer,
    items: items.map((x) => ({ productId: Number(x.productId), quantity: Number(x.quantity) })),
    note,
    userId,
    total,
    createdAt: new Date().toISOString(),
  });

  if (userId && Number.isFinite(total)) {
    const pointsToAdd = Math.floor(total / 1000); // 1 point per 1,000 VND
    try {
      await prisma.user.update({ where: { id: userId }, data: { points: { increment: pointsToAdd } } });
    } catch {}
  }

  await appendBuyerLog({
    email: buyer.email,
    name: buyer.name,
    action: "purchase",
    summary: `${items.length} item(s)`,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ order }, { status: 201 });
}


