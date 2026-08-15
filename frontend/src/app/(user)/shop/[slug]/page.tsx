import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import ImageCarousel from "@/components/ImageCarousel";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { formatPrice, getProductMedia } from "@/lib/products";
import { productsService } from "@/services/products.service";

export async function generateStaticParams() {
  const products = await productsService.list();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await productsService.get(slug).catch(() => null);
  if (!product) return {};
  return {
    title: `${product.name} — Rare Pair`,
    description: product.description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await productsService.get(slug).catch(() => null);
  if (!product) notFound();

  const related = (await productsService.list({ category: product.category })).filter(
    (p) => p.id !== product.id,
  ).slice(0, 3);

  const discount = product.originalPrice
    ? Math.round(100 - (product.price / product.originalPrice) * 100)
    : null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <Link
        href="/shop"
        className="text-sm uppercase tracking-wide text-brown transition-colors hover:text-secondary"
      >
        &larr; Back to shop
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <Reveal className="group relative aspect-square overflow-hidden rounded-3xl shadow-[0_1px_2px_rgba(38,38,38,0.06)]">
          <ImageCarousel slides={getProductMedia(product)} className="h-full w-full" />
          {discount ? (
            <span className="absolute left-4 top-4 z-10 rounded-full bg-secondary px-3 py-1 font-display text-xs uppercase tracking-wide text-cream shadow-sm">
              Save {discount}%
            </span>
          ) : null}
        </Reveal>

        <Reveal delay={0.1}>
          <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-olive">
            {product.brand}
            <span className="text-brown/30">&middot;</span>
            <span className="rounded-full bg-beige px-2 py-0.5 text-[10px] tracking-wide text-brown/80">
              {product.gender}
            </span>
          </p>
          <h1 className="mt-1 font-display text-3xl uppercase tracking-tight text-forest sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1 text-brown">{product.colorway}</p>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-3xl text-secondary">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice ? (
              <span className="text-lg text-brown/40 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            ) : null}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-beige/50 p-4 text-sm">
            <div>
              <p className="text-brown/70 uppercase tracking-wide text-xs">
                Sizes
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {product.sizes.map((s) => (
                  <span
                    key={s.size}
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      s.quantity > 0
                        ? "bg-forest/10 text-forest"
                        : "bg-charcoal/5 text-brown/40 line-through"
                    }`}
                  >
                    {s.size}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-brown/70 uppercase tracking-wide text-xs">
                Condition
              </p>
              <p className="mt-1 text-forest">{product.condition}</p>
            </div>
          </div>

          <p className="mt-6 leading-relaxed text-brown">
            {product.description}
          </p>

          <ul className="mt-4 space-y-1.5 text-sm text-brown">
            {product.details.map((detail) => (
              <li key={detail} className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-secondary" />
                {detail}
              </li>
            ))}
          </ul>

          <AddToCartButton productId={product.id} sizes={product.sizes} />
          <p className="mt-3 text-xs text-brown/60">
            One-of-a-kind pair &mdash; we&rsquo;ll confirm it&rsquo;s still
            available before you pay.{" "}
            <Link
              href={`/contact?item=${encodeURIComponent(product.name)}`}
              className="underline hover:text-secondary"
            >
              Have a question first?
            </Link>
          </p>
        </Reveal>
      </div>

      {related.length ? (
        <div className="mt-20">
          <h2 className="mb-6 font-display text-xl uppercase tracking-tight text-forest">
            You Might Also Like
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {related.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08}>
                <ProductCard product={p} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
