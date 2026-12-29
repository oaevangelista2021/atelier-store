import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/db/queries";
import { formatPrice } from "@/lib/format";

export function ProductSection({
  id,
  title,
  products,
}: {
  id: string;
  title: string;
  products: Product[];
}) {
  if (products.length === 0) return null;

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-header">
      <h2 id={`${id}-title`} className="shell pb-4 text-heading">
        {title}
      </h2>
      <ul className="product-grid">
        {products.map((product) => (
          <li key={product.slug}>
            <Link href={`/products/${product.slug}`} className="product-card group">
              <div className="product-media">
                <Image
                  src={product.image.src}
                  alt=""
                  fill
                  sizes="(min-width: 64rem) 25vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="product-info">
                <h3 className="group-hover:underline">{product.name}</h3>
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
