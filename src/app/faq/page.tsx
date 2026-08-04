import type { Metadata } from "next";
import Link from "next/link";
import Faq, { type FaqItem } from "@/components/Faq";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "FAQ — Rare Pair",
  description: "Answers to common questions about buying from Rare Pair.",
};

const categories: { id: string; label: string; items: FaqItem[] }[] = [
  {
    id: "ordering",
    label: "Ordering & Payment",
    items: [
      {
        q: "How do I actually buy a pair?",
        a: "Add it to your cart from the product page, then head to checkout. You'll fill in your info, review the order, and pick a payment method — three quick steps.",
      },
      {
        q: "How do I pay?",
        a: "Bank transfer or cash on delivery, depending on your location. You'll choose at checkout, and we confirm details before anything ships.",
      },
      {
        q: "Can I reserve a pair before paying?",
        a: "Message us and we can hold a pair for a short window, but since every listing is one-of-one, first payment secures it.",
      },
      {
        q: "Do listed prices include delivery?",
        a: "Prices are for the pair itself. Delivery is confirmed with you directly once you place an order.",
      },
    ],
  },
  {
    id: "sizing",
    label: "Sizing & Fit",
    items: [
      {
        q: "What sizing system do you use?",
        a: "Each listing shows the exact size as it's marked on the shoe — usually EU or US, called out clearly on the product page.",
      },
      {
        q: "What if I'm not sure my size will fit?",
        a: "Send us the brand and your usual size before you buy — we'll compare it against the actual pair and let you know honestly.",
      },
      {
        q: "Can I try a pair on before buying?",
        a: "If you're local, pickup can sometimes double as a quick try-on. Just ask when you reach out.",
      },
    ],
  },
  {
    id: "shipping",
    label: "Shipping & Delivery",
    items: [
      {
        q: "Do you ship across Pakistan?",
        a: "Yes — nationwide delivery, typically within 2 to 5 business days depending on your city.",
      },
      {
        q: "Is local pickup available?",
        a: "Yes, if you're nearby. Select it as an option when we confirm your order.",
      },
      {
        q: "How will I know my order has shipped?",
        a: "We reach out directly using the phone number or email you provide at checkout — no bots, just a real update.",
      },
    ],
  },
  {
    id: "condition",
    label: "Condition & Authenticity",
    items: [
      {
        q: "Are all the shoes 100% original?",
        a: "Yes. Every pair is checked for authenticity before it gets listed — stitching, materials, and box tags included.",
      },
      {
        q: "What do the condition grades mean?",
        a: "Like New, Excellent, Good, and Fair reflect wear level. Each listing calls out specific details like creasing, sole wear, or a missing box.",
      },
      {
        q: "Can I return a pair if it doesn't fit or feel right?",
        a: "Since every pair is one-of-a-kind and pre-owned, we don't offer standard returns — message us before you buy and we'll help confirm fit and condition first.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div>
      <section className="bg-beige">
        <Reveal className="mx-auto max-w-3xl px-6 py-20">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
            FAQ
          </p>
          <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-forest sm:text-5xl">
            Frequent Questions
          </h1>
          <p className="mt-3 max-w-xl text-brown">
            Everything you need to know about buying, sizing, shipping, and
            trusting a secondhand pair. Still stuck? We&rsquo;re one message
            away.
          </p>
        </Reveal>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-16">
        <Reveal className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`#${cat.id}`}
              className="rounded-full border border-paper px-4 py-2 text-xs uppercase tracking-wide text-brown transition-colors hover:border-secondary hover:text-secondary"
            >
              {cat.label}
            </a>
          ))}
        </Reveal>

        <div className="mt-12 space-y-16">
          {categories.map((cat, i) => (
            <div key={cat.id} id={cat.id} className="scroll-mt-24">
              <Reveal delay={i * 0.05}>
                <h2 className="mb-5 font-display text-lg uppercase tracking-tight text-forest">
                  {cat.label}
                </h2>
              </Reveal>
              <Reveal delay={i * 0.05 + 0.05}>
                <Faq items={cat.items} />
              </Reveal>
            </div>
          ))}
        </div>
      </div>

      <section className="border-t border-paper bg-paper/40">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <Reveal>
            <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
              Still Stuck?
            </p>
            <h2 className="mt-2 font-display text-2xl uppercase tracking-tight text-forest sm:text-3xl">
              We&rsquo;ll Sort It Out
            </h2>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Reveal delay={0.05} className="rounded-2xl bg-forest p-6 text-left">
              <h3 className="font-display text-sm uppercase tracking-tight text-cream">
                Send A Message
              </h3>
              <p className="mt-2 text-sm text-cream/70">
                Get a reply from a real person, usually within 24 hours.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-block rounded-full bg-secondary px-5 py-2.5 font-display text-xs uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-105 hover:shadow-lg"
              >
                Contact Us
              </Link>
            </Reveal>
            <Reveal delay={0.1} className="rounded-2xl bg-cream p-6 text-left">
              <h3 className="font-display text-sm uppercase tracking-tight text-forest">
                Live Chat
              </h3>
              <p className="mt-2 text-sm text-brown">
                Look for the &ldquo;Chat&rdquo; bubble in the bottom-right
                corner for quick answers on sizing, shipping, and pricing.
              </p>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
