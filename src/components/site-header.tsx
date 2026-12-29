import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="header-bar sticky top-0 z-10 border-b border-line bg-canvas text-caption">
      <nav aria-label="Shop" className="flex gap-4 md:gap-8">
        <Link href="/#new-in" className="link-quiet whitespace-nowrap py-3">
          New in
        </Link>
        <Link href="/#accessories" className="link-quiet whitespace-nowrap py-3 max-[22.5rem]:hidden">
          Accessories
        </Link>
      </nav>
      <Link href="/" className="text-body font-bold uppercase tracking-label md:text-title">
        Atelier
      </Link>
      <nav aria-label="Collections">
        <Link href="/#tailoring" className="link-quiet whitespace-nowrap py-3">
          Tailoring
        </Link>
      </nav>
    </header>
  );
}
