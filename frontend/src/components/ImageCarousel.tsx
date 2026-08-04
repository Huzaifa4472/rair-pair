"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/lib/products";
import ShoeGraphic from "./ShoeGraphic";

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path
        d={direction === "left" ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function VideoSlide({ src, playing }: { src: string; playing: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      video.play().catch(() => {});
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [playing]);

  return (
    <video
      ref={videoRef}
      src={src}
      className="h-full w-full object-cover"
      loop
      muted
      playsInline
      preload="metadata"
    />
  );
}

function Slide({ slide, playing }: { slide: MediaItem; playing: boolean }) {
  if (slide.type === "video") {
    return <VideoSlide src={slide.src} playing={playing} />;
  }

  if (slide.type === "image") {
    return (
      <div className="relative h-full w-full">
        <Image
          src={slide.src}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 500px"
          className="object-cover"
        />
        {slide.original ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-forest/85 px-2.5 py-1 text-[10px] uppercase tracking-wide text-cream backdrop-blur">
            Original Product
          </span>
        ) : null}
      </div>
    );
  }

  return <ShoeGraphic accent={slide.value} className="h-full w-full" />;
}

export default function ImageCarousel({
  slides,
  className = "",
}: {
  slides: MediaItem[];
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  const go = (delta: number) => {
    setIndex((i) => (i + delta + slides.length) % slides.length);
  };

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {slides.map((slide, i) => (
        <motion.div
          key={i}
          className="absolute inset-0"
          initial={false}
          animate={{ opacity: i === index ? 1 : 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          style={{ pointerEvents: "none" }}
        >
          <Slide slide={slide} playing={hovered && i === index} />
        </motion.div>
      ))}

      {slides.length > 1 ? (
        <>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              go(-1);
            }}
            aria-label="Previous photo"
            className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-forest opacity-0 shadow-sm transition-opacity duration-200 hover:bg-white group-hover:opacity-100"
          >
            <Arrow direction="left" />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              go(1);
            }}
            aria-label="Next photo"
            className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-forest opacity-0 shadow-sm transition-opacity duration-200 hover:bg-white group-hover:opacity-100"
          >
            <Arrow direction="right" />
          </button>

          <div className="pointer-events-none absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {slides.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? "w-4 bg-white" : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
