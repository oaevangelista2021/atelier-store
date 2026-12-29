// Inserts the initial catalogue. Safe to re-run: rows whose slug already
// exists are skipped, so later edits are kept.

import "./load-env";

import { db } from "./index";
import { categories, products } from "./schema";
import { seedCategories, seedProducts } from "./seed-data";

async function seed() {
  await db.transaction(async (tx) => {
    await tx
      .insert(categories)
      .values([...seedCategories])
      .onConflictDoNothing({ target: categories.slug });

    const rows = await tx.select().from(categories);
    const categoryIds = new Map(rows.map((row) => [row.slug, row.id]));

    await tx
      .insert(products)
      .values(
        seedProducts.map(({ categorySlug, ...product }) => ({
          ...product,
          categoryId: categoryIds.get(categorySlug)!,
        })),
      )
      .onConflictDoNothing({ target: products.slug });
  });

  const counts = {
    categories: await db.$count(categories),
    products: await db.$count(products),
  };
  console.log("Seeded.", counts);
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
