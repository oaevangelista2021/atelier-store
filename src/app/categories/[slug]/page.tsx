import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductSection } from "@/components/product-section";
import { getCategories, getCategory } from "@/db/queries";

export async function generateStaticParams() {
  return (await getCategories()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return {};

  return { title: `${category.name} | Atelier` };
}

// Same layout as the loaded page, so nothing jumps when the products arrive.
function CategorySkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading category</span>
      <div className="h-40" />
      <div className="product-grid">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="aspect-3/4 bg-surface" />
        ))}
      </div>
    </div>
  );
}

export default function CategoryPage({
  params,
}: PageProps<"/categories/[slug]">) {
  return (
    <main>
      <Suspense fallback={<CategorySkeleton />}>
        <CategoryProducts params={params} />
      </Suspense>
    </main>
  );
}

// `params` is read inside the Suspense boundary, so every category link can
// share one prefetched shell.
async function CategoryProducts({
  params,
}: Pick<PageProps<"/categories/[slug]">, "params">) {
  const { slug } = await params;
  const [category, categories] = await Promise.all([
    getCategory(slug),
    getCategories(),
  ]);
  if (!category) notFound();

  return (
    <>
      <nav aria-label="Breadcrumb" className="shell text-caption text-muted">
        <ol className="flex gap-2">
          <li>
            <Link href="/" className="link-quiet inline-block py-3">
              Home
            </Link>
          </li>
          {category.group === "accessories" && (
            <>
              <li aria-hidden="true" className="py-3">
                /
              </li>
              <li>
                <Link href="/#accessories" className="link-quiet inline-block py-3">
                  Accessories
                </Link>
              </li>
            </>
          )}
        </ol>
      </nav>

      <nav aria-label="Categories" className="subnav mb-8 flex-wrap gap-y-0">
        {categories.map((item) => (
          <Link
            key={item.slug}
            href={`/categories/${item.slug}`}
            aria-current={item.slug === slug ? "page" : undefined}
          >
            {item.name}
          </Link>
        ))}
      </nav>

      {category.products.length === 0 ? (
        <div className="shell-narrow flex flex-col items-center gap-6 py-24 text-center">
          <h1 className="text-heading">Nothing in {category.name.toLowerCase()} yet</h1>
          <Link href="/new-arrivals" className="btn btn-solid">
            Shop new in
          </Link>
        </div>
      ) : (
        <ProductSection
          id="category"
          title={category.name}
          headingLevel="h1"
          products={category.products}
        />
      )}
    </>
  );
}
