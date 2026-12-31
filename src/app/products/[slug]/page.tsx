import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { ProductSection } from "@/components/product-section";
import {
  getProduct,
  getProductSlugs,
  getRelatedProducts,
  type Product,
} from "@/db/queries";
import { formatPrice } from "@/lib/format";

export function generateStaticParams() {
  return getProductSlugs();
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};

  return {
    title: `${product.name} | Atelier`,
    description: product.description,
  };
}

function stockLabel(stock: number) {
  if (stock === 0) return "Out of stock";
  if (stock <= 3) return `Low stock: ${stock} left`;
  return "In stock";
}

// A tighter crop of the product photo, using Unsplash's focal point zoom.
function closeUp({ image, detailFocus: { x, y } }: Product) {
  const url = new URL(image.src);
  url.search = new URLSearchParams({
    w: "1200",
    h: "1600",
    fit: "crop",
    crop: "focalpoint",
    "fp-x": String(x),
    "fp-y": String(y),
    "fp-z": "1.8",
    q: "80",
    fm: "jpg",
  }).toString();
  return url.toString();
}

// Same layout as the loaded page, so nothing jumps when the product arrives.
function ProductSkeleton() {
  return (
    <div className="product-detail pt-10" role="status">
      <span className="sr-only">Loading product</span>
      <div className="-mx-gutter flex gap-seam overflow-hidden md:mx-0 md:grid md:grid-cols-2">
        <div className="aspect-3/4 w-[85%] shrink-0 bg-surface md:w-auto" />
        <div className="aspect-3/4 w-[85%] shrink-0 bg-surface md:w-auto" />
      </div>
      <div className="min-h-96" />
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <main>
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
    </main>
  );
}

// `params` is read inside the Suspense boundary, so every product link can
// share one prefetched shell.
async function ProductDetail({
  params,
}: Pick<PageProps<"/products/[slug]">, "params">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  // Where the breadcrumb leads, if the product belongs to a listed section.
  const section =
    product.category.group === "accessories"
      ? { title: "Accessories", href: "/#accessories" }
      : product.isNew
        ? { title: "New in", href: "/new-arrivals" }
        : null;
  const views = [
    { src: product.image.src, alt: product.image.alt },
    { src: closeUp(product), alt: `${product.name}, close-up` },
  ];
  const related = await getRelatedProducts(product);

  return (
    <div className="stack-sections">
      <div>
        <nav aria-label="Breadcrumb" className="shell text-caption text-muted">
          <ol className="flex gap-2">
            <li>
              <Link href="/" className="link-quiet inline-block py-3">
                Home
              </Link>
            </li>
            {section && (
              <>
                <li aria-hidden="true" className="py-3">
                  /
                </li>
                <li>
                  <Link
                    href={section.href}
                    className="link-quiet inline-block py-3"
                  >
                    {section.title}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>

        <article className="product-detail">
          {/* Swipeable on phones, side by side from md. */}
          <ul
            aria-label="Product photos"
            tabIndex={0}
            className="-mx-gutter flex snap-x snap-mandatory gap-seam overflow-x-auto md:mx-0 md:grid md:grid-cols-2 md:self-start"
          >
            {views.map((view, index) => (
              <li
                key={view.src}
                className="relative aspect-3/4 w-[85%] shrink-0 snap-start bg-surface md:w-auto"
              >
                <Image
                  src={view.src}
                  alt={view.alt}
                  fill
                  sizes="(min-width: 64rem) 33vw, (min-width: 48rem) 50vw, 85vw"
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  className="object-cover"
                />
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-6 lg:sticky lg:top-header lg:self-start lg:pt-6">
            <div className="flex flex-col gap-2">
              <p className="text-caption">
                <Link
                  href={`/categories/${product.category.slug}`}
                  className="link inline-block py-1"
                >
                  {product.category.name}
                </Link>
              </p>
              <h1 className="text-heading">{product.name}</h1>
              <p className="text-title">{formatPrice(product.priceCents)}</p>
            </div>

            <p className="border-y border-line py-4 text-caption font-bold">
              {stockLabel(product.stock)}
            </p>

            <AddToCart
              key={product.slug}
              slug={product.slug}
              stock={product.stock}
            />

            <p className="text-body">{product.description}</p>

            <div>
              <h2 className="pb-2 text-caption font-bold">Details</h2>
              <ul className="flex flex-col gap-1 text-caption text-muted">
                {product.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </div>

      <ProductSection
        id="related"
        title={
          section ? `More from ${section.title.toLowerCase()}` : "More clothing"
        }
        products={related}
      />
    </div>
  );
}
