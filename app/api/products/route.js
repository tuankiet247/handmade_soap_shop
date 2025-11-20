import { NextResponse } from "next/server";
import { products } from "@/data/products";

// GET /api/products
// Supports optional query params: category, subCategory, skinType, minPrice, maxPrice, q
export async function GET(request) {
	const { searchParams } = new URL(request.url);
	const category = searchParams.get("category")?.toLowerCase();
	const subCategory = searchParams.get("subCategory")?.toLowerCase();
	const skinType = searchParams.get("skinType")?.toLowerCase();
	const minPrice = searchParams.get("minPrice");
	const maxPrice = searchParams.get("maxPrice");
	const q = searchParams.get("q")?.toLowerCase();

	let filtered = products.slice();

	if (category) {
		filtered = filtered.filter((p) => p.category?.toLowerCase() === category);
	}

	if (subCategory) {
		filtered = filtered.filter((p) => p.subCategory?.toLowerCase() === subCategory);
	}

	if (skinType) {
		filtered = filtered.filter((p) => p.skinType?.toLowerCase() === skinType);
	}

	if (minPrice || maxPrice) {
		const min = Number(minPrice ?? 0);
		const max = Number(maxPrice ?? Number.MAX_SAFE_INTEGER);
		filtered = filtered.filter((p) => typeof p.price === "number" && p.price >= min && p.price <= max);
	}

	if (q) {
		filtered = filtered.filter((p) =>
			[p.name, p.description, p.category, p.subCategory, p.skinType]
				.filter(Boolean)
				.some((field) => String(field).toLowerCase().includes(q))
		);
	}

	return NextResponse.json({ count: filtered.length, products: filtered });
}


