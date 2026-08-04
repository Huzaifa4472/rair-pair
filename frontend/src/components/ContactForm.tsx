"use client";

import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

const inputClasses =
  "mt-1.5 w-full rounded-lg border border-paper bg-cream px-4 py-2.5 text-charcoal placeholder:text-brown/40 outline-none transition-colors focus:border-secondary";

export default function ContactForm() {
  const searchParams = useSearchParams();
  const item = searchParams.get("item");
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative overflow-hidden rounded-2xl bg-beige p-8 text-center shadow-[0_1px_2px_rgba(38,38,38,0.06)]"
      >
        <div className="pointer-events-none absolute -top-16 right-[-10%] h-56 w-56 rounded-full bg-secondary/10 blur-3xl" />
        <div className="relative mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary/15">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-secondary"
            />
          </svg>
        </div>
        <p className="relative font-display text-lg uppercase tracking-tight text-secondary">
          Message sent
        </p>
        <p className="relative mt-2 text-sm text-brown">
          Thanks for reaching out &mdash; we&rsquo;ll get back to you within
          a day or two.
        </p>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
      className="relative space-y-5 overflow-hidden rounded-2xl bg-beige p-6 shadow-[0_1px_2px_rgba(38,38,38,0.06)] sm:p-8"
    >
      <div className="pointer-events-none absolute -top-20 right-[-15%] h-64 w-64 rounded-full bg-secondary/10 blur-3xl" />

      <div className="relative">
        <label htmlFor="name" className="text-xs uppercase tracking-wide text-brown">
          Name
        </label>
        <input id="name" name="name" type="text" required className={inputClasses} />
      </div>
      <div className="relative">
        <label htmlFor="email" className="text-xs uppercase tracking-wide text-brown">
          Email
        </label>
        <input id="email" name="email" type="email" required className={inputClasses} />
      </div>
      <div className="relative">
        <label htmlFor="message" className="text-xs uppercase tracking-wide text-brown">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          defaultValue={item ? `Hey, is the ${item} still available?` : ""}
          className={`${inputClasses} resize-none`}
        />
      </div>
      <button
        type="submit"
        className="relative w-full rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg sm:w-auto"
      >
        Send Message
      </button>
    </form>
  );
}
