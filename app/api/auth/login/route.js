import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword, signJwt } from "@/lib/auth";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!email || !password) {
    return NextResponse.json({ error: "email and password required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const ok = await comparePassword(password, user.password);
  if (!ok) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const token = signJwt({ sub: user.id, email: user.email, name: user.name });

  const res = NextResponse.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  // Optional cookie for convenience
  res.cookies.set({ name: "token", value: token, httpOnly: true, sameSite: "lax", path: "/" });
  return res;
}


