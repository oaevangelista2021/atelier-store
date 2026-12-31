import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="shell mt-section flex flex-wrap items-center justify-between gap-4 border-t border-line py-8 text-caption">
      <p className="font-bold uppercase tracking-label">Atelier</p>
      <p className="text-muted">
        Sample products and prices. Photography from Unsplash.
      </p>
      <div className="flex gap-6">
        <Link href="/account" className="link py-2">
          Account
        </Link>
        <a href="#top" className="link py-2">
          Back to top
        </a>
      </div>
    </footer>
  );
}
