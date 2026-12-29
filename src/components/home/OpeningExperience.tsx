import { useEffect, useMemo, useState } from "react";

/*
 * Live opening ritual + system demo.
 * The guest presses the QIRA seal, the shanashil doors part, and the
 * invitation, countdown, RSVP and guest-care numbers respond in place.
 * Sample data only — nothing is sent anywhere.
 */

const EVENT_AT = new Date("2027-05-08T19:00:00+03:00").getTime();

function useCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const diff = Math.max(0, EVENT_AT - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1_000) % 60,
  };
}

function SealMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M17 10v28M24 10v28M31 10v28" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="38.5" cy="38.5" r="2.6" fill="currentColor" />
    </svg>
  );
}

type RsvpState = "idle" | "attending" | "declined" | "sent";

export function OpeningExperience() {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const beginOpen = () => {
    setOpen(true);
    window.setTimeout(() => setRevealed(true), 650);
  };
  const [rsvp, setRsvp] = useState<RsvpState>("idle");
  const [companions, setCompanions] = useState(0);
  const { days, hours, minutes, seconds } = useCountdown();

  const stats = useMemo(() => {
    const sent = rsvp === "sent";
    return {
      confirmed: 128 + (sent ? 1 + companions : 0),
      pending: 42 - (sent ? 1 : 0),
      declined: 9,
    };
  }, [rsvp, companions]);

  const doorBase =
    "absolute inset-y-0 z-10 w-1/2 overflow-hidden [backface-visibility:hidden] transition-transform duration-[1900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

  return (
    <div className="overflow-hidden rounded-[2rem] border border-border bg-paper shadow-soft">
      {/* The door */}
      <div dir="ltr" className="relative aspect-[4/5] [perspective:1400px] sm:aspect-[5/5]">
        {/* Invitation behind the doors */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center bg-ivory px-8 text-center transition-all duration-[1600ms] ease-out motion-reduce:transition-none ${
            revealed ? "scale-100 opacity-100 blur-0" : "scale-[0.94] opacity-70 blur-[3px]"
          }`}
        >
          <p className="text-sm tracking-[0.35em] text-gold">دعوة زفاف</p>
          <p className="mt-5 font-display text-5xl font-bold leading-snug text-forest sm:text-6xl">
            مريم <span className="text-gold">&amp;</span> حسن
          </p>
          <span className="mt-6 h-px w-24 bg-gold/60" aria-hidden="true" />
          <p className="mt-6 text-base leading-8 text-muted-foreground">
            السبت، ٨ أيار ٢٠٢٧ · السابعة مساءً
            <br />
            دار المرجان · بغداد
          </p>
          <div className="mt-8 grid grid-cols-4 gap-2" dir="ltr">
            {[
              [days, "يوم"],
              [hours, "ساعة"],
              [minutes, "دقيقة"],
              [seconds, "ثانية"],
            ].map(([value, label]) => (
              <div
                key={label as string}
                className="min-w-16 rounded-2xl border border-border bg-paper px-3 py-2.5"
              >
                <p className="font-display text-2xl font-bold tabular-nums text-forest">
                  {String(value).padStart(2, "0")}
                </p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Shanashil doors */}
        <div
          aria-hidden="true"
          className={`${doorBase} right-0 origin-right shadow-[-18px_0_36px_rgb(42_27_34/0.35)] ${open ? "[transform:rotateY(102deg)]" : "[transform:rotateY(0deg)]"}`}
        >
          <img
            src={`${import.meta.env.BASE_URL}images/identity/shanashil-shadow.svg?v=3`}
            alt=""
            className="absolute left-0 top-0 h-full w-[200%] max-w-none -translate-x-1/2 object-cover"
          />
          <div className="absolute inset-0 bg-forest/45" />
          <div className="shanashil-lattice absolute inset-0 opacity-50" />
        </div>
        <div
          aria-hidden="true"
          className={`${doorBase} left-0 origin-left shadow-[18px_0_36px_rgb(42_27_34/0.35)] ${open ? "[transform:rotateY(-102deg)]" : "[transform:rotateY(0deg)]"}`}
        >
          <img
            src={`${import.meta.env.BASE_URL}images/identity/shanashil-shadow.svg?v=3`}
            alt=""
            className="absolute left-0 top-0 h-full w-[200%] max-w-none object-cover"
          />
          <div className="absolute inset-0 bg-forest/45" />
          <div className="shanashil-lattice absolute inset-0 opacity-50" />
        </div>

        {/* Light through the parting doors */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-1/2 z-[5] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#f7e3c8]/90 to-transparent blur-md transition-all duration-[1700ms] ease-out motion-reduce:transition-none ${
            open ? "w-40 opacity-0" : "w-1 opacity-80"
          }`}
        />
        {open &&
          [12, 26, 41, 55, 68, 80, 90].map((left, i) => (
            <span
              key={left}
              aria-hidden="true"
              className="qira-dust pointer-events-none absolute bottom-[18%] z-[6] h-1.5 w-1.5 rounded-full bg-[#e8c9a0]"
              style={{ left: `${left}%`, animationDelay: `${i * 0.55}s` }}
            />
          ))}
        {rsvp === "sent" &&
          [8, 18, 30, 44, 57, 69, 81, 92].map((left, i) => (
            <span
              key={left}
              aria-hidden="true"
              className="qira-petal pointer-events-none absolute top-0 z-20 h-3.5 w-2.5 rounded-[60%_0_60%_0] bg-gold/80"
              style={{ left: `${left}%`, animationDelay: `${i * 0.28}s` }}
            />
          ))}

        {/* Seal button */}
        {!open && (
          <button
            type="button"
            onClick={beginOpen}
            className="group absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 text-ivory"
            aria-label="اضغط الختم لفتح الدعوة"
          >
            <span className="relative flex h-24 w-24 items-center justify-center rounded-full border border-ivory/50 bg-forest/55 backdrop-blur-sm transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none">
              <span aria-hidden="true" className="qira-seal-ring absolute inset-0 rounded-full border border-ivory/70" />
              <SealMark className="h-12 w-12 text-ivory" />
            </span>
            <span className="font-display text-2xl font-bold">اضغط الختم</span>
            <span className="text-sm text-ivory/80">باب شناشيل يفتح بالضوء</span>
          </button>
        )}
      </div>

      {/* System demo under the invitation */}
      <div className="border-t border-border px-6 py-6 sm:px-8">
        {rsvp !== "sent" ? (
          <div>
            <p className="font-display text-xl font-bold text-forest">تأكيد الحضور</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setRsvp("attending")}
                aria-pressed={rsvp === "attending"}
                className={`rounded-full px-6 py-3 text-base font-bold transition-colors ${
                  rsvp === "attending"
                    ? "bg-forest text-ivory"
                    : "border border-border bg-paper text-forest"
                }`}
              >
                سأحضر بإذن الله
              </button>
              <button
                type="button"
                onClick={() => setRsvp("declined")}
                aria-pressed={rsvp === "declined"}
                className={`rounded-full px-6 py-3 text-base font-bold transition-colors ${
                  rsvp === "declined"
                    ? "bg-forest text-ivory"
                    : "border border-border bg-paper text-forest"
                }`}
              >
                أعتذر
              </button>
              {rsvp === "attending" && (
                <span className="flex items-center gap-3 text-base text-muted-foreground">
                  المرافقون
                  <span className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="تقليل المرافقين"
                      onClick={() => setCompanions((c) => Math.max(0, c - 1))}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-lg text-forest"
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center font-bold tabular-nums text-forest">
                      {companions}
                    </span>
                    <button
                      type="button"
                      aria-label="زيادة المرافقين"
                      onClick={() => setCompanions((c) => Math.min(4, c + 1))}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-lg text-forest"
                    >
                      +
                    </button>
                  </span>
                </span>
              )}
            </div>
            {rsvp !== "idle" && (
              <button
                type="button"
                onClick={() => setRsvp("sent")}
                className="btn-qira mt-5"
              >
                إرسال التأكيد
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-display text-xl font-bold text-forest">
              وصل تأكيدك، أهلًا بك
              {companions > 0 ? ` ومرافقيك (${companions})` : ""}
            </p>
            <div className="flex gap-5 text-base font-bold">
              <a
                className="link-qira"
                href="https://www.google.com/maps/search/?api=1&query=Baghdad"
                target="_blank"
                rel="noreferrer"
              >
                الخريطة
              </a>
              <a
                className="link-qira"
                href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=%D8%B2%D9%81%D8%A7%D9%81%20%D9%85%D8%B1%D9%8A%D9%85%20%D9%88%D8%AD%D8%B3%D9%86&dates=20270508T160000Z/20270508T200000Z"
                target="_blank"
                rel="noreferrer"
              >
                أضف للتقويم
              </a>
            </div>
          </div>
        )}

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-5 text-center">
          {[
            [stats.confirmed, "أكّدوا الحضور"],
            [stats.pending, "بانتظار الرد"],
            [stats.declined, "اعتذروا"],
          ].map(([value, label]) => (
            <div key={label as string}>
              <dt className="order-2 text-sm text-muted-foreground">{label}</dt>
              <dd className="font-display text-3xl font-bold tabular-nums text-forest">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          تجربة حية بأسماء وأرقام تجريبية — هكذا تصل الدعوة ضيوفكما، وهكذا تصلكما أجوبتهم.
        </p>
      </div>
    </div>
  );
}
