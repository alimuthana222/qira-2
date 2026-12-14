import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  inverse?: boolean;
  compact?: boolean;
  linked?: boolean;
  className?: string;
}

export function BrandMark({ inverse = false, compact = false, linked = true, className }: BrandMarkProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-3", className)} aria-label="قِرى | QIRA">
      <svg viewBox="0 0 44 44" className="h-10 w-10 shrink-0" aria-hidden="true">
        <path
          d="M22 2 28.5 9.5 39 8l-1.5 10.5L42 25l-10.5 4L30 39.5 19.5 38 13 42 9 31.5 2 25l6.5-8L8 6.5 18.5 8Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className={inverse ? "text-gold" : "text-gold-deep"}
        />
        <path
          d="M29.5 15.5c-2-2-5-3-8-2.2-4.4 1-7.2 5-6.4 9.3.8 4.4 5 7 9.4 6.1 3-.6 5.2-2.8 6-5.5.5-1.8.3-3.8-.5-5.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className={inverse ? "text-ivory" : "text-forest"}
        />
        <circle cx="18.5" cy="10" r="1" fill="currentColor" className="text-gold" />
        <circle cx="23.5" cy="10" r="1" fill="currentColor" className="text-gold" />
        <path d="m27 29 5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={inverse ? "text-ivory" : "text-forest"} />
      </svg>
      {!compact && (
        <span className="flex flex-col items-start leading-none">
          <span className={cn("font-display text-[1.8rem] font-semibold", inverse ? "text-ivory" : "text-forest")}>قِرى</span>
          <span className={cn("mt-1 font-latin text-[0.58rem] font-semibold tracking-[0.32em]", inverse ? "text-gold-light" : "text-gold-deep")}>QIRA</span>
        </span>
      )}
    </span>
  );

  return linked ? <Link to="/" aria-label="قِرى — الصفحة الرئيسية">{content}</Link> : content;
}
