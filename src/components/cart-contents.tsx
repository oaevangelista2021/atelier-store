"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCartProducts } from "@/app/cart/actions";
import {
  getCartLines,
  setCartQuantity,
  useCart,
  type CartLine,
} from "@/lib/cart";
import { formatPrice } from "@/lib/format";

type CartProduct = Awaited<ReturnType<typeof getCartProducts>>[number];

function Message({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell flex flex-col items-center gap-6 py-16 text-center">
      {children}
    </div>
  );
}

export function CartContents() {
  const lines = useCart();
  const [products, setProducts] = useState<Map<string, CartProduct> | null>(null);
  const [failed, setFailed] = useState(false);
  // Slugs whose quantity was lowered to match the stock.
  const [reduced, setReduced] = useState<string[]>([]);
  const [attempt, setAttempt] = useState(0);
  // Refetch when the set of products changes, not when a quantity does.
  const slugs = lines?.map((line) => line.slug).join(",");

  useEffect(() => {
    if (!slugs) return;
    let stale = false;
    const requested = slugs.split(",");

    getCartProducts(requested).then(
      (found) => {
        if (stale) return;
        setFailed(false);
        setProducts(new Map(found.map((product) => [product.slug, product])));
        // Stock can drop, and products can go, after they were added.
        const lowered: string[] = [];
        for (const { slug, quantity } of getCartLines()) {
          if (!requested.includes(slug)) continue;
          const product = found.find((item) => item.slug === slug);
          if (!product) {
            setCartQuantity(slug, 0);
          } else if (product.stock > 0 && quantity > product.stock) {
            setCartQuantity(slug, product.stock);
            lowered.push(slug);
          }
        }
        if (lowered.length > 0) setReduced(lowered);
      },
      () => {
        if (!stale) setFailed(true);
      },
    );
    return () => {
      stale = true;
    };
  }, [slugs, attempt]);

  if (lines?.length === 0) {
    return (
      <Message>
        <p className="text-body">Your cart is empty.</p>
        <Link href="/new-arrivals" className="btn btn-solid">
          Shop new in
        </Link>
      </Message>
    );
  }

  if (failed) {
    return (
      <Message>
        <p role="alert" className="text-body">
          Your cart couldn&apos;t be loaded. Check your connection and try again.
        </p>
        <button
          type="button"
          className="btn btn-solid"
          onClick={() => {
            setFailed(false);
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </button>
      </Message>
    );
  }

  const items = (lines ?? []).flatMap((line) => {
    const product = products?.get(line.slug);
    return product ? [{ line, product }] : [];
  });

  if (items.length === 0) {
    return (
      <Message>
        <p role="status" className="text-caption text-muted">
          Loading your cart
        </p>
      </Message>
    );
  }

  const subtotal = items.reduce(
    (total, { line, product }) =>
      total + product.priceCents * Math.min(line.quantity, product.stock),
    0,
  );

  return (
    <div className="product-detail">
      <ul className="border-t border-line">
        {items.map(({ line, product }) => (
          <CartItem
            key={line.slug}
            line={line}
            product={product}
            reduced={reduced.includes(line.slug)}
          />
        ))}
      </ul>

      <section
        aria-labelledby="summary-title"
        className="flex flex-col gap-4 lg:sticky lg:top-header lg:self-start lg:pt-6"
      >
        <h2 id="summary-title" className="text-title">
          Summary
        </h2>
        <p className="flex justify-between gap-4 border-y border-line py-4 text-body">
          <span>Subtotal</span>
          <span aria-live="polite">{formatPrice(subtotal)}</span>
        </p>
        <p className="text-caption text-muted">
          Checkout isn&apos;t available yet. Your cart is saved in this browser.
        </p>
        <Link href="/new-arrivals" className="btn btn-outline btn-block">
          Continue shopping
        </Link>
      </section>
    </div>
  );
}

function CartItem({
  line,
  product,
  reduced,
}: {
  line: CartLine;
  product: CartProduct;
  reduced: boolean;
}) {
  const { slug, name, priceCents, stock, image } = product;
  const quantity = Math.min(line.quantity, stock);
  const href = `/products/${slug}`;

  return (
    <li className="flex gap-4 border-b border-line py-4">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="w-24 shrink-0 md:w-32">
        <span className="relative block aspect-3/4 bg-surface">
          <Image src={image.src} alt="" fill sizes="8rem" loading="eager" className="object-cover" />
        </span>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2 text-caption">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
          <h2>
            <Link href={href} className="link-quiet">
              {name}
            </Link>
          </h2>
          {stock > 0 && <p>{formatPrice(priceCents * quantity)}</p>}
        </div>
        <p className="text-muted">{formatPrice(priceCents)} each</p>
        {stock === 0 && <p className="font-bold">Out of stock</p>}
        {stock > 0 && reduced && (
          <p className="text-critical">Only {stock} left, so the quantity was reduced.</p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          {stock > 0 && (
            <div
              role="group"
              aria-label={`Quantity of ${name}`}
              className="flex items-center border border-control"
            >
              <button
                type="button"
                aria-label="Decrease quantity"
                className="size-11 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                disabled={quantity <= 1}
                onClick={() => setCartQuantity(slug, quantity - 1)}
              >
                −
              </button>
              <span aria-live="polite" className="min-w-8 text-center">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                className="size-11 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                disabled={quantity >= stock}
                onClick={() => setCartQuantity(slug, quantity + 1)}
              >
                +
              </button>
            </div>
          )}
          <button
            type="button"
            className="link ml-auto cursor-pointer py-3"
            onClick={() => setCartQuantity(slug, 0)}
          >
            Remove<span className="sr-only"> {name}</span>
          </button>
        </div>
      </div>
    </li>
  );
}
