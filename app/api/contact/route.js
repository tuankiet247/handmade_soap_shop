import { NextResponse } from "next/server";

// POST /api/contact
// Expected JSON body: { name, email, message }
export async function POST(request) {
	let body;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
	}

	const name = String(body?.name ?? "").trim();
	const email = String(body?.email ?? "").trim();
	const message = String(body?.message ?? "").trim();

	if (!name || !email || !message) {
		return NextResponse.json({ error: "name, email and message are required" }, { status: 400 });
	}

	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	if (!emailRegex.test(email)) {
		return NextResponse.json({ error: "Invalid email" }, { status: 400 });
	}

	// In-memory echo for now; replace with real persistence or email service later
	const receivedAt = new Date().toISOString();
	return NextResponse.json({ ok: true, receivedAt, data: { name, email, message } }, { status: 200 });
}


