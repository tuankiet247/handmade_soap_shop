import { NextResponse } from "next/server";
import { listRewards, setRewards } from "@/lib/rewards";
import { getTokenFromRequest, verifyJwt } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Seed default rewards if empty
async function ensureDefaults() {
  const current = await listRewards();
  if (!current.length) {
    await setRewards([
      { id: 1, name: "10% Off Coupon", cost: 1000 },
      { id: 2, name: "Free Mini Soap", cost: 2500 },
      { id: 3, name: "Gift Box Discount", cost: 5000 }
    ]);
  }
}

export async function GET() {
  await ensureDefaults();
  const rewards = await listRewards();
  return NextResponse.json({ rewards });
}

export async function POST(request) {
  const token = getTokenFromRequest(request);
  const payload = token ? verifyJwt(token) : null;
  if (!payload?.sub) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const rewardId = Number(body?.rewardId);
  if (!Number.isFinite(rewardId)) return NextResponse.json({ error: "rewardId required" }, { status: 400 });

  await ensureDefaults();
  const rewards = await listRewards();
  const reward = rewards.find((r) => r.id === rewardId);
  if (!reward) return NextResponse.json({ error: "Reward not found" }, { status: 404 });

  const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) }, select: { id: true, points: true } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if ((user.points || 0) < reward.cost) return NextResponse.json({ error: "Not enough points" }, { status: 400 });

  await prisma.user.update({ where: { id: user.id }, data: { points: { decrement: reward.cost } } });
  return NextResponse.json({ ok: true, reward });
}


