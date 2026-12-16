/**
 * Placeholder artwork generated from a hue. Used until a real image is
 * uploaded (imageUrl). It is deliberately abstract — not a fake photo.
 */
import Image from "next/image";

export function Artwork({ hue, label, imageUrl, variant = "photo", className = "" }: {
  hue: number; label: string; imageUrl?: string | null; variant?: "photo" | "cover"; className?: string;
}) {
  if (imageUrl) {
    return <Image src={imageUrl} alt={label} fill sizes="(max-width: 768px) 100vw, 50vw" className={`object-cover lift ${className}`} />;
  }
  const a = `hsl(${hue} 45% 88%)`;
  const b = `hsl(${(hue + 40) % 360} 40% 92%)`;
  const bg = variant === "cover"
    ? `radial-gradient(circle at 30% 25%, ${a}, transparent 60%), radial-gradient(circle at 80% 90%, ${b}, transparent 55%), #f6f6f6`
    : `radial-gradient(ellipse 70% 60% at 65% 35%, ${a}, transparent 65%), radial-gradient(ellipse 80% 70% at 15% 95%, ${b}, transparent 60%), linear-gradient(180deg,#fafafa,#f2f2f2)`;
  return (
    <div role="img" aria-label={`${label} (placeholder artwork)`} className={`absolute inset-0 overflow-hidden lift ${className}`} style={{ background: bg }}>
      <svg className="absolute inset-0 h-full w-full opacity-[.12] mix-blend-soft-light" aria-hidden>
        <filter id={`n${hue}`}><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .6 0" /></filter>
        <rect width="100%" height="100%" filter={`url(#n${hue})`} />
      </svg>
      {variant === "cover" ? (
        <div className="absolute inset-0 grid place-items-center">
          <span className="display text-center px-3 text-ink/70 text-[clamp(.9rem,2vw,1.25rem)] [text-wrap:balance]">{label}</span>
        </div>
      ) : (
        <span aria-hidden className="display absolute -bottom-2 left-3 text-[clamp(4rem,14vw,9rem)] text-black/[.04] select-none">{label.slice(0, 2)}</span>
      )}
    </div>
  );
}
