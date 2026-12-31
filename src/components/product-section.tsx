import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/db/queries";
import { formatPrice } from "@/lib/format";

export function ProductSection({
  id,
  title,
  products,
  headingLevel: Heading = "h2",
}: {
  id: string;
  title: string;
  products: Product[];
  /** "h1" when the section is the whole page. */
  headingLevel?: "h1" | "h2";
}) {
  if (products.length === 0) return null;
  // Product names sit one level below the section heading.
  const ProductName = Heading === "h1" ? "h2" : "h3";

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-header">
      <Heading id={`${id}-title`} className="shell pb-4 text-heading">
        {title}
      </Heading>
      <ul className="product-grid">
        {products.map((product, index) => (
          <li key={product.slug}>
            <Link href={`/products/${product.slug}`} className="product-card group">
              <div className="product-media">
                <Image
                  src={product.image.src}
                  alt=""
                  fill
                  sizes="(min-width: 64rem) 25vw, 50vw"
                  // A page's first row is on screen as soon as it loads.
                  loading={Heading === "h1" && index < 4 ? "eager" : "lazy"}
                  className="object-cover"
                />
              </div>
              <div className="product-info">
                <ProductName className="group-hover:underline">
                  {product.name}
                </ProductName>
                <p className="text-muted">{formatPrice(product.priceCents)}</p>
                {product.stock === 0 && <p>Out of stock</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
