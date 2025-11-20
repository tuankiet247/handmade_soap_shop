import { NextResponse } from "next/server";
import { products } from "@/data/products";

// GET /api/products/[id]
export async function GET(_request, { params }) {
	const idParam = params?.id;
	const id = Number(idParam);
	if (!Number.isFinite(id)) {
		return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
	}

	const product = products.find((p) => p.id === id);
	if (!product) {
		return NextResponse.json({ error: "Product not found" }, { status: 404 });
	}

	return NextResponse.json(product);
}


