import Link from "next/link";
import { CartLink } from "@/components/cart-link";

export function SiteHeader() {
  return (
    <header className="header-bar sticky top-0 z-10 border-b border-line bg-canvas text-caption">
      <nav aria-label="Shop" className="flex gap-4 md:gap-8">
        <Link href="/new-arrivals" className="link-quiet whitespace-nowrap py-3">
          New in
        </Link>
        <Link href="/#accessories" className="link-quiet whitespace-nowrap py-3 max-[24rem]:hidden">
          Accessories
        </Link>
      </nav>
      <Link href="/" className="text-body font-bold uppercase tracking-label md:text-title">
        Atelier
      </Link>
      <div className="flex gap-4 md:gap-8">
        <nav aria-label="Collections" className="flex max-md:hidden">
          <Link href="/#tailoring" className="link-quiet whitespace-nowrap py-3">
            Tailoring
          </Link>
        </nav>
        <Link href="/account" className="link-quiet whitespace-nowrap py-3 max-[22.5rem]:hidden">
          Account
        </Link>
        <CartLink />
      </div>
    </header>
  );
}
