import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  inverse?: boolean;
  compact?: boolean;
  linked?: boolean;
  className?: string;
}

/** Small square seal: three shanashil lines and one gold dot. */
export function QiraSeal({
  inverse = false,
  className,
}: {
  inverse?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-8 w-8 shrink-0", className)} aria-hidden="true">
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        className={inverse ? "text-gold-light/70" : "text-forest/45"}
      />
      <path
        d="M13 6v28M18.5 6v28M24 6v28"
        stroke="currentColor"
        strokeWidth="1"
        className={inverse ? "text-gold-light" : "text-forest"}
      />
      <circle cx="30.5" cy="29.5" r="2.1" className="fill-gold" />
    </svg>
  );
}

export function BrandMark({
  inverse = false,
  compact = false,
  linked = true,
  className,
}: BrandMarkProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-3", className)} aria-label="قِرى | QIRA">
      <QiraSeal inverse={inverse} />
      {!compact && (
        <span className="flex flex-col items-start leading-none">
          <span
            className={cn(
              "relative font-display text-[1.875rem] font-bold leading-[1.05]",
              inverse ? "text-ivory" : "text-forest",
            )}
          >
            قِرى
            <span
              aria-hidden="true"
              className="absolute -top-[0.04em] right-[0.12em] flex gap-[0.15em]"
            >
              <span className="block h-[0.12em] w-[0.12em] rounded-full bg-gold" />
              <span className="block h-[0.12em] w-[0.12em] rounded-full bg-gold" />
            </span>
          </span>
          <span
            className={cn(
              "mt-1 font-latin text-[0.72rem] font-normal tracking-[0.34em]",
              inverse ? "text-gold-light" : "text-gold-deep",
            )}
          >
            QIRA
          </span>
        </span>
      )}
    </span>
  );

  return linked ? (
    <Link to="/" aria-label="قِرى — الصفحة الرئيسية">
      {content}
    </Link>
  ) : (
    content
  );
}
