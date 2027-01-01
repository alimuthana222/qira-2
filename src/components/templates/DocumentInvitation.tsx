import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/utils";

/**
 * «الوثيقة» — QIRA's signature invitation template (approved by Ali 2026-12-31).
 * The invitation is a formal marriage document written in ink before the
 * guest: clauses reveal one by one, the couple's signatures draw themselves,
 * the QIRA stamp presses in, and the final clause is the guest's own
 * decision and finger signature.
 *
 * Available with every package (Ali, 2026-12-31), two modes:
 * - "private" (Premium/Royal): each guest opens a private link, so the
 *   guest's name is already written in the document — never typed.
 * - "shared" (Starter): one public link, so the guest writes their name
 *   and companions in the final clause, then signs.
 *
 * Sample data only, labelled نموذج تجريبي. Real guest data, RSVP saving and
 * signature storage arrive with the backend; nothing here persists.
 * Imagery: Pexels 7598248 (cotton paper, Eva Bronzini) and Pexels 30634316
 * (desk/ink, seymasungr), Pexels License — verify terms before commercial
 * launch; a commissioned QIRA desk/paper/stamp shoot is the durable asset.
 */

const GUEST_NAME = "أحمد حسن";
const EVENT_AT = new Date("2027-04-18T19:00:00+03:00").getTime();
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const arNum = (n: number) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

function useCountdownText() {
  const [text, setText] = useState("يتبقّى على الموعد…");
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, EVENT_AT - Date.now());
      const d = Math.floor(diff / 86_400_000);
      const h = Math.floor(diff / 3_600_000) % 24;
      const m = Math.floor(diff / 60_000) % 60;
      const s = Math.floor(diff / 1_000) % 60;
      setText(
        `يتبقّى على الموعد ${arNum(d)} يومًا و${arNum(h)} ساعة و${arNum(m)} دقيقة و${arNum(s)} ثانية`,
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return text;
}

function ClauseHead({ no, title }: { no: string; title: string }) {
  return (
    <div className="qdoc-clause-head qdoc-ink">
      <span className="qdoc-clause-no">{no}</span>
      <span className="qdoc-clause-title">{title}</span>
      <span className="qdoc-clause-line" aria-hidden="true" />
    </div>
  );
}

const SIG_PATHS = [
  "M16 46 C 26 8, 40 6, 38 26 C 36 44, 52 48, 62 30 C 70 16, 84 18, 82 32 C 80 46, 98 44, 108 28 C 116 16, 130 22, 128 36 C 140 30, 148 36, 154 30 M28 56 C 62 50, 108 52, 142 45",
  "M14 34 C 24 56, 44 52, 46 30 C 48 10, 64 12, 66 30 C 68 48, 86 46, 94 26 C 100 12, 116 16, 114 32 C 112 46, 130 42, 140 30 C 146 24, 150 30, 154 34 M26 56 C 60 51, 106 53, 140 46",
];

export function DocumentInvitation({
  className,
  mode = "private",
}: {
  className?: string;
  mode?: "private" | "shared";
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const countdown = useCountdownText();
  const [attending, setAttending] = useState(true);
  const [companions, setCompanions] = useState(0);
  const [hasSignature, setHasSignature] = useState(false);
  const [sealed, setSealed] = useState(false);
  const [typedName, setTypedName] = useState("");
  const guestName = mode === "private" ? GUEST_NAME : typedName.trim();
  const displayName = guestName || "ضيفنا الكريم";
  const [stampRing, setStampRing] = useState(0);

  // Ink writing is scrubbed by scroll (Ali, 2027-01-01: «التفاعل متزامن
  // ويا السكرول»): each ink element's writing progress is a pure
  // function of its position in the viewport journey — scroll down and
  // the clause writes forward, scroll up and it unwrites. No one-time
  // trigger, no glowing edge, no pen: the original subtle look
  // (opacity / blur / clip) driven by --ink-p. Content is visible by
  // default (SSR / no-JS / reduced-motion); only after mount do we arm.
  // Interactive fields (.qdoc-field) carry no qdoc-ink: controls are
  // visible and tappable on first load, never gated by the writing.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.dataset.armed = "true";

    type Scrub = { el: HTMLElement; prop: string; cur: number; target: number };
    let items: Scrub[] = [];
    const collect = () => {
      const prev = new Map(items.map((i) => [i.el, i.cur]));
      items = [
        ...Array.from(root.querySelectorAll<HTMLElement>(".qdoc-ink")).map(
          (el) => ({ el, prop: "--ink-p", cur: prev.get(el) ?? -1, target: 0 }),
        ),
        ...Array.from(root.querySelectorAll<HTMLElement>(".qdoc-sig")).map(
          (el) => ({ el, prop: "--sig-p", cur: prev.get(el) ?? -1, target: 0 }),
        ),
        ...Array.from(root.querySelectorAll<HTMLElement>(".qdoc-stamp")).map(
          (el) => ({ el, prop: "--stamp-p", cur: prev.get(el) ?? -1, target: 0 }),
        ),
      ];
    };
    collect();

    // Progress of an element through its writing journey: 0 when its
    // top reaches 94% of the viewport height, 1 when its top reaches
    // 42% (tall blocks finish by their bottom reaching 78%). Pure
    // function of scroll position, so it reverses exactly.
    const progressOf = (el: HTMLElement, vh: number) => {
      const r = el.getBoundingClientRect();
      const start = vh * 0.94;
      const end = Math.min(vh * 0.42, start - Math.max(120, r.height * 0.9));
      const p = (start - r.top) / (start - end);
      return Math.min(1, Math.max(0, p));
    };

    let raf = 0;
    let stampArmed = true;
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight || 1;
      let settling = false;
      for (const item of items) {
        item.target = progressOf(item.el, vh);
        if (item.cur < 0) item.cur = item.target;
        const diff = item.target - item.cur;
        if (Math.abs(diff) > 0.0015) {
          // Light smoothing only; the writing stays locked to scroll.
          item.cur += diff * 0.42;
          settling = true;
        } else {
          item.cur = item.target;
        }
        item.el.style.setProperty(item.prop, item.cur.toFixed(3));
        if (item.prop === "--stamp-p") {
          if (item.cur >= 0.999 && stampArmed) {
            stampArmed = false;
            setStampRing((n) => n + 1);
            navigator.vibrate?.(18);
          } else if (item.cur < 0.85) {
            stampArmed = true;
          }
        }
      }
      if (settling) raf = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    // Late ink (mode switch swaps clause text, sealed name joins the
    // witnesses line) joins the scrub on the next frame.
    const mo = new MutationObserver(() => {
      collect();
      schedule();
    });
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
      delete root.dataset.armed;
    };
  }, []);

  // Sealing re-presses the stamp: a short WAAPI press over the
  // scroll-scrubbed resting state, then it settles back.
  const pressStamp = () => {
    const stamp = rootRef.current?.querySelector<HTMLElement>(".qdoc-stamp");
    stamp?.animate(
      [
        { transform: "translate(-50%,-50%) rotate(-7deg) scale(2.6)", opacity: 0 },
        { transform: "translate(-50%,-50%) rotate(-7deg) scale(1)", opacity: 0.92 },
      ],
      { duration: 340, easing: "cubic-bezier(.6,0,.9,.4)" },
    );
    setStampRing((n) => n + 1);
    navigator.vibrate?.(18);
  };

  const canvasPoint = (e: React.PointerEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const ctx = canvas.getContext("2d")!;
    const p = canvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current!.getContext("2d")!;
    const p = canvasPoint(e);
    ctx.strokeStyle = "#33202b";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    setHasSignature(true);
  };
  const endStroke = () => {
    drawingRef.current = false;
  };
  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getContext("2d")!.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    // Clearing the signature unseals the document: the success message
    // and the guest's name in the witnesses line must not outlive it.
    setSealed(false);
  };

  const seal = () => {
    setSealed(true);
    pressStamp();
  };

  const base = import.meta.env.BASE_URL;

  return (
    <div ref={rootRef} className={cn("qdoc", className)}>
      <div
        className="qdoc-desk"
        aria-hidden="true"
        style={{ backgroundImage: `url(${base}images/document/desk.jpg)` }}
      />
      <div className="qdoc-main">
        <p className="qdoc-sample">نموذج تجريبي</p>
        <article
          className="qdoc-sheet"
          style={{ backgroundImage: `linear-gradient(180deg, rgba(248,241,233,.9), rgba(243,234,230,.93)), url(${base}images/document/paper.jpg)` }}
        >
          <div className="qdoc-inner">
            <div className="qdoc-docmeta">
              <div>
                وثيقة رقم <b>١٤٤٧ / ٠١٨</b>
                <br />
                حرّرت في بغداد
              </div>
              <div className="text-left">
                الأحد ١٨ نيسان ٢٠٢٧
                <br />
                الساعة السابعة مساءً
              </div>
            </div>

            <div className="qdoc-logo">
              <BrandMark linked={false} className="h-[3.9rem]" />
            </div>
            <h3 className="qdoc-title">وثيقة دعوة</h3>
            <p className="qdoc-subtitle">تحرر هذه الوثيقة إشهادًا على فرحٍ قادم</p>
            <div className="qdoc-rule" aria-hidden="true">
              <i />
            </div>

            <div className="qdoc-addressee qdoc-ink">
              {mode === "private" ? (
                <>
                  <div className="qdoc-to">إلى ضيفنا الكريم</div>
                  <div className="qdoc-gname">السيد {GUEST_NAME} المحترم</div>
                  <div className="qdoc-addressee-note">
                    اسم الضيف يأتي من رابطه الخاص — نموذج تجريبي
                  </div>
                </>
              ) : (
                <>
                  <div className="qdoc-to">إلى ضيوفنا الكرام</div>
                  <div className="qdoc-addressee-note">
                    رابط عام — يكتب الضيف اسمه في البند الأخير — نموذج تجريبي
                  </div>
                </>
              )}
            </div>

            <p className="qdoc-preamble qdoc-ink">
              الحمد لله الذي جمع القلوب على المودة، وبعد: فقد اتفق{" "}
              <span className="qdoc-names">ليان</span> و
              <span className="qdoc-names">عمر</span> على أن يكونا شريكي عمرٍ
              واحد، وكتبا هذه الوثيقة دعوةً لمن يحبّان أن يشهدا معهما أول
              سطرٍ في حكايتهما، على البنود الآتية:
            </p>

            <section className="qdoc-clause">
              <ClauseHead no="١" title="البند الأول: الحكاية" />
              <p className="qdoc-ink">
                التقيا حيث تلتقي ضفاف دجلة بضوء العصر، فصارت المصادفة
                موعدًا، وصار الموعد عهدًا. ومنذ ذلك اليوم وهما يكتبان
                حكايتهما سطرًا سطرًا، حتى بلغا هذا السطر الذي بين يديك.
              </p>
            </section>

            <section className="qdoc-clause">
              <ClauseHead no="٢" title="البند الثاني: الموعد" />
              <p className="qdoc-ink">يُعقد الفرح ويُشهَد عليه في:</p>
              <p className="qdoc-big qdoc-ink">
                الأحد، الثامن عشر من نيسان
                <br />
                سنة ألفين وسبعٍ وعشرين، السابعة مساءً
              </p>
              <div className="qdoc-countdown qdoc-ink" aria-live="off">
                {countdown}
              </div>
            </section>

            <section className="qdoc-clause">
              <ClauseHead no="٣" title="البند الثالث: المكان" />
              <p className="qdoc-ink">
                تُقام المراسم في <b>قصر الأصالة</b>، على ضفة دجلة في بغداد،
                حيث تُفتح الأبواب للضيوف قبل الموعد بساعة، ويُستقبلون بما
                يليق بهم.
              </p>
              <div className="qdoc-margin-note qdoc-ink">
                هامش: لمن أراد الوصول دون عناء،
                <br />
                <a
                  href="https://maps.google.com/?q=Baghdad"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  هذا طريق المكان على الخريطة
                </a>
              </div>
            </section>

            <div className="qdoc-signatures">
              {[
                { role: "الطرف الأول", name: "ليان", path: SIG_PATHS[0] },
                { role: "الطرف الثاني", name: "عمر", path: SIG_PATHS[1] },
              ].map((sig) => (
                <div key={sig.role} className="qdoc-sig">
                  <div className="qdoc-sig-role">{sig.role}</div>
                  <svg viewBox="0 0 160 64" aria-hidden="true">
                    <path className="qdoc-sig-path" d={sig.path} pathLength={100} />
                  </svg>
                  <div className="qdoc-sig-line" />
                  <div className="qdoc-sig-name">{sig.name}</div>
                </div>
              ))}
            </div>

            <p className="qdoc-witnesses qdoc-ink">
              شهد على ذلك: <span className="qdoc-w-name">أهل العروسين وأحبّتهما</span>
              {sealed && (
                <>
                  {" "}
                  و<span className="qdoc-w-name">{displayName}</span>
                </>
              )}
            </p>

            <div className="qdoc-stamp-zone">
              {stampRing > 0 && (
                <div key={stampRing} className="qdoc-stamp-ring" aria-hidden="true" />
              )}
              <div
                className="qdoc-stamp"
                aria-hidden="true"
              >
                <svg viewBox="0 0 132 132">
                  <circle cx="66" cy="66" r="62" fill="none" stroke="#8C4A5B" strokeWidth="2.4" />
                  <circle cx="66" cy="66" r="54" fill="none" stroke="#8C4A5B" strokeWidth="1" />
                  <rect x="42" y="34" width="48" height="48" fill="none" stroke="#2A1B22" strokeWidth="2" />
                  <path d="M56 42v32M66 42v32M76 42v32" stroke="#2A1B22" strokeWidth="2" fill="none" />
                  <circle cx="84" cy="74" r="3" fill="#8C4A5B" />
                  <text x="66" y="104" textAnchor="middle" fontFamily="Amiri, serif" fontSize="15" fill="#2A1B22">
                    قِرى
                  </text>
                </svg>
              </div>
            </div>
            <p className="qdoc-stamp-caption">ختم قِرى</p>

            <section className="qdoc-clause">
              <ClauseHead no="٤" title="البند الرابع: توقيع الضيف" />
              {mode === "private" ? (
                <p className="qdoc-ink">
                  وآخر بنود هذه الوثيقة لك أنت يا <b>{GUEST_NAME}</b>، ويُختم
                  بتوقيعك شاهدًا على أول سطرٍ في الحكاية.
                </p>
              ) : (
                <p className="qdoc-ink">
                  وآخر بنود هذه الوثيقة لك أنت، اكتب اسمك وعدد مرافقيك،
                  ويُختم بتوقيعك شاهدًا على أول سطرٍ في الحكاية.
                </p>
              )}

              <div className="qdoc-field">
                {mode === "private" ? (
                  <>
                    <span className="qdoc-label">اسم الضيف — مكتوب في الوثيقة</span>
                    <div className="qdoc-guest-name-line">{GUEST_NAME}</div>
                  </>
                ) : (
                  <>
                    <label className="qdoc-label" htmlFor="qdoc-guest-name">
                      اسمك الكريم
                    </label>
                    <input
                      id="qdoc-guest-name"
                      className="qdoc-guest-name-input"
                      type="text"
                      value={typedName}
                      onChange={(e) => setTypedName(e.target.value)}
                      placeholder="اكتب اسمك هنا"
                      autoComplete="name"
                    />
                  </>
                )}
              </div>

              <div className="qdoc-field">
                <span className="qdoc-label">شهادتك على الفرح</span>
                <div className="qdoc-choices" role="group" aria-label="تأكيد الحضور">
                  <button
                    type="button"
                    aria-pressed={attending}
                    className={cn("qdoc-choice", attending && "qdoc-on")}
                    onClick={() => setAttending(true)}
                  >
                    أحضر وأشهد
                  </button>
                  <button
                    type="button"
                    aria-pressed={!attending}
                    className={cn("qdoc-choice", !attending && "qdoc-on")}
                    onClick={() => setAttending(false)}
                  >
                    أعتذر بأسف
                  </button>
                </div>
              </div>

              {/* Always rendered, hidden with [hidden] only: unmounting on
                  decline and remounting on attend left it blank/covered on
                  real devices. Never gate controls on reveal/animation. */}
              <div
                className="qdoc-field qdoc-companions"
                hidden={!attending}
                aria-hidden={!attending}
              >
                <span className="qdoc-label qdoc-label-center">
                  ومن يرافقك من الأحبة
                </span>
                <div className="qdoc-stepper">
                  <button
                    type="button"
                    aria-label="إنقاص المرافقين"
                    disabled={!attending}
                    onClick={() => setCompanions((n) => Math.max(0, n - 1))}
                  >
                    −
                  </button>
                  <span className="qdoc-comp-n">{arNum(companions)}</span>
                  <button
                    type="button"
                    aria-label="زيادة المرافقين"
                    disabled={!attending}
                    onClick={() => setCompanions((n) => Math.min(10, n + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="qdoc-field">
                <span className="qdoc-label">توقيعك بإصبعك</span>
                <div className="qdoc-sigpad-wrap">
                  <canvas
                    ref={canvasRef}
                    className="qdoc-sigpad"
                    width={900}
                    height={300}
                    aria-label="لوحة توقيع الضيف"
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={endStroke}
                    onPointerCancel={endStroke}
                  />
                  {!hasSignature && (
                    <div className="qdoc-sigpad-hint" aria-hidden="true">
                      وقّع هنا
                    </div>
                  )}
                </div>
                <button type="button" className="qdoc-clear-sig" onClick={clearSignature}>
                  مسح التوقيع
                </button>
              </div>

              <button
                type="button"
                className="qdoc-seal-btn"
                onClick={seal}
                disabled={mode === "shared" && !guestName}
              >
                أُوقّع وأختم الوثيقة
              </button>
              {mode === "shared" && !guestName && (
                <p className="qdoc-done-note" style={{ textAlign: "center" }}>
                  اكتب اسمك أولًا لتوقّع الوثيقة
                </p>
              )}

              {sealed && (
                <div className="qdoc-done" role="status">
                  <div className="qdoc-done-title">خُتمت الوثيقة باسمك</div>
                  <p>
                    {attending
                      ? `شهدتَ على الفرح يا ${displayName}${companions > 0 ? `، ومعك ${arNum(companions)} من الأحبة` : ""}. نراك في الموعد.`
                      : `وصل اعتذارك يا ${displayName}، وستبقى شاهدًا على الحكاية من بعيد.`}
                  </p>
                  <p className="qdoc-done-note">
                    نموذج تجريبي — لا يُحفظ شيء هنا بعد.
                  </p>
                </div>
              )}
            </section>

            <div className="qdoc-footnote">
              حُرّرت هذه الوثيقة بحبرٍ ورديٍّ على ورقٍ قطني
              <br />
              قِرى — دعوة تليق بحكايتكما
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
