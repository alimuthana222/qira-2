import { cn } from "@/lib/utils";

/**
 * Hand-drawn thin icons for QIRA, kept deliberately few.
 * One stroke weight, square caps, no library look.
 */
export function ArrowThin({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="square"
      className={cn("h-5 w-5 shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M20 12H4M10 6l-6 6 6 6" />
    </svg>
  );
}

export function MenuLines({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="square"
      className={cn("h-6 w-6", className)}
      aria-hidden="true"
    >
      {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 8h18M3 16h12" />}
    </svg>
  );
}
