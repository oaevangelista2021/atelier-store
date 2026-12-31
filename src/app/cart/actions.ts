"use server";

import { getProduct } from "@/db/queries";
import { MAX_CART_LINES } from "@/lib/cart-limit";

/** Current details for the products in a cart. Unknown slugs are left out. */
export async function getCartProducts(slugs: string[]) {
  // Anyone can call a server function, so check what arrives.
  if (!Array.isArray(slugs)) return [];
  const unique = [...new Set(slugs.filter((slug) => typeof slug === "string"))];
  const found = await Promise.all(
    unique.slice(0, MAX_CART_LINES).map((slug) => getProduct(slug)),
  );

  return found
    .filter((product) => product !== undefined)
    .map(({ slug, name, priceCents, stock, image }) => ({
      slug,
      name,
      priceCents,
      stock,
      image,
    }));
}
