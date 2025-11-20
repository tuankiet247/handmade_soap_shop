import { NextResponse } from "next/server";

const PYTHON_URL = process.env.PYTHON_API_URL || "http://127.0.0.1:8000";

export async function POST(request) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.startsWith("multipart/form-data")) {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }
  try {
    const formData = await request.formData();
    const image = formData.get("image");
    if (!image || typeof image === "string") {
      return NextResponse.json({ error: "image file required" }, { status: 400 });
    }
    const prompt = formData.get("prompt") || "";

    const proxyForm = new FormData();
    proxyForm.set("image", image, image.name || "image.jpg");
    if (prompt) proxyForm.set("prompt", prompt);

    const res = await fetch(`${PYTHON_URL}/chat/image`, {
      method: "POST",
      body: proxyForm,
      // Let fetch set appropriate multipart headers
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `Chat service error: ${text}`, statusText: res.statusText, status: res.status }, { status: 502 });
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: "Chat service unavailable" }, { status: 502 });
  }
}


