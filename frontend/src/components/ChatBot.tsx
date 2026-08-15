"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { initialBotMessage, productLabel, type ChatMessage } from "@/lib/chatbot";
import CartThumbnail from "@/components/CartThumbnail";
import { formatPrice, formatSizes, type Product } from "@/lib/products";
import { chatbotService } from "@/services/chatbot.service";

function ProductChatCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/shop/${product.slug}`}
      className="flex items-center gap-3 rounded-2xl border border-paper bg-cream p-2.5 shadow-sm transition-colors hover:border-secondary"
    >
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg">
        <CartThumbnail product={product} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold uppercase tracking-wide text-forest">
          {productLabel(product)}
        </p>
        <p className="text-xs text-brown/70">
          Size {formatSizes(product)} &middot; {formatPrice(product.price)}
        </p>
      </div>
      <span className="shrink-0 text-xs font-display uppercase tracking-wide text-secondary">
        View &rarr;
      </span>
    </Link>
  );
}

function ChatDotsIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M4 5.5A3.5 3.5 0 0 1 7.5 2h9A3.5 3.5 0 0 1 20 5.5v7A3.5 3.5 0 0 1 16.5 16H10l-4.5 4v-4H7.5A3.5 3.5 0 0 1 4 12.5v-7z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="8.5" cy="9" r="1.1" fill="currentColor" />
      <circle cx="12" cy="9" r="1.1" fill="currentColor" />
      <circle cx="15.5" cy="9" r="1.1" fill="currentColor" />
    </svg>
  );
}

function SparkBubbleIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2.5c.6 4.3 1.6 6.9 3 8.3s4 2.4 8.3 3c-4.3.6-6.9 1.6-8.3 3s-2.4 4-3 8.3c-.6-4.3-1.6-6.9-3-8.3s-4-2.4-8.3-3c4.3-.6 6.9-1.6 8.3-3s2.4-4 3-8.3z"
        fill="currentColor"
      />
      <path
        d="M19 2v3.2M17.4 3.6h3.2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M5 18.5v2.8M3.6 19.9h2.8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([initialBotMessage]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, typing]);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setTyping(true);
    try {
      const reply = await chatbotService.ask(text);
      setMessages((m) => [...m, { role: "bot", text: reply.text, products: reply.products }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "bot", text: "Sorry, something went wrong on my end — try again in a moment." },
      ]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 w-[calc(100vw-2.5rem)] max-w-sm overflow-hidden rounded-3xl border border-paper bg-cream shadow-[0_24px_60px_-12px_rgba(38,38,38,0.4)]"
          >
            <div className="relative overflow-hidden bg-forest px-5 py-4">
              <div className="pointer-events-none absolute -top-10 right-[-10%] h-32 w-32 rounded-full bg-secondary/20 blur-2xl" />
              <div className="relative flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-cream">
                  <SparkBubbleIcon size={18} />
                </span>
                <div className="flex-1">
                  <p className="font-display text-sm uppercase tracking-tight text-cream">
                    Ask Rare Pair
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-cream/60">
                    <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                    Usually replies instantly
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M4 4l8 8M12 4l-8 8"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div
              ref={scrollRef}
              className="flex h-72 flex-col gap-3 overflow-y-auto px-4 py-4"
            >
              {messages.map((m, i) =>
                m.role === "bot" ? (
                  <div key={i} className="flex items-end gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-secondary">
                      <SparkBubbleIcon size={12} />
                    </span>
                    <div className="flex max-w-[78%] flex-col gap-2">
                      <div className="rounded-2xl rounded-bl-sm border border-paper bg-white px-4 py-2.5 text-sm leading-snug text-charcoal shadow-sm">
                        {m.text}
                      </div>
                      {m.products?.map((product) => (
                        <ProductChatCard key={product.id} product={product} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[78%] rounded-2xl rounded-br-sm bg-secondary px-4 py-2.5 text-sm leading-snug text-cream shadow-sm">
                      {m.text}
                    </div>
                  </div>
                ),
              )}
              {typing ? (
                <div className="flex items-end gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-secondary">
                    <SparkBubbleIcon size={12} />
                  </span>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-paper bg-white px-4 py-3 shadow-sm"
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-brown/50"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </motion.div>
                </div>
              ) : null}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex items-center gap-2 border-t border-paper bg-cream p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about sizing, shipping, prices..."
                className="flex-1 rounded-full border border-paper bg-white px-4 py-2 text-sm text-charcoal outline-none focus:border-secondary"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-cream transition-transform hover:scale-105 active:scale-95"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M2 8h11M8 3l5 5-5 5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat"}
        layout
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.2 }}
        className="relative flex items-center gap-2 rounded-full bg-secondary px-5 py-3.5 text-cream shadow-[0_14px_28px_-10px_rgba(212,106,45,0.6)]"
      >
        {!open ? (
          <motion.span
            className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-cream bg-forest"
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        ) : null}
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.svg
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              width="18"
              height="18"
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </motion.svg>
          ) : (
            <motion.span
              key="chat"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <ChatDotsIcon size={20} />
            </motion.span>
          )}
        </AnimatePresence>
        {!open ? (
          <span className="font-display text-sm uppercase tracking-wide">Chat</span>
        ) : null}
      </motion.button>
    </div>
  );
}
