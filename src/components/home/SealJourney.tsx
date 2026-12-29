import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";

/**
 * SealJourney — the homepage opening ritual.
 * A swarm of light particles is guided by scroll through four chapters:
 * the QIRA seal, a shanashil lattice, a rose, and two interlaced rings.
 * Canvas 2D, adaptive particle count, FPS-guarded quality, paused when
 * the tab is hidden, and fully static under prefers-reduced-motion.
 */

const CHAPTERS = [
  {
    no: "الفصل الأول",
    title: (
      <>
        هنا تولد
        <br />
        <em>دعوة تليق بحكايتكما</em>
      </>
    ),
    body: "تابعا النزول، ودَعا سرب الضوء يروي لكما الرحلة من الختم حتى باب الفرح.",
    image: "baghdad-shanashil",
  },
  {
    no: "الفصل الثاني",
    title: (
      <>
        ضوءٌ يمرّ
        <br />
        <em>عبر الشناشيل</em>
      </>
    ),
    body: "يفتح ضيفكما الرابط، فيستقبله باب شناشيل ينفتح على دعوتكما.",
    image: "shanashil-shadow",
  },
  {
    no: "الفصل الثالث",
    title: (
      <>
        ثم يجتمع
        <br />
        <em>وردة</em>
      </>
    ),
    body: "كما تجتمع تفاصيل فرحكما في دعوةٍ واحدة: الأسماء، الموعد، والمكان.",
    image: "invitation-still-life",
  },
  {
    no: "الخاتمة",
    title: (
      <>
        والآن،
        <br />
        <em>حكايتكما</em>
      </>
    ),
    body: "اختارا تصميمكما، ودَعا أسماءكما وموعدكما يبدآن الحكاية.",
    image: "baghdad-shanashil",
  },
] as const;

type Pt = [number, number];

function sealPts(n: number): Pt[] {
  const pts: Pt[] = [];
  const cx = 0.5, cy = 0.5, s = 0.62;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    let x = cx, y = cy;
    if (t < 0.52) {
      const u = (t / 0.52) * 4, side = Math.floor(u), f = u - side;
      if (side === 0) { x = cx - s / 2 + s * f; y = cy - s / 2; }
      else if (side === 1) { x = cx + s / 2; y = cy - s / 2 + s * f; }
      else if (side === 2) { x = cx + s / 2 - s * f; y = cy + s / 2; }
      else { x = cx - s / 2; y = cy + s / 2 - s * f; }
    } else if (t < 0.94) {
      const col = Math.floor((t - 0.52) / 0.14), f = ((t - 0.52) % 0.14) / 0.14;
      x = cx - s / 2 + s * (0.28 + 0.22 * col);
      y = cy - s * 0.36 + s * 0.72 * f;
    } else {
      const a = ((t - 0.94) / 0.06) * Math.PI * 2;
      x = cx + Math.cos(a) * 0.012;
      y = cy + s * 0.62 + Math.sin(a) * 0.012;
    }
    pts.push([x, y]);
  }
  return pts;
}

function latticePts(n: number): Pt[] {
  const pts: Pt[] = [];
  const cols = 13, rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    pts.push([0.08 + (0.84 * c) / (cols - 1), 0.08 + (0.84 * r) / (rows - 1)]);
  }
  return pts;
}

function rosePts(n: number): Pt[] {
  const pts: Pt[] = [];
  const cx = 0.5, cy = 0.5;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    if (t < 0.82) {
      const petal = Math.floor(t / 0.164), f = (t - petal * 0.164) / 0.164, a = f * Math.PI * 2;
      const ang = -Math.PI / 2 + (petal * Math.PI * 2) / 5;
      const ring = Math.floor(f * 2) % 2 === 0 ? 1 : 0.62;
      const lx = Math.cos(a) * 0.2 * ring, ly = Math.sin(a) * 0.105 * ring;
      const px = 0.235 * Math.cos(ang), py = 0.235 * Math.sin(ang);
      pts.push([
        cx + px + lx * Math.cos(ang) - ly * Math.sin(ang),
        cy + py + lx * Math.sin(ang) + ly * Math.cos(ang),
      ]);
    } else {
      const a = ((t - 0.82) / 0.18) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * 0.075, cy + Math.sin(a) * 0.075]);
    }
  }
  return pts;
}

function ringPts(n: number): Pt[] {
  // an open shanashil door: arched frame, two lattice leaves swung
  // outward in perspective, light pouring through the middle
  const pts: Pt[] = [];
  const line = (a: Pt, b: Pt, u: number): Pt =>
    [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  for (let i = 0; i < n; i++) {
    const t = i / n;
    let p: Pt;
    if (t < 0.3) {
      // arched frame: two posts + semicircular arch
      const u = t / 0.3;
      if (u < 0.3) p = line([0.31, 0.95], [0.31, 0.36], u / 0.3);
      else if (u < 0.7) {
        const a = Math.PI * (1 - (u - 0.3) / 0.4);
        p = [0.5 + Math.cos(a) * 0.19, 0.36 - Math.sin(a) * 0.24];
      } else p = line([0.69, 0.36], [0.69, 0.95], (u - 0.7) / 0.3);
    } else if (t < 0.78) {
      // lattice leaves, hinged at the posts and opened toward viewer
      const side = t < 0.54 ? 0 : 1;
      const u = ((t - 0.3 - side * 0.24) / 0.24);
      const col = Math.floor(u * 5) % 5;
      const row = (u * 5) % 1;
      const fx = col / 4;
      // leaf quad: hinge edge tall, free edge shorter and swung out
      const top = line([0.31, 0.38], [0.04, 0.52], fx);
      const bot = line([0.31, 0.95], [0.04, 0.86], fx);
      p = line(top, bot, row);
      if (side === 1) p = [1 - p[0], p[1]];
    } else if (t < 0.94) {
      // light through the doorway: widening column of glow
      const u = (t - 0.78) / 0.16;
      const y = 0.14 + u * 0.8;
      const spread = 0.02 + u * 0.13;
      const hash = ((i * 2654435761) % 1000) / 1000 - 0.5;
      p = [0.5 + hash * 2 * spread, y];
    } else {
      // threshold
      p = line([0.14, 0.97], [0.86, 0.97], (t - 0.94) / 0.06);
    }
    pts.push([p[0], 0.04 + p[1] * 0.82]);
  }
  return pts;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const WASHES: [number, number, number][] = [
  [42, 27, 34],
  [58, 32, 44],
  [92, 52, 62],
  [42, 27, 34],
];

export function SealJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const tintRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = reduced ? 0 : window.innerWidth < 520 ? 720 : 900;
    const shapes = [sealPts(N), latticePts(N), rosePts(N), ringPts(N)];
    const parts = Array.from({ length: N }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: 0.9 + Math.random() * 2.1,
      ph: Math.random() * Math.PI * 2,
      sp: 0.4 + Math.random() * 0.9,
      hue: Math.random(),
    }));

    const sprites = ["243,234,230", "201,163,171", "216,185,138"].map((col) => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, `rgba(${col},1)`);
      grad.addColorStop(0.42, `rgba(${col},1)`);
      grad.addColorStop(0.58, `rgba(${col},.45)`);
      grad.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      return c;
    });

    let W = 0, H = 0;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);

    let raf = 0;
    let cur = 0, time = 0, lastT = performance.now();
    let slowFrames = 0, quality = 1;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(50, now - lastT);
      lastT = now;
      time += dt / 1000;
      if (dt > 30 && ++slowFrames > 240 && quality > 0.8) {
        quality -= 0.1;
        slowFrames = 0;
      }
      if (document.hidden) return;

      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const target = clamp01(-rect.top / travel);
      cur += (target - cur) * (1 - Math.pow(0.0004, dt / 1000));
      const p = cur;
      const pos = p * 3;
      const idx = Math.min(2, Math.floor(pos));
      const f = smooth(clamp01(pos - idx));

      if (barRef.current) barRef.current.style.width = `${p * 100}%`;
      if (hintRef.current) hintRef.current.style.opacity = p > 0.04 ? "0" : "1";

      bgRefs.current.forEach((bg, i) => {
        if (!bg) return;
        const d = Math.abs(pos - i);
        bg.style.opacity = String(clamp01(1 - d));
      });
      chapterRefs.current.forEach((ch, i) => {
        if (!ch) return;
        const d = Math.abs(pos - i);
        const o = clamp01(1 - d * 1.7);
        ch.style.opacity = String(o);
        ch.style.transform = `translateY(${(pos - i) * 46}px)`;
        ch.style.pointerEvents = o > 0.7 ? "auto" : "none";
        ch.setAttribute("aria-hidden", o > 0.7 ? "false" : "true");
      });
      if (tintRef.current) {
        const w0 = WASHES[idx]!, w1 = WASHES[idx + 1]!;
        const rgb = w0.map((c, j) => Math.round(lerp(c, w1[j]!, f))).join(",");
        tintRef.current.style.background = `rgba(${rgb},.34)`;
      }

      ctx.clearRect(0, 0, W, H);
      if (!N) return;
      const A = shapes[idx]!, B = shapes[idx + 1]!;
      const burst = Math.sin(f * Math.PI);
      const S = Math.min(W * 0.86, H * 0.44);
      const count = Math.floor(N * quality);
      const follow = 1 - Math.pow(0.0001, dt / 1000);
      for (let k = 0; k < count; k++) {
        const i = Math.floor((k / count) * N);
        const pt = parts[i]!;
        const wob = 0.005 + burst * 0.032;
        const tx = lerp(A[i]![0], B[i]![0], f) + Math.sin(time * pt.sp + pt.ph) * wob;
        const ty = lerp(A[i]![1], B[i]![1], f) + Math.cos(time * pt.sp * 0.8 + pt.ph * 1.3) * wob;
        pt.x += (tx - pt.x) * follow;
        pt.y += (ty - pt.y) * follow;
        const x = W / 2 + (pt.x - 0.5) * S;
        const lift = clamp01((pos - 2.45) / 0.55) * H * 0.06;
        const y = H * 0.29 - lift + (pt.y - 0.5) * S;
        const sprite = sprites[pt.hue < 0.62 ? 0 : pt.hue < 0.88 ? 1 : 2]!;
        const col = pt.hue < 0.62 ? "243,234,230" : pt.hue < 0.88 ? "201,163,171" : "216,185,138";
        const core = pt.s * (1 + burst * 0.55);
        const r = core * 2.3;
        ctx.globalAlpha = 0.32 + 0.3 * Math.sin(time * 2 + pt.ph) ** 2;
        ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
        ctx.globalAlpha = 0.75 + 0.25 * Math.sin(time * 2 + pt.ph) ** 2;
        // crisp vector core on top of the soft glow: no pixelation at any size
        ctx.beginPath();
        ctx.arc(x, y, core, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col},.98)`;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  return (
    <section ref={sectionRef} className="seal-journey" aria-label="رحلة قِرى">
      <div className="seal-journey-stage">
        {CHAPTERS.map((ch, i) => (
          <div
            key={ch.no}
            ref={(el) => {
              bgRefs.current[i] = el;
            }}
            className="seal-journey-bg"
            aria-hidden="true"
          >
            <img
              src={`${import.meta.env.BASE_URL}images/identity/${ch.image}.svg?v=4`}
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
            />
          </div>
        ))}
        <div ref={tintRef} className="seal-journey-tint" aria-hidden="true" />
        <canvas ref={canvasRef} className="seal-journey-canvas" aria-hidden="true" />
        <div className="seal-journey-grain" aria-hidden="true" />
        <div className="seal-journey-vignette" aria-hidden="true" />

        {CHAPTERS.map((ch, i) => {
          const Heading = i === 0 ? "h1" : "h2";
          return (
            <article
              key={ch.no}
              ref={(el) => {
                chapterRefs.current[i] = el;
              }}
              className={`seal-journey-chapter${i === CHAPTERS.length - 1 ? " seal-journey-finale" : ""}`}
            >
              <p className="seal-journey-no">{ch.no}</p>
              <Heading className="seal-journey-title">{ch.title}</Heading>
              <p className="seal-journey-body">{ch.body}</p>
              {i === CHAPTERS.length - 1 && (
                <div className="seal-journey-ctas">
                  <Link to="/templates" className="seal-journey-cta">
                    شاهدا التصاميم
                  </Link>
                  <Link to="/pricing" className="seal-journey-cta seal-journey-cta-ghost">
                    الباقات
                  </Link>
                </div>
              )}
            </article>
          );
        })}

        <p ref={hintRef} className="seal-journey-hint">
          مرّرا ببطء ↓
        </p>
        <div ref={barRef} className="seal-journey-progress" aria-hidden="true" />
      </div>
    </section>
  );
}
