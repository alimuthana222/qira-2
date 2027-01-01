import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/utils";
import { initLayersEarly, readLayersIntent } from "./layers-early";

/**
 * «دفتر الحكاية» — QIRA's third signature template (approved by Ali
 * 2027-01-01, «فخامة هادئة»; named «دفتر الحكاية» by Ali).
 * The mechanic is the idea: a thick cotton card in layers the guest
 * flips by hand like a luxury family album — cover, story, date,
 * place, and a final layer where the guest seals their attendance.
 * Slow elegant flip around the right spine; partial drag springs
 * back; nav buttons as alternative; nothing revealed all at load.
 *
 * Every package, two modes like «الوثيقة» / «صندوق الجهاز»:
 * - "private" (Premium/Royal): guest name pre-written, never typed.
 * - "shared" (Starter): guest writes their name on the final layer.
 *
 * Wording ships pre-written by QIRA (DEFAULT_WORDING, sample data);
 * the customer dashboard will let the customer optionally edit it —
 * e.g. venue is a house or a hall (Ali, 2027-01-01). RSVP not saved
 * until the backend exists. Imagery reuses the concealed desk/paper
 * assets (data-q9bg keys e/f); no guest-visible credits.
 */

const GUEST_NAME = "أحمد حسن";
const EVENT_AT = new Date("2027-04-18T19:00:00+03:00").getTime();
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const arNum = (n: number) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

/** Pre-written default wording; customer-editable later via dashboard. */
const DEFAULT_WORDING = {
  couple: ["ليان", "عمر"] as const,
  coverInvite: "يدعوانك إلى فرحتهما",
  story:
    "التقيا على مهلٍ، كما تلتقي صفحتان في دفترٍ عتيق، فصارت كل صفحةٍ بعدهما أجمل مما قبلها",
  dateText: "الأحد، الثامن عشر من نيسان عام ألفين وسبعة وعشرين، عند السابعة مساءً",
  venueName: "قصر الأصالة",
  venueKind: "قاعة",
  venueCity: "بغداد",
  placeText: "نستقبلكما في قاعة قصر الأصالة، بغداد، حيث تُضاء القاعة بحضور الأحبة",
  mapUrl: "https://maps.google.com/?q=Baghdad",
};

function useCountdownText() {
  const [text, setText] = useState("");
  useEffect(() => {
    const tick = () => {
      const ms = Math.max(0, EVENT_AT - Date.now());
      const d = Math.floor(ms / 864e5);
      const h = Math.floor(ms / 36e5) % 24;
      setText(`يبقى ${arNum(d)} يومًا و${arNum(h)} ساعة`);
    };
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);
  return text;
}

export function LayersInvitation({
  className,
  mode = "private",
}: {
  className?: string;
  mode?: "private" | "shared";
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const countdown = useCountdownText();
  const [attending, setAttending] = useState(true);
  const [companions, setCompanions] = useState(0);
  const [sealed, setSealed] = useState(false);
  const [typedName, setTypedName] = useState("");
  const guestName = mode === "private" ? GUEST_NAME : typedName.trim();
  const displayName = guestName || "ضيفنا الكريم";
  const w = DEFAULT_WORDING;

  // Flip mechanic + pre-hydration controls live in layers-early.ts,
  // inlined into the root shell head so interaction works on first
  // open. Here we ensure it ran and sync pre-hydration choices.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    initLayersEarly(root);
    const intent = readLayersIntent();
    if (intent?.touched) {
      setAttending(intent.attending);
      setCompanions(intent.companions);
      setTypedName(intent.typedName);
      setSealed(intent.sealed);
    }
    root.dataset["qlayHydrated"] = "1";
  }, []);

  const sealMessage = attending
    ? `خُتمت الصفحة الأخيرة بحضورك يا ${displayName}${companions > 0 ? `، ومعك ${arNum(companions)} من الأحبة` : ""}`
    : `وصلنا اعتذارك يا ${displayName}، وستبقى صفحتك في الدفتر`;

  const sheet = (i: number, num: string, children: React.ReactNode) => (
    <section
      key={i}
      className="qlay-sheet"
      data-i={i}
      style={{ zIndex: 5 - i }}
    >
      <div
        className={cn("qlay-face", i === 4 && "qlay-rsvp", i === 4 && mode === "shared" && "qlay-rsvp-shared")}
        data-q9bg="f"
        data-q9fx="paper"
        suppressHydrationWarning
      >
        {children}
        <div className="qlay-num" aria-hidden="true">{num}</div>
      </div>
      <div className="qlay-face qlay-back" data-q9bg="f" data-q9fx="paper" suppressHydrationWarning aria-hidden="true">
        <div className="qlay-backseal">قِ</div>
      </div>
      <div className="qlay-shade" aria-hidden="true" />
    </section>
  );

  return (
    <div
      ref={(el) => {
        rootRef.current = el;
      }}
      className={cn("qlay", className)}
    >
      <div className="qlay-desk" aria-hidden="true" data-q9bg="e" suppressHydrationWarning />
      <div className="qlay-wrap">
        <header className="qlay-head">
          <div className="qlay-logo">
            <BrandMark inverse linked={false} className="h-14" />
          </div>
        </header>

        <main className="qlay-stage">
          <div className="qlay-book">
            {sheet(
              0,
              "١",
              <>
                <div className="qlay-kicker">دعوة زفاف</div>
                <div className="qlay-spacer" />
                <h3 className="qlay-names">
                  {w.couple[0]} <span className="qlay-amp">و</span> {w.couple[1]}
                </h3>
                <p className="qlay-p">{w.coverInvite}</p>
                {mode === "private" ? (
                  <div className="qlay-guest">{GUEST_NAME}</div>
                ) : (
                  <div className="qlay-guest">إلى ضيوفنا الكرام</div>
                )}
                <div className="qlay-spacer" />
                <div className="qlay-hint">اسحب الغلاف بإصبعك</div>
              </>,
            )}

            {sheet(
              1,
              "٢",
              <>
                <div className="qlay-kicker">الصفحة الأولى</div>
                <h4 className="qlay-h">الحكاية</h4>
                <div className="qlay-spacer" />
                <p className="qlay-p">{w.story}</p>
                <div className="qlay-spacer" />
                <div className="qlay-hint">اسحب الصفحة لتقلبها</div>
              </>,
            )}

            {sheet(
              2,
              "٣",
              <>
                <div className="qlay-kicker">الصفحة الثانية</div>
                <h4 className="qlay-h">الموعد</h4>
                <div className="qlay-spacer" />
                <p className="qlay-p">{w.dateText}</p>
                <div className="qlay-count" data-qlay-count="" suppressHydrationWarning>
                  {countdown}
                </div>
                <div className="qlay-spacer" />
                <div className="qlay-hint">اسحب الصفحة لتقلبها</div>
              </>,
            )}

            {sheet(
              3,
              "٤",
              <>
                <div className="qlay-kicker">الصفحة الثالثة</div>
                <h4 className="qlay-h">المكان</h4>
                <div className="qlay-spacer" />
                <p className="qlay-p">{w.placeText}</p>
                <a className="qlay-maplink" href={w.mapUrl} target="_blank" rel="noopener noreferrer">
                  هذا طريق المكان على الخريطة
                </a>
                <div className="qlay-spacer" />
                <div className="qlay-hint">اسحب الصفحة لتقلبها</div>
              </>,
            )}

            {sheet(
              4,
              "٥",
              <>
                <div className="qlay-kicker">الصفحة الأخيرة</div>
                <h4 className="qlay-h qlay-h-final">حضورك يُكمل دفتر الحكاية</h4>
                {mode === "private" ? (
                  <p className="qlay-to">
                    إلى ضيفنا الكريم
                    <span className="qlay-guest">{GUEST_NAME}</span>
                  </p>
                ) : (
                  <div className="qlay-name-field">
                    <label htmlFor="qlay-guest-name">اسمك الكريم</label>
                    <input
                      id="qlay-guest-name"
                      className="qlay-name-input"
                      type="text"
                      value={typedName}
                      onChange={(e) => setTypedName(e.target.value)}
                      placeholder="اكتب اسمك هنا"
                      autoComplete="name"
                    />
                  </div>
                )}
                <div className="qlay-choices" role="group" aria-label="تأكيد الحضور">
                  <button
                    type="button"
                    data-qlay-choice="yes"
                    aria-pressed={attending}
                    className={cn(attending && "qlay-on")}
                    onClick={() => setAttending(true)}
                  >
                    أحضر وأشهد
                  </button>
                  <button
                    type="button"
                    data-qlay-choice="no"
                    aria-pressed={!attending}
                    className={cn(!attending && "qlay-on")}
                    onClick={() => setAttending(false)}
                  >
                    أعتذر بأسف
                  </button>
                </div>
                {/* Always rendered, visibility only: remounting controls
                    broke them on real devices (الوثيقة lesson). */}
                <div
                  className="qlay-comp"
                  style={{ visibility: attending ? "visible" : "hidden" }}
                  aria-hidden={!attending}
                >
                  <button
                    type="button"
                    data-qlay-step="-1"
                    aria-label="إنقاص المرافقين"
                    disabled={!attending}
                    onClick={() => setCompanions((n) => Math.max(0, n - 1))}
                  >
                    −
                  </button>
                  <span>
                    المرافقون <b className="qlay-comp-n" suppressHydrationWarning>{arNum(companions)}</b>
                  </span>
                  <button
                    type="button"
                    data-qlay-step="1"
                    aria-label="زيادة المرافقين"
                    disabled={!attending}
                    onClick={() => setCompanions((n) => Math.min(9, n + 1))}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  data-qlay-seal=""
                  className="qlay-sealbtn"
                  disabled={mode === "shared" && !guestName}
                  suppressHydrationWarning
                  onClick={() => {
                    setSealed(true);
                    if (navigator.vibrate) navigator.vibrate(18);
                  }}
                >
                  {attending ? "أختم حضوري" : "أختم اعتذاري"}
                </button>
                {mode === "shared" && (
                  <p className="qlay-note qlay-name-note" hidden={!!guestName} suppressHydrationWarning>
                    اكتب اسمك أولًا لتختم الصفحة
                  </p>
                )}
                <div className="qlay-sealmsg" role="status" hidden={!sealed} suppressHydrationWarning>
                  {sealed ? sealMessage : ""}
                </div>
                {sealed && <p className="qlay-note">نموذج تجريبي — لا يُحفظ شيء هنا بعد.</p>}
              </>,
            )}
          </div>
        </main>

        <nav className="qlay-nav" aria-label="تقليب صفحات دفتر الحكاية">
          <button type="button" data-qlay-nav="-1" disabled suppressHydrationWarning>
            الصفحة السابقة
          </button>
          <button type="button" data-qlay-nav="1" suppressHydrationWarning>
            الصفحة التالية
          </button>
        </nav>

        <footer className="qlay-foot">
          نموذج تجريبي
          <br />
          قِرى — دعوة تليق بحكايتكما
        </footer>

        <noscript>
          <div className="qlay-noscript">
            {w.couple[0]} و{w.couple[1]} — الأحد ١٨ نيسان ٢٠٢٧، السابعة مساءً، {w.venueKind}{" "}
            {w.venueName}، {w.venueCity}. إلى ضيفنا الكريم {GUEST_NAME}.
          </div>
        </noscript>
      </div>
    </div>
  );
}
