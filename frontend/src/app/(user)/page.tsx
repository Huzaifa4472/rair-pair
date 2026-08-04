import Link from "next/link";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { getFeaturedProducts } from "@/lib/products";

const values = [
  {
    title: "Hand-Picked",
    body: "Every pair is scouted, tried on, and judged before it makes the cut. No filler.",
  },
  {
    title: "Authenticated",
    body: "We check stitching, materials, and box tags so you never second-guess a purchase.",
  },
  {
    title: "Priced Fair",
    body: "Real thrift prices for real sneakers — not resale markup dressed up as a deal.",
  },
];

export default function Home() {
  const featured = getFeaturedProducts();

  return (
    <div>
      <Hero />

      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal className="mb-10 flex items-end justify-between">
          <h2 className="font-display text-2xl uppercase tracking-tight text-forest sm:text-3xl">
            Featured Pairs
          </h2>
          <Link
            href="/shop"
            className="text-sm uppercase tracking-wide text-brown transition-colors hover:text-secondary"
          >
            View all &rarr;
          </Link>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.08}>
              <ProductCard product={product} index={i} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-paper/40">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-20 sm:grid-cols-3">
          {values.map((value, i) => (
            <Reveal key={value.title} delay={i * 0.1}>
              <h3 className="font-display text-lg uppercase tracking-tight text-secondary">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brown">
                {value.body}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-20 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl uppercase tracking-tight text-forest sm:text-3xl">
              New pairs every week.
            </h2>
            <p className="mt-2 max-w-md text-sm text-brown">
              Sizes move fast. Check the shop or hit us up to reserve a pair
              before it&rsquo;s gone.
            </p>
          </div>
          <Link
            href="/shop"
            className="shrink-0 rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-105 hover:shadow-lg"
          >
            Browse Shop
          </Link>
        </section>
      </Reveal>
    </div>
  );
}
