import { useId } from "react";
import type { InvitationTemplate } from "@/data/templates";
import { cn } from "@/lib/utils";

interface InvitationArtworkProps {
  template: InvitationTemplate;
  className?: string;
}

function Star({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      d="M0-14 4-5 12-10 10-1 19 0 10 5 14 14 5 10 0 19-5 10-14 14-10 5-19 0-10-1-12-10-4-5Z"
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="none"
      stroke="var(--art-accent)"
      strokeWidth="1"
    />
  );
}

export function InvitationArtwork({ template, className }: InvitationArtworkProps) {
  const patternId = `pattern-${useId().replace(/:/g, "")}`;

  return (
    <div className={cn("template-artwork", `artwork-${template.artwork}`, className)}>
      <svg
        viewBox="0 0 360 680"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern id={patternId} width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M22 2 42 22 22 42 2 22Z" fill="none" stroke="var(--art-accent)" strokeWidth="0.55" opacity="0.28" />
            <circle cx="22" cy="22" r="4" fill="none" stroke="var(--art-accent)" strokeWidth="0.5" opacity="0.25" />
          </pattern>
          <radialGradient id={`${patternId}-glow`}>
            <stop offset="0" stopColor="var(--art-soft)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--art-bg)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="680" fill="var(--art-bg)" />

        {template.artwork === "baghdad" && (
          <>
            <rect width="360" height="680" fill={`url(#${patternId})`} opacity="0.35" />
            <path d="M28 680V160Q28 52 92 30Q156 52 156 160V680M204 680V160Q204 52 268 30Q332 52 332 160V680" fill="none" stroke="var(--art-accent)" strokeWidth="1.2" opacity="0.7" />
            <path d="M52 680V183Q52 92 92 68Q132 92 132 183V680M228 680V183Q228 92 268 68Q308 92 308 183V680" fill="none" stroke="var(--art-soft)" strokeWidth="0.6" opacity="0.45" />
            <path d="M156 116Q180 82 204 116M156 136Q180 102 204 136" fill="none" stroke="var(--art-accent)" opacity="0.55" />
            <Star x={180} y={88} scale={0.8} />
            <path d="M16 606h328M16 618h328" stroke="var(--art-accent)" opacity="0.55" />
          </>
        )}

        {template.artwork === "jasmine" && (
          <>
            <rect x="17" y="17" width="326" height="646" rx="163" fill="none" stroke="var(--art-accent)" strokeWidth="0.8" opacity="0.55" />
            <path d="M26 570Q102 526 52 430T82 250M334 610Q258 540 314 452T278 270" fill="none" stroke="var(--art-accent)" strokeWidth="1.4" />
            {[{x:50,y:495,r:-35},{x:67,y:418,r:28},{x:47,y:346,r:-25},{x:300,y:530,r:35},{x:296,y:446,r:-30},{x:310,y:370,r:28}].map((leaf) => (
              <g key={`${leaf.x}-${leaf.y}`} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.r})`}>
                <path d="M0 0Q22-22 42 0Q22 20 0 0Z" fill="var(--art-soft)" stroke="var(--art-accent)" strokeWidth="0.7" />
                <path d="M3 0h35" stroke="var(--art-accent)" strokeWidth="0.6" />
              </g>
            ))}
            {[{x:52,y:390},{x:306,y:485},{x:74,y:284}].map((flower) => (
              <g key={`${flower.x}-${flower.y}`} transform={`translate(${flower.x} ${flower.y})`} fill="var(--art-bg)" stroke="var(--art-accent)" strokeWidth="0.8">
                {[0,72,144,216,288].map((angle) => <ellipse key={angle} rx="6" ry="15" transform={`rotate(${angle}) translate(0 -10)`} />)}
                <circle r="4" fill="var(--art-accent)" />
              </g>
            ))}
            <Star x={180} y={98} scale={0.6} />
          </>
        )}

        {template.artwork === "arabesque" && (
          <>
            <rect width="360" height="680" fill={`url(#${patternId})`} opacity="0.85" />
            <rect x="34" y="34" width="292" height="612" fill="var(--art-bg)" stroke="var(--art-accent)" strokeWidth="1.2" />
            <rect x="43" y="43" width="274" height="594" fill="none" stroke="var(--art-accent)" strokeWidth="0.5" />
            <path d="M34 140h292M34 540h292" stroke="var(--art-accent)" opacity="0.65" />
            {[72,108,144].map((y) => <Star key={`t${y}`} x={180} y={y} scale={0.55} />)}
            {[564,600].map((y) => <Star key={`b${y}`} x={180} y={y} scale={0.55} />)}
            <circle cx="180" cy="340" r="150" fill={`url(#${patternId}-glow)`} />
          </>
        )}

        {template.artwork === "palm" && (
          <>
            <circle cx="290" cy="108" r="90" fill="var(--art-soft)" opacity="0.38" />
            <path d="M15 680Q72 520 62 300M345 680Q288 520 298 300" fill="none" stroke="var(--art-accent)" strokeWidth="2" />
            {[0,1,2,3,4,5].map((index) => {
              const y = 340 + index * 50;
              return <g key={index}>
                <path d={`M62 ${y}Q18 ${y-35} 4 ${y-5}Q30 ${y+10} 62 ${y}`} fill="var(--art-soft)" stroke="var(--art-accent)" strokeWidth="0.7" />
                <path d={`M298 ${y}Q342 ${y-35} 356 ${y-5}Q330 ${y+10} 298 ${y}`} fill="var(--art-soft)" stroke="var(--art-accent)" strokeWidth="0.7" />
              </g>;
            })}
            <path d="M62 320Q20 266 0 300M62 320Q92 256 130 278M298 320Q340 266 360 300M298 320Q268 256 230 278" fill="none" stroke="var(--art-accent)" strokeWidth="1.2" />
            <rect x="28" y="28" width="304" height="624" fill="none" stroke="var(--art-accent)" strokeWidth="0.6" opacity="0.6" />
            <Star x={180} y={92} scale={0.65} />
          </>
        )}

        {template.artwork === "mirror" && (
          <>
            {[0,1,2,3].map((index) => (
              <path key={index} d={`M${30+index*18} 680V${210-index*28}Q${30+index*18} ${70-index*10} 180 ${38+index*20}Q${330-index*18} ${70-index*10} ${330-index*18} ${210-index*28}V680`} fill="none" stroke="var(--art-accent)" strokeWidth={index === 0 ? 1.2 : 0.55} opacity={0.8-index*0.13} />
            ))}
            <path d="M0 590h360M0 606h360" stroke="var(--art-soft)" strokeWidth="1" opacity="0.8" />
            <path d="M30 520 180 400 330 520" fill="none" stroke="var(--art-accent)" strokeWidth="0.5" opacity="0.4" />
            <Star x={180} y={125} scale={0.55} />
          </>
        )}

        {template.artwork === "noor" && (
          <>
            <circle cx="180" cy="340" r="230" fill={`url(#${patternId}-glow)`} />
            {Array.from({ length: 32 }, (_, index) => {
              const angle = index * 11.25;
              return <path key={angle} d="M180 54V152" transform={`rotate(${angle} 180 340)`} stroke="var(--art-accent)" strokeWidth={index % 2 ? 0.45 : 1} opacity={index % 2 ? 0.35 : 0.65} />;
            })}
            <circle cx="180" cy="340" r="224" fill="none" stroke="var(--art-accent)" strokeWidth="0.7" />
            <circle cx="180" cy="340" r="208" fill="none" stroke="var(--art-accent)" strokeWidth="0.35" opacity="0.65" />
            <Star x={72} y={110} scale={0.45} /><Star x={288} y={570} scale={0.45} />
            <path d="M55 625h250" stroke="var(--art-accent)" opacity="0.7" />
          </>
        )}
      </svg>

      <div className="artwork-content">
        <p className="artwork-kicker">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <Star x={0} y={0} scale={0} />
        <p className="artwork-meta mb-4">يتشرّف آل العروسين بدعوتكم<br />لمشاركتهما فرحة الزفاف</p>
        <div className="artwork-names">
          <span>{template.names[0]}</span>
          <span className="artwork-amp">&</span>
          <span>{template.names[1]}</span>
        </div>
        <div className="artwork-divider" />
        <p className="artwork-meta">{template.dateAr}</p>
        <p className="artwork-meta mt-1">{template.venueAr}</p>
        <p className="artwork-meta mt-6 text-[0.46rem]">دعوتكم تسرّنا وحضوركم يتمّم فرحتنا</p>
      </div>
      <span className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 font-latin text-[0.42rem] tracking-[0.28em] text-[var(--art-accent)]">QIRA</span>
    </div>
  );
}
