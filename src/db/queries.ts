// Storefront reads. Results are cached: a change in the database shows after
// about a minute, and entries are never older than an hour.

import { and, asc, eq, ne } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { unsplashSized } from "@/data/unsplash";

function selectProducts() {
  return db
    .select()
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .$dynamic();
}

type Row = Awaited<ReturnType<typeof selectProducts>>[number];

function toProduct({ products: product, categories: category }: Row) {
  return {
    slug: product.slug,
    name: product.name,
    description: product.description,
    details: product.details,
    priceCents: product.priceCents,
    stock: product.stock,
    isNew: product.isNew,
    image: { src: unsplashSized(product.imageUrl), alt: product.imageAlt },
    detailFocus: { x: product.detailFocusX, y: product.detailFocusY },
    category: { name: category.name, group: category.group },
  };
}

export type Product = ReturnType<typeof toProduct>;

export async function getNewProducts() {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const rows = await selectProducts()
    .where(eq(products.isNew, true))
    .orderBy(asc(products.id));
  return rows.map(toProduct);
}

export async function getAccessories() {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const rows = await selectProducts()
    .where(eq(categories.group, "accessories"))
    .orderBy(asc(products.id));
  return rows.map(toProduct);
}

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const [row] = await selectProducts().where(eq(products.slug, slug));
  return row && toProduct(row);
}

/** Other products in the same group. New clothing is matched with new clothing. */
export async function getRelatedProducts({
  slug,
  isNew,
  category,
}: Pick<Product, "slug" | "isNew" | "category">) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const rows = await selectProducts()
    .where(
      and(
        ne(products.slug, slug),
        eq(categories.group, category.group),
        category.group === "clothing" && isNew
          ? eq(products.isNew, true)
          : undefined,
      ),
    )
    .orderBy(asc(products.id))
    .limit(4);
  return rows.map(toProduct);
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  return db.select({ slug: products.slug }).from(products);
}
