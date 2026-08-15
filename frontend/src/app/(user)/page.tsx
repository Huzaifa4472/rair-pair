import Link from "next/link";
import Hero from "@/components/Hero";
import HomeProductGrid from "@/components/HomeProductGrid";
import Reveal from "@/components/Reveal";
import { productsService } from "@/services/products.service";

// Set once the owner's intro video is ready — the placeholder renders until then.
const ownerVideoSrc = "";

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

const steps = [
  {
    title: "Browse",
    body: "Filter by size, category, or condition until you find a pair worth grabbing.",
  },
  {
    title: "Reserve It",
    body: "Add it to your cart and check out — every listing is a single pair, so it's yours once ordered.",
  },
  {
    title: "We Verify",
    body: "Each pair is inspected for authenticity before it leaves our hands.",
  },
  {
    title: "Delivered",
    body: "Flat 300 PKR delivery per pair, straight to your door.",
  },
];

export default async function Home() {
  const products = await productsService.list();

  return (
    <div>
      <Hero />

      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal className="mb-10 flex items-end justify-between">
          <h2 className="font-display text-2xl uppercase tracking-tight text-forest sm:text-3xl">
            All Pairs
          </h2>
          <Link
            href="/shop"
            className="text-sm uppercase tracking-wide text-brown transition-colors hover:text-secondary"
          >
            View all &rarr;
          </Link>
        </Reveal>
        <HomeProductGrid products={products} />
      </section>

      <Reveal>
        <section className="bg-forest">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-20 lg:grid-cols-2">
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-gradient-to-br from-[#1E3028] via-[#294234] to-[#0f1a15] shadow-lg">
              {ownerVideoSrc ? (
                <video
                  src={ownerVideoSrc}
                  controls
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-cream/50">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-cream/30">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M5 3.5l8 4.5-8 4.5v-9z" fill="currentColor" />
                    </svg>
                  </span>
                  <span className="text-xs uppercase tracking-wide">Video coming soon</span>
                </div>
              )}
            </div>

            <div>
              <svg width="28" height="20" viewBox="0 0 28 20" fill="none" className="text-secondary/50">
                <path
                  d="M0 20V11.4C0 4.5 4.3.7 11 0v4.3c-3.4.9-5 2.9-5 6h5V20H0zm17 0V11.4C17 4.5 21.3.7 28 0v4.3c-3.4.9-5 2.9-5 6h5V20H17z"
                  fill="currentColor"
                />
              </svg>
              <p className="mt-4 font-display text-xl uppercase leading-snug tracking-tight text-cream sm:text-2xl">
                We&rsquo;re not a warehouse — just one person who still
                checks every stitch by hand. If a pair doesn&rsquo;t earn
                its spot in my own rotation, it doesn&rsquo;t make the shop.
              </p>
              <p className="mt-4 text-sm uppercase tracking-wide text-cream/50">
                &mdash; Founder, Rare Pair
              </p>
            </div>
          </div>
        </section>
      </Reveal>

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

      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal className="mb-10">
          <h2 className="font-display text-2xl uppercase tracking-tight text-forest sm:text-3xl">
            How It Works
          </h2>
          <p className="mt-2 max-w-md text-sm text-brown">
            From browsing to your doorstep, here&rsquo;s what buying a pair looks like.
          </p>
        </Reveal>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.08}>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest font-display text-sm text-cream">
                {i + 1}
              </div>
              <h3 className="mt-3 font-display text-base uppercase tracking-tight text-forest">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-brown">{step.body}</p>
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
