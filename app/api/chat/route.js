import { NextResponse } from "next/server";

// Proxy to Python FastAPI service to avoid CORS from the browser
const PYTHON_URL = process.env.PYTHON_API_URL || "http://127.0.0.1:8000";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const message = String(body?.message ?? "").trim();
  const userId = body?.userId ?? null;
  if (!message) {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }

  try {
    const res = await fetch(`${PYTHON_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, user_id: userId }),
      // Increase timeout to 20s to avoid premature client aborts
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `Chat service error: ${text}` }, { status: 502 });
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: "Chat service unavailable" }, { status: 502 });
  }
}


