import type { InvitationTemplate } from "@/data/templates";
import { cn } from "@/lib/utils";

interface InvitationArtworkProps {
  template: InvitationTemplate;
  className?: string;
  /** Show the quiet "open the invitation" cue used on the homepage hero. */
  openingCue?: boolean;
}

function SealLines({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("h-[9cqw] w-[9cqw] min-h-7 min-w-7", className)}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        fill="none"
        stroke="var(--art-accent)"
        strokeWidth="1"
        opacity="0.65"
      />
      <path d="M13 6v28M18.5 6v28M24 6v28" stroke="var(--art-accent)" strokeWidth="1" />
      <circle cx="30.5" cy="29.5" r="2.1" fill="var(--art-accent)" />
    </svg>
  );
}

function Medallion({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="var(--art-accent)"
    >
      {/* Eight quiet petals around a centre — a rosette, not a star. */}
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          cx="60"
          cy="34"
          rx="11"
          ry="24"
          strokeWidth="0.9"
          opacity="0.75"
          transform={`rotate(${i * 45} 60 60)`}
        />
      ))}
      <circle cx="60" cy="60" r="17" strokeWidth="0.8" opacity="0.7" />
      <circle cx="60" cy="60" r="2.6" fill="var(--art-accent)" stroke="none" />
    </svg>
  );
}

function Names({
  template,
  align = "center",
}: {
  template: InvitationTemplate;
  align?: "center" | "start";
}) {
  return (
    <div className={cn("artwork-names", align === "center" ? "text-center" : "text-start")}>
      <span className="block">{template.names[0]}</span>
      <span className="my-[0.08em] block font-latin text-[0.52em] font-normal italic text-[var(--art-accent)]">
        &amp;
      </span>
      <span className="block">{template.names[1]}</span>
    </div>
  );
}

function Meta({
  template,
  align = "center",
}: {
  template: InvitationTemplate;
  align?: "center" | "start";
}) {
  return (
    <div className={cn("artwork-meta", align === "center" ? "text-center" : "text-start")}>
      <p>{template.dateAr}</p>
      <p>{template.venueAr}</p>
    </div>
  );
}

export function InvitationArtwork({
  template,
  className,
  openingCue = false,
}: InvitationArtworkProps) {
  return (
    <div className={cn("template-artwork", `artwork-${template.artwork}`, className)}>
      {template.artwork === "baghdad" && (
        <>
          {/* Shanashil lines gathered at one edge, names given the rest of the sheet. */}
          <div
            className="shanashil-lines absolute inset-y-0 start-0 w-[16%] opacity-80"
            aria-hidden="true"
          />
          <div
            className="absolute inset-y-[7%] start-[16%] w-px bg-[var(--art-accent)] opacity-50"
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full flex-col px-[13%] py-[11%] ps-[24%]">
            <p className="artwork-kicker">يتشرف آل العروسين بدعوتكم</p>
            <div className="mt-auto">
              <Names template={template} align="start" />
              <div className="my-[7%] h-px w-16 bg-[var(--art-accent)] opacity-70" />
              <Meta template={template} align="start" />
            </div>
            {openingCue ? (
              <p className="artwork-meta mt-[10%] flex items-center gap-3 text-[var(--art-soft)]">
                افتح الدعوة
                <span
                  aria-hidden="true"
                  className="inline-block h-px w-10 bg-[var(--art-accent)]"
                />
              </p>
            ) : (
              <SealLines className="mt-[10%]" />
            )}
          </div>
        </>
      )}

      {template.artwork === "jasmine" && (
        <>
          {/* One real jasmine photograph entering from the corner; the rest is empty paper. */}
          <img
            data-q9="d" draggable={false} suppressHydrationWarning
            alt=""
            aria-hidden="true"
            className="absolute -end-[18%] -top-[6%] h-[52%] w-[88%] object-cover opacity-90 [filter:saturate(0.55)_brightness(1.06)] [mask-image:radial-gradient(ellipse_72%_72%_at_72%_28%,black_38%,transparent_74%)]"
          />
          <div className="relative z-10 flex h-full flex-col px-[11%] py-[11%]">
            <p className="artwork-kicker">دعوة زفاف</p>
            <div className="mt-auto">
              <Names template={template} align="start" />
              <div className="my-[7%] h-px w-16 bg-[var(--art-accent)] opacity-60" />
              <Meta template={template} align="start" />
            </div>
          </div>
        </>
      )}

      {template.artwork === "arabesque" && (
        <div className="relative z-10 flex h-full flex-col items-center px-[11%] py-[13%] text-center">
          <Medallion className="w-[34%] max-w-28" />
          <div className="mt-auto">
            <Names template={template} />
            <div className="mx-auto my-[8%] h-px w-16 bg-[var(--art-accent)] opacity-60" />
            <Meta template={template} />
          </div>
          <p className="artwork-kicker mt-[10%]">دعوة زفاف</p>
        </div>
      )}

      {template.artwork === "palm" && (
        <>
          <svg
            viewBox="0 0 360 520"
            preserveAspectRatio="xMidYMin slice"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
            fill="none"
            stroke="var(--art-accent)"
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M360 ${-20 + i * 34} Q ${250 - i * 22} ${60 + i * 30} ${150 - i * 18} ${190 + i * 26}`}
                strokeWidth="1"
                opacity={0.75 - i * 0.11}
              />
            ))}
          </svg>
          <div className="relative z-10 flex h-full flex-col px-[11%] py-[11%]">
            <div className="mt-auto">
              <Names template={template} align="start" />
              <div className="my-[7%] h-px w-16 bg-[var(--art-accent)] opacity-60" />
              <Meta template={template} align="start" />
            </div>
          </div>
        </>
      )}

      {template.artwork === "mirror" && (
        <>
          <div
            className="shanashil-lines absolute inset-y-[9%] end-[10%] w-[22%] opacity-55"
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full flex-col justify-center px-[12%] py-[11%]">
            <p className="artwork-kicker mb-[9%]">دعوة زفاف</p>
            <Names template={template} align="start" />
            <div className="my-[8%] h-px w-16 bg-[var(--art-accent)] opacity-60" />
            <Meta template={template} align="start" />
          </div>
        </>
      )}

      {template.artwork === "document" && (
        <div className="relative z-10 flex h-full flex-col px-[11%] py-[10%] text-center">
          <div className="flex items-start justify-between text-[0.62rem] leading-relaxed text-[var(--art-accent)]">
            <span>وثيقة رقم ١٤٤٧ / ٠١٨</span>
            <span>حرّرت في بغداد</span>
          </div>
          <p className="artwork-kicker mt-[8%]">وثيقة دعوة</p>
          <div className="mt-auto">
            <Names template={template} />
            <div className="mx-auto my-[7%] h-px w-16 bg-[var(--art-accent)] opacity-60" />
            <Meta template={template} />
          </div>
          <div className="mt-[9%] flex items-end justify-between">
            <span className="text-start text-[0.62rem] leading-relaxed text-[var(--art-accent)]">
              البند الأول: الحكاية
              <br />
              البند الرابع: توقيع الضيف
            </span>
            <span className="grid h-12 w-12 rotate-[-7deg] place-items-center rounded-full border border-[var(--art-accent)]">
              <SealLines className="!h-6 !w-6 min-h-0 min-w-0" />
            </span>
          </div>
        </div>
      )}

      {template.artwork === "chest" && (
        <div className="relative z-10 flex h-full flex-col px-[11%] py-[10%] text-center">
          <p className="artwork-kicker">صندوق الجهاز</p>
          <div className="mx-auto mt-[8%] w-full max-w-[11rem] space-y-2" aria-hidden="true">
            {["درج الرسائل", "درج الموعد", "درج مفتاحك"].map((plate) => (
              <div
                key={plate}
                className="flex items-center justify-between border border-[var(--art-accent)]/50 px-3 py-1.5 text-[0.62rem] text-[var(--art-accent)]"
              >
                <span>{plate}</span>
                <span className="h-2.5 w-2.5 rounded-full border border-[var(--art-accent)]" />
              </div>
            ))}
          </div>
          <div className="mt-auto">
            <Names template={template} />
            <div className="mx-auto my-[7%] h-px w-16 bg-[var(--art-accent)] opacity-60" />
            <Meta template={template} />
          </div>
        </div>
      )}

      {template.artwork === "layers" && (
        <div className="relative z-10 flex h-full flex-col px-[11%] py-[10%] text-center">
          <p className="artwork-kicker">دفتر الحكاية</p>
          <div className="relative mx-auto mt-[10%] w-full max-w-[10rem]" aria-hidden="true">
            <div className="absolute inset-x-3 top-2 h-full border border-[var(--art-accent)]/30 bg-white/20" />
            <div className="absolute inset-x-1.5 top-1 h-full border border-[var(--art-accent)]/40 bg-white/30" />
            <div className="relative border border-[var(--art-accent)]/60 bg-[var(--art-bg)] px-3 py-4 text-[0.62rem] leading-relaxed text-[var(--art-accent)]">
              الصفحة الأولى: الحكاية
              <br />
              الصفحة الأخيرة: حضورك
            </div>
          </div>
          <div className="mt-auto">
            <Names template={template} />
            <div className="mx-auto my-[7%] h-px w-16 bg-[var(--art-accent)] opacity-60" />
            <Meta template={template} />
          </div>
        </div>
      )}

      {template.artwork === "noor" && (
        <>
          <svg
            viewBox="0 0 360 520"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
            stroke="var(--art-accent)"
          >
            {Array.from({ length: 17 }, (_, i) => {
              const x = 28 + i * 19;
              return (
                <path
                  key={i}
                  d={`M${x} 0V${150 + (i % 4) * 26}`}
                  strokeWidth="0.8"
                  opacity={0.16 + (i % 3) * 0.1}
                />
              );
            })}
          </svg>
          <div className="relative z-10 flex h-full flex-col items-center px-[11%] py-[12%] text-center">
            <SealLines />
            <div className="mt-auto">
              <Names template={template} />
              <div className="mx-auto my-[8%] h-px w-16 bg-[var(--art-accent)] opacity-60" />
              <Meta template={template} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
