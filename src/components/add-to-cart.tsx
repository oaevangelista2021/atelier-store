"use client";

import Link from "next/link";
import { useState } from "react";
import { setCartQuantity, useCart } from "@/lib/cart";

export function AddToCart({ slug, stock }: { slug: string; stock: number }) {
  const lines = useCart();
  const [result, setResult] = useState<"added" | "failed" | null>(null);
  const inCart = lines?.find((line) => line.slug === slug)?.quantity ?? 0;
  const allAdded = stock > 0 && inCart >= stock;

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className="btn btn-solid btn-block"
        disabled={lines === null || stock === 0 || allAdded}
        onClick={() =>
          setResult(setCartQuantity(slug, inCart + 1) ? "added" : "failed")
        }
      >
        {stock === 0 ? "Out of stock" : allAdded ? "All in your cart" : "Add to cart"}
      </button>
      <p role="status" className="text-caption">
        {result === "failed" && "Your browser didn't allow the cart to be saved."}
        {result !== "failed" && inCart > 0 && (
          <>
            {inCart} in your cart.{" "}
            <Link href="/cart" className="link inline-block py-2">
              View cart
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
