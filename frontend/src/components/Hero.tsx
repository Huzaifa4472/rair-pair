"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import Link from "next/link";
import { useRef } from "react";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const hintOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const video = videoRef.current;
    if (!video || video.readyState < 1 || !video.duration) return;
    const time = Math.min(video.duration, Math.max(0, progress * video.duration));
    if (typeof video.fastSeek === "function") {
      video.fastSeek(time);
    } else {
      video.currentTime = time;
    }
  });

  return (
    <section ref={containerRef} className="relative h-[320vh] bg-primary">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <video
          ref={videoRef}
          src="/videos/rare-pair-scrub.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end gap-5 px-6 pb-16 sm:pb-20"
        >
          <motion.p
            variants={item}
            className="inline-block w-fit rounded-full bg-secondary px-4 py-1.5 font-display text-xs uppercase tracking-[0.3em] text-cream shadow-sm"
          >
            Secondhand &middot; Authenticated &middot; One of one
          </motion.p>
          <motion.h1
            variants={item}
            className="max-w-2xl font-display text-4xl uppercase leading-[0.95] text-cream drop-shadow-sm sm:text-6xl"
          >
            Someone&rsquo;s old pair.
            <br />
            Your <span className="text-secondary">rare</span> find.
          </motion.h1>
          <motion.p variants={item} className="max-w-md text-base text-cream/80 sm:text-lg">
            Rare Pair digs through the racks so you don&rsquo;t have to.
            Curated thrifted sneakers, checked for authenticity, sold at
            prices that still feel like a steal.
          </motion.p>
          <motion.div variants={item} className="flex flex-wrap gap-4 pt-2">
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/shop"
                className="block rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-shadow hover:shadow-lg"
              >
                Shop The Drop
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/about"
                className="block rounded-full border border-cream/30 px-6 py-3 font-display text-sm uppercase tracking-wide text-cream transition-colors hover:border-secondary hover:text-secondary"
              >
                Our Story
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-2 text-cream/70 sm:flex"
        >
          <span className="[writing-mode:vertical-lr] text-[10px] uppercase tracking-[0.3em]">
            Scroll
          </span>
          <motion.svg
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="M2 5l6 6 6-6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        </motion.div>
      </div>
    </section>
  );
}
