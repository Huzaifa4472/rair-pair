export default function ShoeGraphic({
  accent,
  className = "",
}: {
  accent: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${accent} ${className}`}
    >
      <svg
        viewBox="0 0 200 120"
        className="h-2/3 w-2/3 text-black/25 mix-blend-overlay"
        fill="currentColor"
      >
        <path d="M15 95c-4 0-7-3-7-7 0-3 2-6 5-7l20-8c6-13 18-24 33-29 12-4 18-13 22-22 3-6 10-9 16-6l38 18c9 4 15 12 16 22l1 9 22 6c6 2 10 8 9 14-1 5-6 9-11 9H15z" />
      </svg>
      <span className="absolute bottom-2 right-3 font-display text-[10px] uppercase tracking-widest text-cream/60">
        Photo coming soon
      </span>
    </div>
  );
}
