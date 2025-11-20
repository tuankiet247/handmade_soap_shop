import { NextResponse } from "next/server";
import { getAllOrders } from "@/lib/storage";
import { getTokenFromRequest, verifyJwt } from "@/lib/auth";

export async function GET(request) {
  const token = getTokenFromRequest(request);
  const payload = token ? verifyJwt(token) : null;
  if (!payload?.sub) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const orders = await getAllOrders();
  const mine = orders.filter((o) => Number(o.userId) === Number(payload.sub));
  return NextResponse.json({ count: mine.length, orders: mine });
}


