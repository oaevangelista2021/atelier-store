import Image from "next/image";
import Link from "next/link";
import { ProductSection } from "@/components/product-section";
import { collections, hero, tailoring } from "@/data/home";
import { getAccessories, getNewProducts } from "@/db/queries";

export default async function Home() {
  const [newIn, accessories] = await Promise.all([
    getNewProducts(),
    getAccessories(),
  ]);

  return (
    <main className="stack-sections">
        <section aria-labelledby="hero-title" className="media-tile media-tile-hero">
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
          />
          <div className="media-caption">
            <h1 id="hero-title" className="text-display">
              The winter wardrobe
            </h1>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/new-arrivals" className="btn btn-light">
                Shop new in
              </Link>
              <a href="#tailoring" className="btn btn-on-media">
                View tailoring
              </a>
            </div>
          </div>
        </section>

        <ProductSection id="new-in" title="New in" products={newIn} />

        <section aria-label="Collections" className="editorial-pair gap-seam">
          {collections.map((collection) => (
            <div key={collection.href} className="media-tile">
              <Image
                src={collection.image.src}
                alt={collection.image.alt}
                fill
                sizes="50vw"
                className={collection.focus}
              />
              <div className="media-caption">
                <h2 className="text-body md:text-heading">{collection.title}</h2>
                <a href={collection.href} className="link py-2 text-caption">
                  {collection.action}
                </a>
              </div>
            </div>
          ))}
        </section>

        <section
          id="tailoring"
          aria-labelledby="tailoring-title"
          className="media-tile media-tile-hero scroll-mt-header"
        >
          <Image src={tailoring.src} alt={tailoring.alt} fill sizes="100vw" />
          <div className="media-caption">
            <h2 id="tailoring-title" className="text-display">
              Tailoring
            </h2>
            <Link href="/products/check-suit" className="btn btn-light">
              Shop the check suit
            </Link>
          </div>
        </section>

        <ProductSection id="accessories" title="Accessories" products={accessories} />
    </main>
  );
}
