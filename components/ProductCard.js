"use client";
import React from "react";
import Link from "next/link";

export default function ProductCard({ product }) {
  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden group">
      <div className="relative">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.discount && (
          <span className="absolute top-2 right-2 bg-amber-500 text-white text-xs font-semibold px-2 py-1 rounded-md">
            {product.discount}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
          {product.description}
        </p>
        <div className="mt-3 flex justify-between items-center">
          <span className="text-amber-600 font-bold">{new Intl.NumberFormat("vi-VN").format(product.price)}₫</span>
          <Link
            href={`/products/${product.id}`}
            className="text-sm text-white bg-amber-500 hover:bg-amber-600 px-3 py-1 rounded-lg"
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
}
