"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export function CartLink() {
  const count = useCart()?.reduce((total, line) => total + line.quantity, 0);

  return (
    <Link href="/cart" className="link-quiet whitespace-nowrap py-3">
      Cart{count ? ` (${count})` : ""}
    </Link>
  );
}
