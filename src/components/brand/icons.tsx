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

function lineIcon(paths: React.ReactNode) {
  return function LineIcon({ className }: { className?: string }) {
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
        {paths}
      </svg>
    );
  };
}

export const CheckLine = lineIcon(<path d="M4 12.5l5 5L20 6.5" />);
export const PlusLine = lineIcon(<path d="M12 4v16M4 12h16" />);
export const MinusLine = lineIcon(<path d="M4 12h16" />);
export const ClockLine = lineIcon(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7v5l3.5 2" />
  </>,
);
export const CalendarLine = lineIcon(
  <>
    <rect x="3.5" y="5" width="17" height="16" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </>,
);
export const UsersLine = lineIcon(
  <>
    <circle cx="9" cy="8.5" r="3.5" />
    <path d="M3 20c.8-3.2 3-4.8 6-4.8s5.2 1.6 6 4.8M16 5.6a3.5 3.5 0 0 1 0 5.8M18.4 15.5c1.4.7 2.3 2.1 2.7 4.5" />
  </>,
);
export const ImagesLine = lineIcon(
  <>
    <rect x="3.5" y="5" width="17" height="14" />
    <circle cx="9" cy="10" r="1.8" />
    <path d="M4 17l5-4.5 3.5 3L16 12l4.5 4" />
  </>,
);
export const PhoneLine = lineIcon(
  <>
    <rect x="7" y="2.5" width="10" height="19" />
    <path d="M10.5 18.8h3" />
  </>,
);
export const EyeLine = lineIcon(
  <>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </>,
);
export const EyeOffLine = lineIcon(
  <>
    <path d="M4 4l16 16M9.9 6.2A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a17.4 17.4 0 0 1-3.2 3.7M6 8.4A16.8 16.8 0 0 0 2.5 12S6 18 12 18c1.5 0 2.8-.4 4-1" />
  </>,
);
export const LockLine = lineIcon(
  <>
    <rect x="5" y="10.5" width="14" height="10" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 15v2" />
  </>,
);
export const ShieldLine = lineIcon(
  <>
    <path d="M12 3l7 2.5V11c0 4.8-3 8.2-7 10-4-1.8-7-5.2-7-10V5.5Z" />
    <path d="M9 11.5l2.2 2.2L15.5 9.5" />
  </>,
);
export const InfoLine = lineIcon(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5M12 7.8v.2" />
  </>,
);
export const ArrowBackLine = lineIcon(<path d="M4 12h16M14 6l6 6-6 6" />);
