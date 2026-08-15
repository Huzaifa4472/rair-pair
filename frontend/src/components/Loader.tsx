import Image from "next/image";

const sizes = {
  sm: { box: "h-9 w-9", gap: "gap-2.5", text: "text-[9px]" },
  md: { box: "h-16 w-16", gap: "gap-4", text: "text-xs" },
};

export default function Loader({
  label = "Loading",
  size = "md",
  className = "py-24",
}: {
  label?: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const { box, gap, text } = sizes[size];

  return (
    <div className={`flex flex-col items-center justify-center ${gap} ${className}`}>
      <div className={`relative ${box}`}>
        <Image src="/logo.png" alt="" fill className="object-contain opacity-10" />
        <div className="absolute inset-0 animate-logo-fill">
          <Image src="/logo.png" alt="Rare Pair" fill className="object-contain" />
        </div>
      </div>
      <p className={`font-display ${text} uppercase tracking-[0.3em] text-brown/60`}>{label}</p>
    </div>
  );
}
