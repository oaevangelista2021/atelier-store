import type { Metadata } from "next";
import Link from "next/link";
import { ProductSection } from "@/components/product-section";
import { getNewProducts } from "@/db/queries";

export const metadata: Metadata = {
  title: "New arrivals | Atelier",
  description: "The latest pieces to arrive at Atelier.",
};

export default async function NewArrivals() {
  const products = await getNewProducts();

  if (products.length === 0) {
    return (
      <main className="shell-narrow flex flex-col items-center gap-6 py-24 text-center">
        <h1 className="text-heading">No new arrivals right now</h1>
        <Link href="/#accessories" className="btn btn-solid">
          Shop accessories
        </Link>
      </main>
    );
  }

  return (
    <main className="pt-10">
      <ProductSection
        id="new-arrivals"
        title="New arrivals"
        headingLevel="h1"
        products={products}
      />
    </main>
  );
}
