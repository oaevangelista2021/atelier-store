import type { Metadata } from "next";
import { CartContents } from "@/components/cart-contents";

export const metadata: Metadata = {
  title: "Cart | Atelier",
};

export default function CartPage() {
  return (
    <main className="pt-10 pb-section">
      <h1 className="shell pb-6 text-heading">Cart</h1>
      <CartContents />
    </main>
  );
}
