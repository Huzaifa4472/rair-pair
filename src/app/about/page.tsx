import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "About — Rare Pair",
  description: "The story behind Rare Pair, a curated thrifted sneaker shop.",
};

const stats = [
  { value: "100%", label: "Authenticated Every Time" },
  { value: "2–5", label: "Day Nationwide Delivery" },
  { value: "4", label: "Condition Grades, Clearly Explained" },
  { value: "1", label: "Person Sourcing Every Pair" },
];

const values = [
  {
    title: "Less Landfill",
    body: "Every pair rescued from a thrift bin is one less pair burned or buried. Secondhand first, always.",
    icon: (
      <path
        d="M8 15s5-4.5 5-8.5A5 5 0 0 0 3 6.5C3 10.5 8 15 8 15zm0-6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: "Real Prices",
    body: "No hype markup. Pairs are priced for what they are — well-worn, real, and worth it.",
    icon: (
      <path
        d="M8 1v14M11 4H6.5a2 2 0 0 0 0 4H9a2 2 0 0 1 0 4H5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: "No Guesswork",
    body: "Condition, sizing, and flaws are called out upfront — not discovered after checkout.",
    icon: (
      <path
        d="M6.5 8.5l1.5 1.5 3.5-4M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: "Actually Rare",
    body: "One pair, one size, one listing. Once it sells, that exact listing is gone for good.",
    icon: (
      <path
        d="M8 1l1.8 4.6L14 7l-4.2 1.4L8 13l-1.8-4.6L2 7l4.2-1.4L8 1z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
];

const steps = [
  {
    number: "01",
    title: "We Hunt",
    body: "Thrift stores, estate sales, and closet clean-outs — we dig through it all looking for pairs worth a second life.",
  },
  {
    number: "02",
    title: "We Check",
    body: "Every shoe gets inspected for authenticity, wear, and comfort. If it wouldn't make our own rotation, it doesn't make the shop.",
  },
  {
    number: "03",
    title: "We List",
    body: "One pair, one size, one listing. No bots, no restocks — just real sneakers with real stories.",
  },
  {
    number: "04",
    title: "You Wear It",
    body: "Nationwide delivery or local pickup, with a real person confirming details before you pay.",
  },
];

const grades = [
  {
    tier: "Like New",
    body: "Worn once or twice at most. Soles are barely marked, no visible creasing.",
    bg: "bg-forest",
    text: "text-cream",
    subtext: "text-cream/70",
    number: "text-secondary",
  },
  {
    tier: "Excellent",
    body: "Light, expected wear from normal use. Structurally and cosmetically strong.",
    bg: "bg-secondary",
    text: "text-cream",
    subtext: "text-cream/80",
    number: "text-forest",
  },
  {
    tier: "Good",
    body: "Clearly worn-in with visible creasing or sole wear, but sound and comfortable.",
    bg: "bg-olive",
    text: "text-cream",
    subtext: "text-cream/75",
    number: "text-cream/60",
  },
  {
    tier: "Fair",
    body: "Well-loved. Noticeable wear throughout — priced accordingly, called out honestly.",
    bg: "bg-brown",
    text: "text-cream",
    subtext: "text-cream/70",
    number: "text-cream/60",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-beige">
        <Reveal className="mx-auto max-w-3xl px-6 py-20">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
            Our Story
          </p>
          <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-forest sm:text-5xl">
            Every pair has a past.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-brown">
            Rare Pair started as a side hustle sorting through thrift bins
            for sneakers worth saving. What began as flipping a few pairs
            for friends turned into a full-blown obsession with giving
            secondhand shoes a real shot at a second life &mdash; without
            the resale markup or the guesswork.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-brown">
            We&rsquo;re not a warehouse. We&rsquo;re one person with an eye
            for a good sole and a genuine hate for landfill-bound sneakers.
            Every pair on this site has been in our hands, tried on, and
            deemed worthy.
          </p>
        </Reveal>
      </section>

      <section className="border-b border-paper bg-beige">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-12 sm:grid-cols-4">
          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08} className="text-center sm:text-left">
              <p className="font-display text-3xl text-secondary sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs uppercase tracking-wide text-brown">
                {stat.label}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal>
          <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
            Why Secondhand
          </p>
          <h2 className="mt-2 font-display text-2xl uppercase tracking-tight text-forest sm:text-3xl">
            What We Stand For
          </h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value, i) => (
            <Reveal key={value.title} delay={i * 0.08}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-beige text-secondary">
                <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                  {value.icon}
                </svg>
              </span>
              <h3 className="mt-3 font-display text-sm uppercase tracking-tight text-forest">
                {value.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-brown">
                {value.body}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="bg-forest">
          <div className="mx-auto max-w-3xl px-6 py-16 text-center">
            <svg
              width="28"
              height="20"
              viewBox="0 0 28 20"
              fill="none"
              className="mx-auto text-secondary/50"
            >
              <path
                d="M0 20V11.4C0 4.5 4.3.7 11 0v4.3c-3.4.9-5 2.9-5 6h5V20H0zm17 0V11.4C17 4.5 21.3.7 28 0v4.3c-3.4.9-5 2.9-5 6h5V20H17z"
                fill="currentColor"
              />
            </svg>
            <p className="mt-4 font-display text-xl uppercase leading-snug tracking-tight text-cream sm:text-2xl">
              Every pair deserves a second story, not a second glance in the
              trash.
            </p>
            <p className="mt-4 text-sm uppercase tracking-wide text-cream/50">
              — Founder, Rare Pair
            </p>
          </div>
        </section>
      </Reveal>

      <section className="bg-paper/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal>
            <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
              Grading, Explained
            </p>
            <h2 className="mt-2 font-display text-2xl uppercase tracking-tight text-forest sm:text-3xl">
              What &ldquo;Condition&rdquo; Actually Means
            </h2>
            <p className="mt-3 max-w-xl text-brown">
              Every listing is graded honestly using one of four tiers, so
              you know exactly what you&rsquo;re getting before you buy.
            </p>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {grades.map((grade, i) => (
              <Reveal
                key={grade.tier}
                delay={i * 0.08}
                className={`flex items-start gap-4 rounded-2xl ${grade.bg} p-5 shadow-[0_8px_20px_-8px_rgba(38,38,38,0.25)]`}
              >
                <span className={`mt-1 font-display text-xs uppercase tracking-wide ${grade.number}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className={`font-display text-sm uppercase tracking-tight ${grade.text}`}>
                    {grade.tier}
                  </h3>
                  <p className={`mt-1 text-sm leading-relaxed ${grade.subtext}`}>
                    {grade.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal>
          <h2 className="mb-10 font-display text-2xl uppercase tracking-tight text-forest sm:text-3xl">
            How It Works
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <Reveal key={step.number} delay={i * 0.1}>
              <span className="font-display text-4xl text-secondary/40">
                {step.number}
              </span>
              <h3 className="mt-3 font-display text-lg uppercase tracking-tight text-forest">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brown">
                {step.body}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="bg-forest">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-16 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl uppercase tracking-tight text-cream">
                Got a pair to sell?
              </h2>
              <p className="mt-2 max-w-md text-sm text-cream/60">
                We buy and trade sneakers in good condition. Reach out and
                let&rsquo;s talk.
              </p>
            </div>
            <Link
              href="/contact"
              className="shrink-0 rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-105 hover:shadow-lg"
            >
              Get In Touch
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
