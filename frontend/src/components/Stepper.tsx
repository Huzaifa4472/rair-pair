export default function Stepper({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <div className="flex items-start">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm transition-colors ${
                  done
                    ? "bg-secondary text-cream"
                    : active
                      ? "bg-forest text-cream ring-4 ring-forest/15"
                      : "bg-beige text-brown/60"
                }`}
              >
                {done ? (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3 8.5l3 3 7-7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`hidden whitespace-nowrap text-[10px] uppercase tracking-wide sm:block ${
                  active || done ? "text-forest" : "text-brown/50"
                }`}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 ? (
              <div
                className={`mx-2 mb-5 h-px flex-1 sm:mb-6 ${done ? "bg-secondary" : "bg-paper"}`}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
