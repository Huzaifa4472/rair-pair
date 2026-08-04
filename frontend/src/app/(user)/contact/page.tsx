import type { Metadata } from "next";
import { Suspense } from "react";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Contact — Rare Pair",
  description: "Get in touch with Rare Pair to buy, sell, or ask about a pair.",
};

const socials = [
  { label: "Instagram", handle: "@rarepair", href: "#" },
  { label: "Depop", handle: "@rarepair", href: "#" },
  { label: "Email", handle: "hello@rarepair.shop", href: "mailto:hello@rarepair.shop" },
];

const reassurances = [
  {
    title: "Fast Replies",
    body: "Most messages get answered within 24 hours, not a week.",
    icon: (
      <path
        d="M8 4v4l2.5 2.5M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: "A Real Person",
    body: "You're talking to the person who actually sourced the pair.",
    icon: (
      <path
        d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-5 7c0-2.8 2.2-5 5-5s5 2.2 5 5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: "Local & Shipped",
    body: "Grab it nearby or have it shipped anywhere nationwide.",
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
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <p className="font-display text-xs uppercase tracking-[0.3em] text-secondary">
          Get In Touch
        </p>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-tight text-forest sm:text-5xl">
          Let&rsquo;s Talk Sneakers
        </h1>
        <p className="mt-3 max-w-xl text-brown">
          Want to buy a pair, sell one, or just ask about sizing? Send a
          message or find us on socials.
        </p>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-8 border-y border-paper py-8 sm:grid-cols-3">
        {reassurances.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.1} className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-beige text-secondary">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                {item.icon}
              </svg>
            </span>
            <div>
              <p className="font-display text-sm uppercase tracking-tight text-forest">
                {item.title}
              </p>
              <p className="mt-1 text-sm leading-snug text-brown/80">
                {item.body}
              </p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <Reveal delay={0.1}>
          <Suspense fallback={null}>
            <ContactForm />
          </Suspense>
        </Reveal>

        <Reveal delay={0.18} className="space-y-6">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-secondary to-[#a8501f] p-6 shadow-[0_16px_32px_-16px_rgba(212,106,45,0.5)]">
            <div className="pointer-events-none absolute -bottom-10 left-[-10%] h-40 w-40 rounded-full bg-cream/10 blur-2xl" />
            <h2 className="relative font-display text-sm uppercase tracking-wide text-cream">
              Find Us
            </h2>
            <ul className="relative mt-4 space-y-3 text-sm">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    className="flex items-center justify-between text-cream/85 transition-colors hover:text-forest"
                  >
                    <span className="uppercase tracking-wide">
                      {social.label}
                    </span>
                    <span className="text-cream/55">{social.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-secondary to-[#a8501f] p-6 text-sm text-cream/90 shadow-[0_16px_32px_-16px_rgba(212,106,45,0.5)]">
            Based locally, shipping nationwide. Most messages get a reply
            within 24 hours.
          </div>
        </Reveal>
      </div>
    </div>
  );
}
