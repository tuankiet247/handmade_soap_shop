import { NextResponse } from "next/server";
import { getCartByUserId, upsertCartItem, removeCartItem } from "@/lib/storage";
import { getTokenFromRequest, verifyJwt } from "@/lib/auth";
import { products } from "@/data/products";

// GET /api/cart -> list cart for current user (requires auth)
export async function GET(request) {
  const token = getTokenFromRequest(request);
  const payload = token ? verifyJwt(token) : null;
  const userId = payload?.sub ? Number(payload.sub) : null;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await getCartByUserId(userId);
  // enrich items with product data
  const enriched = items.map((it) => {
    const p = products.find((x) => x.id === Number(it.productId));
    return { ...it, product: p || null };
  });
  return NextResponse.json({ items: enriched });
}

// POST /api/cart -> { productId, quantity }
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

  const productId = Number(body?.productId);
  const quantity = Number(body?.quantity) || 1;
  if (!Number.isFinite(productId) || productId <= 0 || quantity <= 0) {
    return NextResponse.json({ error: "productId and positive quantity required" }, { status: 400 });
  }

  const product = products.find((p) => p.id === productId);
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  const items = await upsertCartItem(userId, { productId, quantity });
  return NextResponse.json({ items });
}

// DELETE /api/cart -> { productId }
export async function DELETE(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {}
  const token = getTokenFromRequest(request);
  const payload = token ? verifyJwt(token) : null;
  const userId = payload?.sub ? Number(payload.sub) : null;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const productId = Number(body?.productId);
  if (!Number.isFinite(productId)) return NextResponse.json({ error: "productId required" }, { status: 400 });

  const items = await removeCartItem(userId, productId);
  return NextResponse.json({ items });
}
